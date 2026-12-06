"use client";

// The home page's stage: one speaker under two spotlights goes from "um" to applause, which is the
// promise of the page in four beats. It plays by itself while on screen, a click skips ahead, and
// with the optional mic on, the visitor's own volume decides how bold the speaker gets.
import { useInView } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { Mic, MicOff } from "lucide-react";
import { jitter } from "@/components/motion/kinetic-title";
import { play } from "@/lib/sound";
import { useMicLevel } from "@/lib/use-mic-level";

const beats = [
  { say: "um…", name: "Shy", hold: 2200 },
  { say: "hi, I'm new here.", name: "Hello", hold: 2200 },
  { say: "here's what I think.", name: "My idea", hold: 2500 },
  { say: "thank you!", name: "Applause", hold: 3400 },
];

const r2 = (v: number) => Math.round(v * 100) / 100;
const CREAM = "#fff5da";
const INK = "#3d0610";

const reducedQuery = "(prefers-reduced-motion: reduce)";
function watchReduced(changed: () => void) {
  const q = window.matchMedia(reducedQuery);
  q.addEventListener("change", changed);
  return () => q.removeEventListener("change", changed);
}

export function StageAct({ className }: { className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root, { amount: 0.4 });
  const reduce = useSyncExternalStore(watchReduced, () => window.matchMedia(reducedQuery).matches, () => false);
  const [beat, setBeat] = useState(0);
  const [round, setRound] = useState(0);
  const { level, state, start, stop } = useMicLevel();
  const mic = state === "on";

  const go = (next: number) => {
    setBeat(next);
    if (next === 3) setRound((r) => r + 1);
  };

  useEffect(() => {
    if (!seen || reduce || mic) return;
    const t = setTimeout(() => {
      setBeat((b) => (b + 1) % beats.length);
      if (beat === 2) setRound((r) => r + 1);
    }, beats[beat].hold);
    return () => clearTimeout(t);
  }, [seen, reduce, mic, beat]);

  // Voice mode: louder means bolder. A peak is held briefly so a pause between words does not drop it.
  useEffect(() => {
    const el = root.current;
    if (!mic || !el) return;
    let raf = 0;
    let peak = 0;
    let shown = -1;
    let until = 0;
    const loop = (t: number) => {
      const v = level.current;
      el.style.setProperty("--voice", v.toFixed(3));
      peak = Math.max(v, peak * 0.985);
      const next = peak > 0.55 ? 3 : peak > 0.32 ? 2 : peak > 0.14 ? 1 : 0;
      if (next !== shown && (next > shown || t > until)) {
        shown = next;
        until = t + (next === 3 ? 2200 : 700);
        setBeat(next);
        if (next === 3) setRound((r) => r + 1);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      el.style.removeProperty("--voice");
    };
  }, [mic, level]);

  const cheering = beat === 3;

  return (
    <div className={className}>
      <div ref={root} data-beat={beat} data-live={seen ? "" : undefined} className="act relative mx-auto w-full">
        <button
          type="button"
          data-sound="pop"
          aria-label={`On stage: ${beats[beat].say} Show the next moment.`}
          onClick={() => {
            const next = (beat + 1) % beats.length;
            if (next === 3) play("chime");
            go(next);
          }}
          className="relative block h-[430px] w-full cursor-pointer overflow-hidden sm:h-[480px]"
        >
          {/* two spotlights that settle on the speaker as confidence grows */}
          <span aria-hidden className="act-beam act-beam-left" />
          <span aria-hidden className="act-beam act-beam-right" />
          <span aria-hidden className="act-pool" />

          <span aria-hidden className="absolute inset-x-0 top-[16%] flex justify-center">
            <span key={beat} className="act-bubble display">
              {beats[beat].say.split(" ").map((word, i) => (
                <span key={i} className="act-word" style={{ animationDelay: `${r2(0.08 + i * 0.09)}s` }}>
                  {word}
                </span>
              ))}
            </span>
          </span>

          {/* the speaker */}
          <svg aria-hidden viewBox="0 0 200 240" className="absolute bottom-[52px] left-1/2 h-[210px] -translate-x-1/2 overflow-visible sm:h-[240px]">
            <g className="act-person">
              <path className="act-arm act-arm-left" d="M62 148 Q 44 178 50 208" />
              <path className="act-arm act-arm-right" d="M138 148 Q 156 178 150 208" />
              <path d="M52 240 V176 C 52 138 74 122 100 122 S 148 138 148 176 V240 Z" fill="var(--accent)" />
              <path d="M82 124 L100 146 L118 124" fill="none" stroke={CREAM} strokeWidth="7" strokeLinejoin="round" />
              <g className="act-head">
                <circle cx="100" cy="72" r="44" fill={CREAM} />
                <path d="M57 62 C 62 24 104 14 128 32 C 142 41 146 54 143 64 C 120 62 98 52 90 40 C 82 54 70 61 57 62Z" fill={INK} />
                <g className="act-eyes" fill={INK}>
                  <circle cx="84" cy="74" r="5" />
                  <circle cx="116" cy="74" r="5" />
                </g>
                <circle cx="72" cy="88" r="7" fill="var(--accent)" opacity="0.28" />
                <circle cx="128" cy="88" r="7" fill="var(--accent)" opacity="0.28" />
                <ellipse className="act-mouth" cx="100" cy="95" rx="11" ry="8" fill={INK} />
              </g>
            </g>
            {/* the podium stays put while the speaker rises behind it */}
            <path d="M44 204 H156 L144 250 H56Z" fill="var(--pop)" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
            <rect x="34" y="192" width="132" height="15" rx="5" fill={CREAM} stroke={INK} strokeWidth="4" />
            <path d="M86 236 L100 220 L114 236" fill="none" stroke={CREAM} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>

          {/* the audience, who get to their feet for the last beat */}
          <span aria-hidden className="absolute inset-x-0 bottom-0 flex h-[96px] items-end justify-center">
            {Array.from({ length: 9 }, (_, i) => (
              <svg key={i} viewBox="0 0 80 100" className="act-fan -mx-1 w-[13%] max-w-[78px] overflow-visible" style={{ animationDelay: `${r2(jitter(i, 31) * 0.35)}s`, translate: `0 ${i % 2 ? 14 : 2}px` }}>
                <path className="act-hand" d="M14 66 L4 30" />
                <path className="act-hand" d="M66 66 L76 30" />
                <circle cx="40" cy="42" r="20" />
                <path d="M8 100 C 8 74 22 64 40 64 S 72 74 72 100Z" />
              </svg>
            ))}
          </span>

          {cheering && !reduce && (
            <span key={round} aria-hidden className="pointer-events-none absolute top-[26%] left-1/2">
              {Array.from({ length: 28 }, (_, i) => {
                const a = (i / 28) * Math.PI * 2;
                const far = 110 + jitter(i, 41) * 150;
                return (
                  <span
                    key={i}
                    className="act-confetti"
                    style={{ "--x": `${r2(Math.cos(a) * far)}px`, "--y": `${r2(Math.sin(a) * far * 0.6)}px`, "--spin": `${Math.round(jitter(i, 43) * 720 - 360)}deg`, background: ["var(--accent)", "var(--pop)", INK, CREAM][i % 4], animationDelay: `${r2(jitter(i, 47) * 0.12)}s` } as CSSProperties}
                  />
                );
              })}
            </span>
          )}
        </button>

        <ol aria-hidden className="flex justify-center gap-2 pt-4 sm:gap-3">
          {beats.map((b, i) => (
            <li key={b.name} className="flex w-[70px] flex-col items-center gap-1.5 sm:w-24">
              <span className="h-1.5 w-full overflow-hidden rounded-full bg-on-deep/25">
                <span
                  key={`${beat}-${mic}`}
                  className={`block h-full origin-left bg-on-deep ${i === beat && seen && !reduce && !mic ? "act-progress" : ""}`}
                  style={{ transform: `scaleX(${i < beat || (i === beat && (reduce || mic)) ? 1 : 0})`, animationDuration: `${beats[i].hold}ms` }}
                />
              </span>
              <span className={`hand text-lg transition-opacity ${i === beat ? "opacity-100" : "opacity-50"}`}>{b.name}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="relative z-10 mt-5 flex flex-col items-center gap-2 px-4 text-center">
        <button type="button" onClick={() => (mic ? stop() : start())} aria-pressed={mic} className="btn !bg-paper !text-paper-ink !border-paper-ink text-base">
          {mic ? <MicOff aria-hidden className="size-4" /> : <Mic aria-hidden className="size-4" />}
          {mic ? "Turn mic off" : state === "starting" ? "Asking for mic..." : "Light the stage with your voice"}
        </button>
        <p className="max-w-xs text-sm opacity-85" aria-live="polite">
          {state === "denied"
            ? "Mic access was blocked. Allow it in your browser's site settings to try this."
            : state === "unsupported"
              ? "This browser can't share the mic. Try the latest Chrome, Edge, Safari or Firefox."
              : mic
                ? "Speak up and the room responds. Your voice stays on this device."
                : "Optional. The louder you are, the bolder the speaker. Nothing is recorded or played back."}
        </p>
      </div>

      <style>{`
        .act{--voice:0;--glow:.1;--stand:22px;--size:.74}
        .act[data-beat="1"]{--glow:.15;--stand:13px;--size:.86}
        .act[data-beat="2"]{--glow:.2;--stand:5px;--size:.96}
        .act[data-beat="3"]{--glow:.28;--stand:-6px;--size:1.12}
        .act-beam{position:absolute;top:-6%;bottom:56px;width:62%;pointer-events:none;
          background:linear-gradient(180deg,rgba(255,245,218,.95),rgba(255,245,218,.25));
          opacity:calc(var(--glow) + var(--voice) * .25);transition:opacity .7s ease,rotate .9s cubic-bezier(.34,1.3,.64,1)}
        .act-beam-left{left:0;transform-origin:20% 0;clip-path:polygon(14% 0,26% 0,100% 100%,38% 100%)}
        .act-beam-right{right:0;transform-origin:80% 0;clip-path:polygon(74% 0,86% 0,62% 100%,0 100%)}
        .act:not([data-beat="3"])[data-live] .act-beam-left{animation:act-search 5s ease-in-out infinite}
        .act:not([data-beat="3"])[data-live] .act-beam-right{animation:act-search 6s ease-in-out -2s infinite reverse}
        @keyframes act-search{0%,100%{rotate:-5deg}50%{rotate:5deg}}
        .act-pool{position:absolute;bottom:30px;left:50%;width:min(80%,420px);height:58px;translate:-50% 0;border-radius:50%;
          background:radial-gradient(closest-side,rgba(255,241,193,.75),rgba(255,197,49,0));scale:var(--size);transition:scale .7s cubic-bezier(.34,1.3,.64,1)}

        .act-bubble{position:relative;display:flex;flex-wrap:wrap;justify-content:center;gap:0 .28em;max-width:86%;padding:.35em .7em .45em;
          font-size:clamp(1.9rem,7vw,3rem);line-height:1;color:${INK};background:${CREAM};border:3px solid ${INK};border-radius:22px;
          box-shadow:7px 9px 0 rgba(0,0,0,.25);scale:calc(var(--size) + var(--voice) * .18);rotate:-2deg;
          animation:act-say .65s cubic-bezier(.34,1.45,.64,1) both}
        .act-bubble::after{content:"";position:absolute;left:50%;bottom:-13px;width:20px;height:20px;background:inherit;
          border-right:3px solid ${INK};border-bottom:3px solid ${INK};translate:-50% 0;rotate:45deg}
        .act[data-beat="3"] .act-bubble{background:var(--accent);color:${CREAM}}
        @keyframes act-say{from{opacity:0;transform:translateY(34px) scale(.4)}to{opacity:1;transform:none}}
        .act-word{display:inline-block;animation:act-word .5s cubic-bezier(.34,1.56,.64,1) both}
        @keyframes act-word{from{opacity:0;transform:translateY(.45em) rotate(8deg)}to{opacity:1;transform:none}}
        .act[data-beat="0"] .act-word{animation:act-word .5s ease both,act-tremble .22s linear .6s infinite}
        @keyframes act-tremble{0%,100%{translate:-1px 0}50%{translate:1.5px .5px}}

        .act-person{translate:0 var(--stand);transition:translate .7s cubic-bezier(.34,1.4,.64,1)}
        .act[data-live] .act-person{animation:act-breathe 3.4s ease-in-out infinite}
        .act[data-live][data-beat="3"] .act-person{animation:act-hop .62s cubic-bezier(.45,0,.55,1) 3}
        @keyframes act-breathe{50%{transform:translateY(-4px)}}
        @keyframes act-hop{50%{transform:translateY(-18px)}}
        .act-head{transform-box:fill-box;transform-origin:50% 100%;transition:transform .7s cubic-bezier(.34,1.5,.64,1)}
        .act[data-beat="0"] .act-head{transform:translateY(7px) rotate(-11deg)}
        .act[data-beat="1"] .act-head{transform:translateY(3px) rotate(-4deg)}
        .act[data-beat="2"] .act-head{transform:rotate(4deg)}
        .act-eyes{transform-box:fill-box;transform-origin:center;transition:translate .5s ease}
        .act[data-beat="0"] .act-eyes{translate:-3px 6px}
        .act[data-live] .act-eyes{animation:act-blink 4.2s linear infinite}
        @keyframes act-blink{0%,93%,100%{scale:1 1}96%{scale:1 .12}}
        .act-mouth{transform-box:fill-box;transform-origin:center;scale:.45 .3;transition:scale .3s ease}
        .act[data-live][data-beat="1"] .act-mouth{animation:act-talk .42s ease-in-out infinite}
        .act[data-live][data-beat="2"] .act-mouth{animation:act-talk .3s ease-in-out infinite}
        .act[data-beat="3"] .act-mouth{scale:1.25 1.15}
        @keyframes act-talk{0%,100%{scale:.7 .3}50%{scale:1 1}}
        .act-arm{fill:none;stroke:var(--accent);stroke-width:19;stroke-linecap:round;transition:d .6s cubic-bezier(.34,1.4,.64,1),transform .6s cubic-bezier(.34,1.5,.64,1)}
        .act-arm-left{transform-origin:62px 148px}
        .act-arm-right{transform-origin:138px 148px}
        .act[data-beat="2"] .act-arm-right{transform:rotate(-82deg)}
        .act[data-beat="3"] .act-arm-left{transform:rotate(118deg)}
        .act[data-beat="3"] .act-arm-right{transform:rotate(-118deg)}

        .act-fan{fill:color-mix(in srgb,var(--on-deep) 24%,var(--deep));stroke:var(--deep);stroke-width:3;transition:fill .5s ease}
        .act[data-beat="3"] .act-fan{fill:color-mix(in srgb,var(--on-deep) 46%,var(--deep));animation:act-cheer .48s ease-in-out infinite alternate}
        @keyframes act-cheer{to{transform:translateY(-13px)}}
        .act-hand{stroke:color-mix(in srgb,var(--on-deep) 46%,var(--deep));stroke-width:11;stroke-linecap:round;opacity:0;transform:translateY(34px);transition:opacity .3s ease,transform .45s cubic-bezier(.34,1.56,.64,1)}
        .act[data-beat="3"] .act-hand{opacity:1;transform:none}

        .act-confetti{position:absolute;width:9px;height:15px;border-radius:2px;opacity:0;animation:act-burst 1.9s cubic-bezier(.15,.8,.3,1) forwards}
        @keyframes act-burst{0%{opacity:1;transform:none}60%{opacity:1;transform:translate(var(--x),var(--y)) rotate(var(--spin))}
          100%{opacity:0;transform:translate(var(--x),calc(var(--y) + 130px)) rotate(calc(var(--spin) * 1.6))}}
        .act-progress{animation:act-fill linear forwards}
        @keyframes act-fill{from{transform:scaleX(0)}to{transform:scaleX(1)}}
      `}</style>
    </div>
  );
}
