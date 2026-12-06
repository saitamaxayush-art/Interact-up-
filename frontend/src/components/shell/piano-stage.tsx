"use client";

// The Speak Booth footer: a wall of level meters that is also a piano. Once sound is on, Bella Ciao
// plays softly while it is on screen, the keys dance along, and the pointer can play them by hand.
import { motion, useInView } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type PointerEvent } from "react";
import { Music, Pause } from "lucide-react";
import { jitter } from "@/components/motion/kinetic-title";
import { audioRig, micIsOpen, pianoNote, setSoundEnabled, soundEnabled, subscribeSound } from "@/lib/sound";
import { startTheme } from "@/lib/theme-music";

// D major pentatonic (B minor's relative) over six octaves: every key agrees with the music underneath.
const KEYS = Array.from({ length: 28 }, (_, i) => 38 + Math.floor(i / 5) * 12 + [0, 2, 4, 7, 9][i % 5]);
const NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

const r2 = (v: number) => Math.round(v * 100) / 100;

function closestKey(midi: number) {
  return KEYS.reduce((best, k, i) => (Math.abs(k - midi) < Math.abs(KEYS[best] - midi) ? i : best), 0);
}

/** True once the visitor has made a gesture that lets the browser play audio. */
function useAudioUnlocked() {
  const [unlocked, setUnlocked] = useState(false);
  useEffect(() => {
    const check = () => {
      if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
      setUnlocked(true);
    };
    check();
    const events = ["pointerup", "keydown", "click"] as const;
    events.forEach((e) => window.addEventListener(e, check));
    return () => events.forEach((e) => window.removeEventListener(e, check));
  }, []);
  return unlocked;
}

export function PianoStage() {
  const root = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const struck = useRef<number[]>(KEYS.map(() => 0));
  const lastKey = useRef(-1);
  const live = useInView(root, { amount: 0.3 });
  const still = !!useReducedMotion();
  const sound = useSyncExternalStore(subscribeSound, soundEnabled, () => false);
  const mic = useSyncExternalStore(subscribeSound, micIsOpen, () => false);
  const unlocked = useAudioUnlocked();
  const [paused, setPaused] = useState(false);
  const [label, setLabel] = useState<{ id: number; key: number } | null>(null);
  const playing = live && sound && !mic && !paused && unlocked;
  // What the button said when it was pressed. The same press can unlock audio before the click lands.
  const wasPlaying = useRef(false);

  const flash = useCallback((i: number, power: number) => {
    struck.current[i] = Math.max(struck.current[i], power);
  }, []);

  useEffect(() => {
    if (!playing) return;
    audioRig();
    let stop = startTheme((midi) => flash(closestKey(midi), 0.8));
    // A hidden browser tab goes quiet.
    const onHide = () => {
      stop();
      stop = document.hidden ? () => {} : startTheme((midi) => flash(closestKey(midi), 0.8));
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      stop();
    };
  }, [playing, flash]);

  useEffect(() => {
    const el = row.current;
    if (!el || !live || still) return;
    let raf = 0;
    const keys = Array.from(el.children) as HTMLElement[];
    const loop = (t: number) => {
      keys.forEach((k, i) => {
        const power = struck.current[i];
        const idle = 0.26 + 0.07 * Math.sin(t / 520 + i * 0.55) + 0.04 * Math.sin(t / 290 + i * 1.7);
        k.style.transform = `scaleY(${Math.min(1, idle + power * 0.62)})`;
        k.style.filter = power > 0.12 ? `brightness(${1 + power * 0.5})` : "";
        k.dataset.lit = power > 0.3 ? "1" : "";
        struck.current[i] = power < 0.01 ? 0 : power * 0.945;
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [live, still]);

  const strike = (e: PointerEvent<HTMLDivElement>, again = false) => {
    const box = e.currentTarget.getBoundingClientRect();
    const i = Math.max(0, Math.min(KEYS.length - 1, Math.floor(((e.clientX - box.left) / box.width) * KEYS.length)));
    if (i === lastKey.current && !again) return;
    lastKey.current = i;
    flash(i, 1);
    setLabel((l) => ({ id: (l?.id ?? 0) + 1, key: i }));
    if (!sound || mic || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return;
    pianoNote(KEYS[i], { vol: 0.12, length: 2 });
  };

  const hint = mic
    ? "Quiet while your mic is on."
    : !sound
      ? "Sound is off. Tap the button to hear it."
      : !unlocked
        ? "Click anywhere to start the music."
        : "Run your cursor along the keys.";

  return (
    <div ref={root} className="relative h-[320px] w-full overflow-hidden select-none sm:h-[420px]">
      <div className="absolute inset-x-3 top-3 z-10 flex flex-wrap items-center justify-between gap-3 sm:inset-x-8">
        <button
          type="button"
          aria-pressed={playing}
          title={playing ? "Pause the music" : "Play the music"}
          onPointerDown={() => (wasPlaying.current = playing)}
          onKeyDown={() => (wasPlaying.current = playing)}
          onClick={() => {
            if (!sound) setSoundEnabled(true);
            setPaused(wasPlaying.current);
          }}
          className="btn !border-on-deep !bg-on-deep !text-deep text-base"
        >
          {playing ? <Pause aria-hidden className="size-4" /> : <Music aria-hidden className="size-4" />}
          Bring Your Creativity
        </button>
        <p className="text-right">
          <span className="hand block text-2xl">{hint}</span>
          <span className="block text-sm opacity-80">{playing ? "Playing" : "On the piano"}: Bella Ciao</span>
        </p>
      </div>

      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-[72%] cursor-pointer touch-pan-y"
        onPointerMove={(e) => strike(e)}
        onPointerDown={(e) => strike(e, true)}
        onPointerLeave={() => (lastKey.current = -1)}
      >
        {[0, 1].map((i) => (
          <motion.div
            key={i}
            className="pointer-events-none absolute -top-24 h-[140%] w-[34%] origin-top opacity-25"
            style={{ left: i ? "58%" : "8%", background: "#fffdf6", clipPath: "polygon(46% 0, 54% 0, 100% 100%, 0 100%)" }}
            animate={live && !still ? { rotate: i ? [16, -16, 16] : [-16, 16, -16] } : undefined}
            transition={{ duration: 8 + i, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
        {label && !still && (
          <motion.span
            key={label.id}
            className="display pointer-events-none absolute bottom-[45%] -translate-x-1/2 text-4xl"
            style={{ left: `${r2(((label.key + 0.5) / KEYS.length) * 100)}%` }}
            initial={{ y: 20, opacity: 1, scale: 0.7 }}
            animate={{ y: -90, opacity: 0, scale: 1.2 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          >
            {NAMES[KEYS[label.key] % 12]}
          </motion.span>
        )}
        <div ref={row} className="absolute inset-x-2 bottom-0 flex h-full items-end gap-1 sm:gap-1.5">
          {KEYS.map((midi, i) => (
            <span
              key={midi}
              className="h-full flex-1 origin-bottom rounded-t-md data-[lit='1']:!bg-[#fffdf6]"
              style={{ background: i % 5 === 0 ? "var(--pop)" : "var(--on-deep)", transform: `scaleY(${r2(0.2 + jitter(i, 2) * 0.2)})` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
