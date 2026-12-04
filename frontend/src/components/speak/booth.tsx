"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Mic, RotateCcw, Shuffle, Square, Timer } from "lucide-react";
import type { SpeakMetrics, SpeakPrompt } from "@/lib/types";
import { useMicLevel } from "@/lib/use-mic-level";
import { getRecognition, speechSupported, type Recognition } from "@/lib/speech";
import { FILLER_RE, countFillers, saveAttempt, scoreAttempt, timerOnlyScore, type Breakdown } from "@/lib/speak-score";
import { CountUp } from "@/components/motion/primitives";
import { saveSpeakAttempt } from "@/lib/actions";
import { MicSticker } from "@/components/art/stickers";
import { play } from "@/lib/sound";
import { useLenis } from "@/components/motion/smooth-scroll";

const MicScene = dynamic(() => import("@/components/three/mic-scene"), { ssr: false });

const DURATION = 30;
type Phase = "setup" | "countdown" | "live" | "rate" | "result";
type Difficulty = SpeakPrompt["difficulty"] | "any";

type Stats = {
  floorSum: number;
  floorN: number;
  threshold: number;
  lastT: number;
  total: number;
  speak: number;
  silence: number;
  longest: number;
  pauses: number;
  started: boolean;
  winSum: number;
  winN: number;
  winT: number;
  windows: number[];
};

const freshStats = (): Stats => ({
  floorSum: 0,
  floorN: 0,
  threshold: 0.012,
  lastT: 0,
  total: 0,
  speak: 0,
  silence: 0,
  longest: 0,
  pauses: 0,
  started: false,
  winSum: 0,
  winN: 0,
  winT: 0,
  windows: [],
});

const selfQuestions = [
  "Did you keep talking for the full 30 seconds?",
  "Did you stay on the topic?",
  "Did you finish with a clear final point?",
];

const FILLER_ONE = new RegExp(`^${FILLER_RE.source}$`, "i");

