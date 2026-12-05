"use client";

import { useEffect } from "react";
import { playIfAudible, warmSound } from "@/lib/sound";

/**
 * Tells the first-visit opening that React has taken over the page, so it can start without stalls,
 * and voices it: each letter gets a climbing note as it pops up, and a soft whoosh as they leave.
 * Browsers only allow this sound when the visitor has sound on and the site may already play audio.
 */
export function IntroGate() {
  useEffect(() => {
    const onStart = (e: AnimationEvent) => {
      const el = e.target as HTMLElement;
      if (e.animationName === "intro-pop") playIfAudible("letter", Array.prototype.indexOf.call(el.parentElement?.children ?? [], el));
      else if (e.animationName === "intro-out" && !el.previousElementSibling) playIfAudible("whoosh");
    };
    document.addEventListener("animationstart", onStart);
    // The opening waits for a calm moment before the first letter, which is time enough to wake audio.
    if (!document.documentElement.classList.contains("no-intro")) warmSound();
    (window as Window & { __iuReady?: boolean }).__iuReady = true;
    window.dispatchEvent(new Event("iu:ready"));
    // The opening is over well within this; stop listening so nothing else is voiced by accident.
    const t = window.setTimeout(() => document.removeEventListener("animationstart", onStart), 9000);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("animationstart", onStart);
    };
  }, []);
  return null;
}
