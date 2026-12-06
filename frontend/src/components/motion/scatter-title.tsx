"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useRef } from "react";
import { jitter } from "./kinetic-title";

function Letter({ ch, i, progress, spread }: { ch: string; i: number; progress: MotionValue<number>; spread: number }) {
  const dx = (jitter(i, 3) - 0.5) * spread * 2;
  const dy = (jitter(i, 7) - 0.5) * spread * 1.4;
  const r = (jitter(i, 11) - 0.5) * 120;
  const x = useTransform(progress, [0, 1], [dx, 0]);
  const y = useTransform(progress, [0, 1], [dy, 0]);
  const rotate = useTransform(progress, [0, 1], [r, (jitter(i, 5) - 0.5) * 5]);
  const opacity = useTransform(progress, [0, 0.25], [0.25, 1]);
  return (
    <motion.span className="inline-block will-change-transform" style={{ x, y, rotate, opacity }}>
      {ch}
    </motion.span>
  );
}

/**
 * Letters start scattered across the section and assemble as it scrolls into place.
 * Used on the Students page: the sentence comes together the way a talk does.
 */
export function ScatterTitle({ lines, className, spread = 420 }: { lines: string[]; className?: string; spread?: number }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center 55%"] });
  let n = 0;
  return (
    <h2 ref={ref} className={className}>
      <span className="sr-only">{lines.join(" ")}</span>
      {lines.map((line, li) => (
        <span key={li} aria-hidden className="block whitespace-nowrap">
          {line.split("").map((ch, ci) => {
            const i = n++;
            if (ch === " ") return <span key={ci} className="inline-block w-[0.22em]" />;
            if (reduce) return <span key={ci}>{ch}</span>;
            return <Letter key={ci} ch={ch} i={i} progress={scrollYProgress} spread={spread} />;
          })}
        </span>
      ))}
    </h2>
  );
}
