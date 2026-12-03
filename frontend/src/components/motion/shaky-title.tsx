"use client";

import { motion, useReducedMotion } from "motion/react";
import { jitter } from "./kinetic-title";

/** Letters shiver like nervous hands, then settle and stand still. Built for "From shaky to sure". */
export function ShakyTitle({ lines, className }: { lines: string[]; className?: string }) {
  const reduce = useReducedMotion();
  let n = 0;
  return (
    <h1 className={className}>
      <span className="sr-only">{lines.join(" ")}</span>
      {lines.map((line, li) => (
        <span key={li} aria-hidden className="block whitespace-nowrap">
          {line.split("").map((ch, ci) => {
            const i = n++;
            if (ch === " ") return <span key={ci} className="inline-block w-[0.22em]" />;
            const a = Math.round((jitter(i, 2) * 10 + 6) * 10) / 10;
            return (
              <motion.span
                key={ci}
                className="inline-block"
                initial={reduce ? false : { x: 0, y: 0, rotate: 0 }}
                animate={reduce ? undefined : { x: [0, a, -a, a * 0.7, -a * 0.5, a * 0.3, -a * 0.15, 0], y: [0, -a * 0.4, a * 0.4, -a * 0.25, a * 0.15, 0, 0, 0], rotate: [0, -6, 6, -4, 3, -1.5, 0.5, 0] }}
                transition={{ duration: 1.7, delay: 1.1 + (i % 5) * 0.03, ease: "easeOut" }}
              >
                {ch}
              </motion.span>
            );
          })}
        </span>
      ))}
    </h1>
  );
}

/** Letters stamp down one by one like a rubber stamp on a form. Used on the Colleges page. */
export function StampTitle({ lines, className }: { lines: string[]; className?: string }) {
  const reduce = useReducedMotion();
  let n = 0;
  return (
    <h1 className={className}>
      <span className="sr-only">{lines.join(" ")}</span>
      {lines.map((line, li) => (
        <span key={li} aria-hidden className="block whitespace-nowrap">
          {line.split(" ").map((word, wi) => {
            const i = n++;
            const r = Math.round((jitter(i, 4) - 0.5) * 8 * 10) / 10;
            return (
              <motion.span
                key={wi}
                className="mr-[0.22em] inline-block"
                initial={reduce ? false : { scale: 2.4, opacity: 0, rotate: r * 3 }}
                animate={{ scale: 1, opacity: 1, rotate: r }}
                transition={{ type: "spring", stiffness: 500, damping: 22, delay: 1.1 + i * 0.22 }}
              >
                {word}
              </motion.span>
            );
          })}
        </span>
      ))}
    </h1>
  );
}

/** Words slide in from alternating sides on a marquee-like rail. Used on the Partners page. */
export function RailTitle({ lines, className }: { lines: string[]; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <h1 className={className}>
      <span className="sr-only">{lines.join(" ")}</span>
      {lines.map((line, li) => (
        <motion.span
          key={li}
          aria-hidden
          className="block whitespace-nowrap"
          initial={reduce ? false : { x: li % 2 ? "60%" : "-60%", opacity: 0 }}
          animate={{ x: "0%", opacity: 1 }}
          transition={{ type: "spring", stiffness: 90, damping: 18, delay: 1.05 + li * 0.15 }}
        >
          {line}
        </motion.span>
      ))}
    </h1>
  );
}
