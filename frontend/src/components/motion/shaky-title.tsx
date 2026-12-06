"use client";

import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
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
                initial={{ x: 0, y: 0, rotate: 0 }}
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
export function StampTitle({
  lines,
  className,
  as = "h1",
  trigger = "mount",
  id,
}: {
  lines: string[];
  className?: string;
  as?: "h1" | "h2";
  /** "mount" stamps on page load (heroes); "view" waits until the heading scrolls into view. */
  trigger?: "mount" | "view";
  id?: string;
}) {
  const reduce = useReducedMotion();
  const Tag = as;
  const base = trigger === "mount" ? 1.1 : 0;
  let n = 0;
  return (
    <Tag className={className} id={id}>
      <span className="sr-only">{lines.join(" ")}</span>
      {lines.map((line, li) => (
        <span key={li} aria-hidden className="block whitespace-nowrap">
          {line.split(" ").map((word, wi) => {
            const i = n++;
            const r = Math.round((jitter(i, 4) - 0.5) * 8 * 10) / 10;
            const to = { scale: 1, opacity: 1, rotate: r };
            return (
              <motion.span
                key={wi}
                className="mr-[0.22em] inline-block"
                initial={{ scale: 2.4, opacity: 0, rotate: r * 3 }}
                animate={trigger === "mount" ? to : undefined}
                whileInView={trigger === "view" ? to : undefined}
                viewport={{ once: true, margin: "-15% 0px" }}
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 22, delay: base + i * 0.16 }}
              >
                {word}
              </motion.span>
            );
          })}
        </span>
      ))}
    </Tag>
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
          initial={{ x: li % 2 ? "60%" : "-60%", opacity: 0 }}
          animate={{ x: "0%", opacity: 1 }}
          transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 90, damping: 18, delay: 1.05 + li * 0.15 }}
        >
          {line}
        </motion.span>
      ))}
    </h1>
  );
}
