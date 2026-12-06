"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { play, setSoundEnabled, soundEnabled, subscribeSound, unlockSound, type SoundName } from "@/lib/sound";

/**
 * The corner sound switch, plus one site-wide listener: pressing a control gives a soft wooden tap.
 * Any element can pick its own effect with data-sound="name".
 */
export function SoundToggle() {
  // Sound is on unless the visitor switched it off. The first click, tap or key press lets the browser start it.
  const on = useSyncExternalStore(subscribeSound, soundEnabled, () => true);
  // What it showed when it was pressed. The same press can unlock audio before the click lands.
  const wasOn = useRef(false);
  useEffect(() => {
    const gestures = ["pointerdown", "pointerup", "touchend", "keydown", "click"] as const;
    gestures.forEach((g) => window.addEventListener(g, unlockSound, { passive: true }));
    return () => gestures.forEach((g) => window.removeEventListener(g, unlockSound));
  }, []);
  useEffect(() => {
    // Internal links are voiced by the page transition, so they are not clicked here too.
    const pressable = "a[target='_blank'], button, summary, [role='option'], input[type='radio'], input[type='checkbox'], [data-sound]";
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.(pressable);
      if (!el || el.closest("[data-sound-switch]")) return;
      const tagged = el.closest("[data-sound]");
      play((tagged?.getAttribute("data-sound") as SoundName | undefined) ?? "click", 1, false, Number(tagged?.getAttribute("data-step") ?? 0));
    };
    // Only the big doors and tickets speak on hover, once as the pointer arrives.
    let over: Element | null = null;
    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const el = (e.target as Element | null)?.closest?.("[data-hover-sound]") ?? null;
      if (el && el !== over) play("door", 1, false, Number(el.getAttribute("data-step") ?? 0));
      over = el;
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("pointerover", onOver, { passive: true });
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("pointerover", onOver);
    };
  }, []);

  return (
    <div data-sound-switch className="fixed right-3 bottom-3 z-[55] flex items-center gap-2 sm:right-5 sm:bottom-5">
      {!on && (
        <span aria-hidden className="hand hidden -rotate-3 rounded-md border-2 border-[#1b1714] bg-[#fffdf6] px-2 py-0.5 text-lg text-[#1b1714] sm:block">
          turn the sound on
        </span>
      )}
      <button
        type="button"
        aria-pressed={on}
        onPointerDown={() => (wasOn.current = soundEnabled())}
        onKeyDown={() => (wasOn.current = soundEnabled())}
        onClick={() => setSoundEnabled(!wasOn.current)}
        className="flex h-12 items-center gap-2 rounded-md border-2 border-[#1b1714] bg-[#fffdf6] px-3 text-sm font-bold text-[#1b1714] shadow-[3px_4px_0_rgba(0,0,0,0.3)] transition-transform hover:-translate-y-0.5"
      >
        {on ? <Volume2 aria-hidden className="size-5" /> : <VolumeX aria-hidden className="size-5" />}
        <span className="sr-only">Sound effects</span>
        <span aria-hidden className="flex h-5 items-end gap-0.5">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={`w-1 rounded-[1px] bg-[#1b1714] ${on ? "eq-bar" : ""}`} style={{ height: on ? "100%" : "20%", animationDelay: `${i * 0.13}s` }} />
          ))}
        </span>
      </button>
    </div>
  );
}
