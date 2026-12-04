"use client";

import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { play } from "@/lib/sound";

const rungs = [
  { day: 3, title: "Warmed up", note: "Three days of practice. The hardest part, starting, is done." },
  { day: 7, title: "One week", note: "A full week. Your first shareable badge." },
  { day: 14, title: "Fortnight", note: "Two weeks. Compare today's scorecard with your first one." },
  { day: 21, title: "Certified habit", note: "Three weeks earns a certificate with a public verification ID." },
  { day: 45, title: "Steady voice", note: "Six weeks. You can host a table-topics round." },
  { day: 90, title: "Stage regular", note: "Three months. Invited to mentor first-timers." },
];

function Rung({ r, i, progress, still }: { r: (typeof rungs)[number]; i: number; progress: MotionValue<number>; still: boolean }) {
  const at = (i + 0.5) / rungs.length;
  const lit = useTransform(progress, [at - 0.08, at], [0, 1]);
  const bg = useTransform(lit, (v) => `color-mix(in srgb, var(--ink) ${Math.round(v * 100)}%, transparent)`);
  const color = useTransform(lit, (v) => (v > 0.5 ? "var(--field)" : "var(--ink)"));
  const x = useTransform(lit, [0, 1], [i % 2 ? 24 : -24, 0]);
  // Climbing the ladder plays it like a xylophone: one note as each rung lights.
  useMotionValueEvent(lit, "change", (v) => {
    if (!still && v >= 0.5 && (lit.getPrevious() ?? 0) < 0.5) play("note", 0.8, false, i);
  });
  return (
    <motion.li style={still ? undefined : { x }} className="relative grid grid-cols-[96px_1fr] items-center gap-5 sm:grid-cols-[140px_1fr]">
      <motion.div style={still ? { background: "var(--ink)", color: "var(--field)" } : { background: bg, color }} className="grid aspect-square place-items-center rounded-lg border-[3px] border-ink">
        <span className="text-center">
          <span className="display block text-5xl tabular-nums sm:text-6xl">{r.day}</span>
          <span className="text-xs font-bold">days</span>
        </span>
      </motion.div>
      <div>
        <h3 className="display-soft text-3xl">{r.title}</h3>
        <p className="mt-1 text-lg opacity-90">{r.note}</p>
      </div>
    </motion.li>
  );
}

/** The streak ladder: each rung lights up as you climb past it on scroll. */
export function StreakLadder() {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  const fill = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  return (
    <div className="relative">
      <div aria-hidden className="absolute top-0 bottom-0 left-[47px] w-1.5 rounded-sm bg-ink/15 sm:left-[69px]">
        <motion.div className="w-full rounded-sm bg-ink" style={{ height: reduce ? "100%" : fill }} />
      </div>
      <ol ref={ref} className="relative grid gap-10">
        {rungs.map((r, i) => (
          <Rung key={r.day} r={r} i={i} progress={scrollYProgress} still={!!reduce} />
        ))}
      </ol>
    </div>
  );
}
