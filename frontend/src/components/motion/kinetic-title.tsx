"use client";

import { motion, useInView } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useEffect, useRef, useSyncExternalStore, type CSSProperties } from "react";

// Deterministic jitter so server and client render the same tilt per letter.
export function jitter(i: number, seed = 1) {
  const x = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  // Rounded: Math.sin differs in the last digits between server and browser.
  return Math.round((x - Math.floor(x)) * 1e4) / 1e4;
}

/** True once the first-visit name has cleared, or when there is no intro at all. */
function curtainIsUp() {
  const opening = document.querySelector(".intro-cue")?.getAnimations()[0];
  return !opening || Number(opening.currentTime ?? 0) >= 2090; // the cue in intro-loader fires at 2.1s
}

function watchCurtain(changed: () => void) {
  document.addEventListener("animationstart", changed);
  return () => document.removeEventListener("animationstart", changed);
}

type Props = {
  lines: string[];
  className?: string;
  lineClassName?: string;
  as?: "h1" | "h2" | "p";
  delay?: number;
  /** Letters lean away from the cursor, like loose type on a pinboard. */
  reactive?: boolean;
  tilt?: number;
  style?: CSSProperties;
  /** "mount" drops the letters in on load (heroes); "view" waits until the heading scrolls into view. */
  trigger?: "mount" | "view";
  id?: string;
};

/**
 * Big wobbly display headline. Letters drop in on a spring with a slight, fixed tilt each,
 * then lean away from the pointer. Screen readers get the plain sentence.
 */
export function KineticTitle({ lines, className, lineClassName, as = "h1", delay = 0, reactive = true, tilt = 4, style, trigger = "mount", id }: Props) {
  const reduce = useReducedMotion();
  const wrap = useRef<HTMLElement | null>(null);
  const seen = useInView(wrap, { once: true, margin: "-20% 0px" });
  const curtainUp = useSyncExternalStore(watchCurtain, curtainIsUp, () => false);
  const play = trigger === "mount" ? curtainUp : seen;
  const Tag = as;

  useEffect(() => {
    const el = wrap.current;
    if (!el || !reactive || reduce) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const letters = Array.from(el.querySelectorAll<HTMLElement>("[data-letter]"));
    let raf = 0;
    let px = -9999;
    let py = -9999;
    const onMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(apply);
    };
    const apply = () => {
      for (const l of letters) {
        const r = l.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const dx = cx - px;
        const dy = cy - py;
        const d = Math.hypot(dx, dy);
        const reach = 180;
        if (d < reach) {
          const f = (1 - d / reach) ** 2;
          l.style.transform = `translate(${(dx / d) * f * 18}px, ${(dy / d) * f * 14}px) rotate(${(dx > 0 ? 1 : -1) * f * 12}deg)`;
        } else if (l.style.transform) {
          l.style.transform = "";
        }
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [reactive, reduce]);

  let n = 0;
  return (
    <Tag ref={wrap as never} id={id} className={className} style={style}>
      <span className="sr-only">{lines.join(" ")}</span>
      {lines.map((line, li) => (
        <span key={li} aria-hidden className={`block whitespace-nowrap ${lineClassName ?? ""}`}>
          {line.split("").map((ch, ci) => {
            const i = n++;
            // Rounded so server and client serialise the same transform string.
            const rot = Math.round((jitter(i) - 0.5) * tilt * 10) / 10;
            if (ch === " ") return <span key={ci} className="inline-block w-[0.22em]" />;
            return (
              <motion.span
                key={ci}
                className="inline-block will-change-transform"
                initial={{ y: "70%", opacity: 0, rotate: rot * 4 }}
                animate={play ? { y: "0%", opacity: 1, rotate: rot } : undefined}
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 16, delay: delay + i * 0.03 }}
              >
                <span data-letter className="inline-block transition-transform duration-300 ease-out">
                  {ch}
                </span>
              </motion.span>
            );
          })}
        </span>
      ))}
    </Tag>
  );
}