function Highlighted({ text }: { text: string }) {
  const parts = text.split(FILLER_RE);
  return (
    <>
      {parts.map((p, i) =>
        FILLER_ONE.test(p) ? (
          <mark key={i} className="rounded-sm bg-pop px-0.5 text-[#fff]">
            {p}
          </mark>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

export function SpeakBooth({ prompts }: { prompts: SpeakPrompt[] }) {
  const reduce = useReducedMotion();
  const [difficulty, setDifficulty] = useState<Difficulty>("any");
  const [idx, setIdx] = useState(0);
  const pool = useMemo(() => (difficulty === "any" ? prompts : prompts.filter((p) => p.difficulty === difficulty)), [prompts, difficulty]);
  const prompt = pool[idx % pool.length];

  const [mode, setMode] = useState<"voice" | "timer">("voice");
  const [roundMode, setRoundMode] = useState<"voice" | "timer">("voice");
  const [transcribe, setTranscribe] = useState(false);
  const [canTranscribe, setCanTranscribe] = useState(false);
  const [phase, setPhase] = useState<Phase>("setup");
  const [count, setCount] = useState(3);
  const [remaining, setRemaining] = useState(DURATION);
  const [liveText, setLiveText] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [ratings, setRatings] = useState<number[]>([0, 0, 0]);
  const [result, setResult] = useState<{ score: number; parts: Breakdown; tip: string; metrics: SpeakMetrics; prompt: string } | null>(null);

  const stats = useRef<Stats>(freshStats());
  const phaseRef = useRef<Phase>("setup");
  const modeRef = useRef<"voice" | "timer">("voice");
  const startAt = useRef(0);
  const recog = useRef<Recognition | null>(null);
  const finalText = useRef("");
  const promptRef = useRef(prompt);
  const rootRef = useRef<HTMLDivElement>(null);
  const lenis = useLenis();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser capability check
    setCanTranscribe(speechSupported());
  }, []);

  useEffect(() => {
    promptRef.current = prompt;
  }, [prompt]);

  const onFrame = useCallback((rms: number, t: number) => {
    const s = stats.current;
    if (phaseRef.current === "countdown") {
      s.floorSum += rms;
      s.floorN += 1;
      return;
    }
    if (phaseRef.current !== "live") return;
    if (s.lastT === 0) {
      s.lastT = t;
      s.winT = t;
      const floor = s.floorN ? s.floorSum / s.floorN : 0.004;
      s.threshold = Math.max(0.01, floor * 2.6);
      return;
    }
    const dt = (t - s.lastT) / 1000;
    s.lastT = t;
    s.total += dt;
    if (rms > s.threshold) {
      s.speak += dt;
      if (s.silence > 1.2) s.pauses += 1;
      s.silence = 0;
      s.started = true;
      s.winSum += rms;
      s.winN += 1;
    } else if (s.started) {
      s.silence += dt;
      s.longest = Math.max(s.longest, s.silence);
    }
    if (t - s.winT > 250) {
      if (s.winN > 3) s.windows.push(s.winSum / s.winN);
      s.winSum = 0;
      s.winN = 0;
      s.winT = t;
    }
  }, []);

  const mic = useMicLevel(onFrame);
  const { stop: stopMic, start: startMic, level, state: micState } = mic;

  const stopRecognition = useCallback(() => {
    const r = recog.current;
    recog.current = null;
    if (r) {
      r.onend = null;
      try {
        r.stop();
      } catch {
        /* already stopped */
      }
    }
  }, []);

  const startRecognition = useCallback(() => {
    const r = getRecognition();
    if (!r) return;
    finalText.current = "";
    r.lang = "en-IN";
    r.continuous = true;
    r.interimResults = true;
    r.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) finalText.current += `${res[0].transcript} `;
        else interim += res[0].transcript;
      }
      setLiveText(`${finalText.current}${interim}`.trim());
    };
    r.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        setNotice("Live transcript isn't available in this browser right now. Your scorecard still works without it.");
      }
    };
    r.onend = () => {
      // Chrome ends recognition after a silence; restart while the round is live.
      if (phaseRef.current === "live" && recog.current === r) {
        try {
          r.start();
        } catch {
          /* ignore */
        }
      }
    };
    recog.current = r;
    try {
      r.start();
    } catch {
      recog.current = null;
    }
  }, []);

  const finish = useCallback(() => {
    if (phaseRef.current !== "live") return;
    phaseRef.current = "rate";
    stopRecognition();
    const elapsed = Math.min(DURATION, (performance.now() - startAt.current) / 1000);
    if (modeRef.current === "timer") {
      setPhase("rate");
      return;
    }
    stopMic();
    const s = stats.current;
    const total = Math.max(1, s.total || elapsed);
    const w = s.windows;
    const mean = w.length ? w.reduce((a, b) => a + b, 0) / w.length : 0;
    const sd = w.length ? Math.sqrt(w.reduce((a, b) => a + (b - mean) ** 2, 0) / w.length) : 0;
    const cv = mean ? sd / mean : 1;
    const text = finalText.current.trim() || null;
    const words = text ? text.split(/\s+/).filter(Boolean).length : null;
    const metrics: SpeakMetrics = {
      durationS: Math.round(total),
      speakingRatio: Math.min(1, s.speak / total),
      longestPauseS: s.longest,
      pauses: s.pauses,
      steadiness: Math.max(0, Math.min(1, 1 - (cv - 0.2) / 0.6)),
      words,
      wpm: words !== null ? words / (total / 60) : null,
      fillers: text ? countFillers(text) : null,
      transcript: text,
      mode: "voice",
    };
    const scored = scoreAttempt(metrics);
    const p = promptRef.current;
    setResult({ ...scored, metrics, prompt: p.text });
    saveAttempt({ id: `${Date.now()}`, promptId: p.id, promptText: p.text, createdAt: new Date().toISOString(), score: scored.score, metrics });
    try { void saveSpeakAttempt({ promptId: p.id, promptText: p.text, score: scored.score, metrics }).catch(() => {}); } catch {}
    phaseRef.current = "result";
    setPhase("result");
    play("chime");
  }, [stopMic, stopRecognition]);

  // 3, 2, 1 countdown (also samples room noise for the voice threshold)
  useEffect(() => {
    if (phase !== "countdown") return;
    // Silent in voice rounds: the mic is already open and measuring the room.
    play("count", 1, false, count === 0 ? 0 : 1);
    if (count === 0) {
      phaseRef.current = "live";
      startAt.current = performance.now();
      // eslint-disable-next-line react-hooks/set-state-in-effect -- phase transition driven by the timer
      setRemaining(DURATION);
      setPhase("live");
      if (modeRef.current === "voice" && transcribe) startRecognition();
      return;
    }
    const t = setTimeout(() => setCount((c) => c - 1), 900);
    return () => clearTimeout(t);
  }, [phase, count, transcribe, startRecognition]);

  // the 30-second clock
  useEffect(() => {
    if (phase !== "live") return;
    const iv = setInterval(() => {
      const left = DURATION - (performance.now() - startAt.current) / 1000;
      setRemaining(Math.max(0, left));
      if (left <= 0) finish();
    }, 100);
    return () => clearInterval(iv);
  }, [phase, finish]);

  useEffect(() => () => stopRecognition(), [stopRecognition]);

  // Leaving the page mid-round switches the mic off, so the round is abandoned rather than left running.
  useEffect(
    () => () => {
      if (phaseRef.current !== "countdown" && phaseRef.current !== "live") return;
      phaseRef.current = "setup";
      setPhase("setup");
    },
    [],
  );

  const begin = async () => {
    setNotice(null);
    setLiveText("");
    setResult(null);
    setRatings([0, 0, 0]);
    stats.current = freshStats();
    let m = mode;
    if (m === "voice") {
      const ok = await startMic();
      if (!ok) {
        m = "timer";
        setMode("timer");
        setNotice("We couldn't use your mic, so this round is timer-only. You'll rate yourself at the end.");
      }
    }
    modeRef.current = m;
    setRoundMode(m);
    // Keep the stage and timer in view: the setup panel collapses when the round starts.
    const top = (rootRef.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 90;
    if (lenis) lenis.scrollTo(top, { duration: 0.8 });
    else window.scrollTo({ top, behavior: "auto" });
    phaseRef.current = "countdown";
    setCount(3);
    setPhase("countdown");
  };

  const reset = () => {
    stopRecognition();
    stopMic();
    phaseRef.current = "setup";
    setPhase("setup");
  };

  const shuffle = () => {
    if (pool.length < 2) return;
    setIdx((i) => (i + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length);
  };

  const submitRatings = () => {
    const score = timerOnlyScore(ratings);
    const p = promptRef.current;
    const metrics: SpeakMetrics = { durationS: DURATION, speakingRatio: 0, longestPauseS: 0, pauses: 0, steadiness: 0, words: null, wpm: null, fillers: null, transcript: null, mode: "timer" };
    const parts: Breakdown = selfQuestions.map((q, i) => ({ key: `q${i}`, label: q, value: (ratings[i] - 1) / 4, note: `You rated this ${ratings[i]} out of 5.` }));
    setResult({ score, parts, metrics, prompt: p.text, tip: "Try a voice round next time for an automatic scorecard on pauses and volume." });
    saveAttempt({ id: `${Date.now()}`, promptId: p.id, promptText: p.text, createdAt: new Date().toISOString(), score, metrics });
    try { void saveSpeakAttempt({ promptId: p.id, promptText: p.text, score, metrics }).catch(() => {}); } catch {}
    phaseRef.current = "result";
    setPhase("result");
    play("chime");
  };

  const progress = remaining / DURATION;
  const live = phase === "live";

  return (
    <div ref={rootRef} className="grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:items-start">
      {/* Stage */}
      <div className="relative overflow-hidden rounded-2xl border-2 border-ink/20 bg-[#0c0306] lg:sticky lg:top-24">
        <div className="relative aspect-[4/5] sm:aspect-square">
          {reduce ? (
            <MicSticker className="absolute inset-[20%]" bg="#e3242b" title="Stage microphone" />
          ) : (
            <MicScene level={level} active beam="#ffd77a" accent="#e3242b" className="absolute inset-0" />
          )}
          <AnimatePresence>
            {phase === "countdown" && (
              <motion.div
                key={`c${count}`}
                initial={{ scale: 2.2, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.4, opacity: 0 }}
                className="display pointer-events-none absolute inset-0 grid place-items-center text-[40vw] text-accent sm:text-[16rem]"
                aria-live="assertive"
              >
                {count > 0 ? count : "Go"}
              </motion.div>
            )}
          </AnimatePresence>
          {live && (
            <div className="pointer-events-none absolute top-4 right-4 size-28 sm:size-32">
              <svg viewBox="0 0 100 100" className="-rotate-90">
                <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,233,184,0.2)" strokeWidth="8" />
                <circle cx="50" cy="50" r="44" fill="none" stroke="#ffc531" strokeWidth="8" strokeDasharray={276.5} strokeDashoffset={276.5 * (1 - progress)} strokeLinecap="round" />
              </svg>
              <span className="display absolute inset-0 grid place-items-center text-5xl tabular-nums" aria-label={`${Math.ceil(remaining)} seconds left`}>
                {Math.ceil(remaining)}
              </span>
            </div>
          )}
          {live && roundMode === "voice" && (
            <p className="absolute bottom-4 left-4 flex items-center gap-2 rounded-md bg-[#e3242b] px-3 py-1.5 text-sm font-bold text-white">
              <span className="size-2.5 animate-pulse rounded-sm bg-white" /> Listening
            </p>
          )}
        </div>
        {live && transcribe && roundMode === "voice" && (
          <p className="max-h-32 overflow-y-auto border-t-2 border-ink/20 p-4 text-lg" aria-live="polite">
            {liveText || <span className="opacity-60">Your words will appear here as you speak...</span>}
          </p>
        )}
      </div>

      {/* Controls */}
      <div className="card p-6 sm:p-8">
        <AnimatePresence mode="wait" initial={false}>
          {(phase === "setup" || phase === "countdown" || phase === "live") && (
            <motion.div key="run" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}>
              <fieldset disabled={phase !== "setup"} className="disabled:opacity-60">
                <legend className="mb-2 text-sm font-semibold">Difficulty</legend>
                <div className="flex flex-wrap gap-2">
                  {(["any", "warm-up", "steady", "stretch"] as Difficulty[]).map((d) => (
                    <button
                      key={d}
                      type="button"
                      data-sound="note"
                      data-step={["any", "warm-up", "steady", "stretch"].indexOf(d)}
                      aria-pressed={difficulty === d}
                      onClick={() => {
                        setDifficulty(d);
                        setIdx(0);
                      }}
                      className={`rounded-md border-2 border-paper-ink px-3 py-1.5 text-sm font-semibold ${difficulty === d ? "bg-paper-ink text-paper" : ""}`}
                    >
                      {d === "any" ? "Any" : d[0].toUpperCase() + d.slice(1)}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="mt-6" style={{ perspective: 900 }}>
                <p className="mb-2 text-sm font-semibold">Your topic</p>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.blockquote
                    key={prompt.id}
                    initial={reduce ? { opacity: 0 } : { rotateX: -90, opacity: 0 }}
                    animate={{ rotateX: 0, opacity: 1 }}
                    exit={reduce ? { opacity: 0 } : { rotateX: 90, opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    className="display-soft rounded-lg bg-accent p-5 text-3xl text-[#14060a] sm:text-4xl"
                    aria-live="polite"
                  >
                    {prompt.text}
                  </motion.blockquote>
                </AnimatePresence>
                {phase === "setup" && (
                  <button type="button" data-sound="flick" onClick={shuffle} className="mt-3 inline-flex items-center gap-2 font-semibold underline underline-offset-4">
                    <Shuffle aria-hidden className="size-4" /> Different topic
                  </button>
                )}
              </div>

              {phase === "setup" && (
                <>
                  <fieldset className="mt-6">
                    <legend className="mb-2 text-sm font-semibold">How to score it</legend>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <label className={`flex cursor-pointer items-start gap-3 rounded-md border-2 border-paper-ink p-3 ${mode === "voice" ? "bg-paper-ink/10" : ""}`}>
                        <input type="radio" name="mode" className="mt-1 accent-[#ffc531]" checked={mode === "voice"} onChange={() => setMode("voice")} />
                        <span>
                          <span className="flex items-center gap-1.5 font-semibold">
                            <Mic aria-hidden className="size-4" /> Use my mic
                          </span>
                          <span className="text-sm opacity-80">Automatic scorecard. Audio stays on your device.</span>
                        </span>
                      </label>
                      <label className={`flex cursor-pointer items-start gap-3 rounded-md border-2 border-paper-ink p-3 ${mode === "timer" ? "bg-paper-ink/10" : ""}`}>
                        <input type="radio" name="mode" className="mt-1 accent-[#ffc531]" checked={mode === "timer"} onChange={() => setMode("timer")} />
                        <span>
                          <span className="flex items-center gap-1.5 font-semibold">
                            <Timer aria-hidden className="size-4" /> Timer only
                          </span>
                          <span className="text-sm opacity-80">No mic. Rate yourself after.</span>
                        </span>
                      </label>
                    </div>
                  </fieldset>
                  {mode === "voice" && canTranscribe && (
                    <label className="mt-4 flex cursor-pointer items-start gap-3">
                      <input type="checkbox" className="mt-1 size-4 accent-[#ffc531]" checked={transcribe} onChange={(e) => setTranscribe(e.target.checked)} />
                      <span>
                        <span className="font-semibold">Live transcript and filler-word count</span>
                        <span className="block text-sm opacity-80">
                          Uses your browser&apos;s speech service, which may send audio to the browser maker (for example Google in Chrome). Leave it off to keep everything on your device.
                        </span>
                      </span>
                    </label>
                  )}
                  {(notice || micState === "denied") && (
                    <p role="status" className="mt-4 rounded-md border-2 border-accent p-3 text-sm">
                      {notice ?? "Mic access is blocked. Allow it in your browser's site settings, or use timer only."}
                    </p>
                  )}
                  <button type="button" onClick={begin} className="btn btn-paper mt-6 w-full !bg-accent !text-[#14060a] !border-accent text-xl sm:w-auto">
                    Start 30 seconds
                  </button>
                </>
              )}

              {phase === "countdown" && <p className="mt-6 text-lg">Get ready. Take a breath.</p>}
              {live && (
                <div className="mt-6">
                  <p className="text-lg">Talk until the ring runs out. If you lose the thread, keep going: say your last point again in new words.</p>
                  <button type="button" onClick={finish} className="btn btn-paper mt-4">
                    <Square aria-hidden className="size-4" /> Finish early
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {phase === "rate" && (
            <motion.div key="rate" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <h2 className="display text-5xl">Time. How did it go?</h2>
              <p className="mt-2 opacity-85">Rate each from 1 (not really) to 5 (yes, fully).</p>
              <div className="mt-6 space-y-5">
                {selfQuestions.map((q, qi) => (
                  <fieldset key={q}>
                    <legend className="mb-2 font-semibold">{q}</legend>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <label key={n} className={`grid size-11 cursor-pointer place-items-center rounded-md border-2 border-paper-ink font-bold ${ratings[qi] === n ? "bg-accent text-[#14060a]" : ""}`}>
                          <input type="radio" data-sound="note" data-step={n - 1} name={`q${qi}`} value={n} className="sr-only" checked={ratings[qi] === n} onChange={() => setRatings((r) => r.map((v, i) => (i === qi ? n : v)))} />
                          {n}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                ))}
              </div>
              <button type="button" disabled={ratings.some((r) => r === 0)} onClick={submitRatings} className="btn btn-paper mt-6">
                See my scorecard
              </button>
            </motion.div>
          )}

          {phase === "result" && result && (
            <motion.div key="result" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} aria-live="polite">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold opacity-80">Your scorecard</p>
                  <p className="hand mt-1 text-xl">&ldquo;{result.prompt}&rdquo;</p>
                </div>
                <CountUp value={result.score} className="display text-8xl text-accent" />
              </div>
              <ul className="mt-6 space-y-4">
                {result.parts.map((p, i) => (
                  <li key={p.key}>
                    <div className="flex justify-between gap-3 text-sm font-semibold">
                      <span>{p.label}</span>
                      <span className="tabular-nums">{Math.round(p.value * 100)}</span>
                    </div>
                    <div className="mt-1 h-3 overflow-hidden rounded-sm bg-paper-ink/15">
                      <motion.div className="h-full rounded-sm bg-accent" initial={{ width: 0 }} animate={{ width: `${p.value * 100}%` }} transition={{ delay: 0.2 + i * 0.12, type: "spring", stiffness: 80, damping: 16 }} />
                    </div>
                    <p className="mt-1 text-sm opacity-85">{p.note}</p>
                  </li>
                ))}
              </ul>
              <div className="mt-6 rounded-lg border-2 border-accent p-4">
                <p className="text-sm font-semibold text-accent">Try this next time</p>
                <p className="mt-1">{result.tip}</p>
              </div>
              {result.metrics.transcript && (
                <details className="mt-4">
                  <summary className="cursor-pointer font-semibold">What we heard (fillers highlighted)</summary>
                  <p className="mt-2 leading-relaxed opacity-90">
                    <Highlighted text={result.metrics.transcript} />
                  </p>
                </details>
              )}
              <p className="mt-4 text-sm opacity-75">
                A practice guide, measured in your browser. Saved on this device only.{" "}
                <Link href="/me" className="underline underline-offset-4">
                  See your attempts
                </Link>
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  className="btn btn-paper !bg-accent !text-[#14060a] !border-accent"
                  onClick={() => {
                    shuffle();
                    reset();
                  }}
                >
                  <RotateCcw aria-hidden className="size-4" /> New topic, go again
                </button>
                <Link href="/circles" className="btn btn-paper btn-ghost !bg-transparent !text-paper-ink">
                  Find a circle to practise with
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
