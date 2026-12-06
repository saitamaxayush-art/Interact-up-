"use client";

import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useRef } from "react";
import { StreakBadge } from "@/components/art/stickers";
import { play } from "@/lib/sound";

// Each rung of the ladder carries the badge you earn there.
const rungs = [
  { day: 3, title: "Warmed up", note: "Three days of practice. The hardest part, starting, is done.", bg: "#ff5d3a", tilt: -8 },
  { day: 7, title: "One week", note: "A full week. Your first shareable badge.", bg: "#1f5fd6", tilt: 7 },
  { day: 14, title: "Fortnight", note: "Two weeks. Compare today's scorecard with your first one.", bg: "#172100", tilt: -6 },
  { day: 21, title: "Certified habit", note: "Three weeks earns a certificate with a public verification ID.", bg: "#e3242b", tilt: 9, cert: true },
  { day: 45, title: "Steady voice", note: "Six weeks. You can host a table-topics round.", bg: "#7a3cff", tilt: -7 },
  { day: 90, title: "Stage regular", note: "Three months. Invited to mentor first-timers.", bg: "#0e8a5f", tilt: 6 },
];

function Rung({ r, i, progress, still }: { r: (typeof rungs)[number]; i: number; progress: MotionValue<number>; still: boolean }) {
  const at = (i + 0.5) / rungs.length;
  const lit = useTransform(progress, [at - 0.08, at], [0, 1]);
  const bg = useTransform(lit, (v) => `color-mix(in srgb, var(--ink) ${Math.round(v * 100)}%, transparent)`);
  const color = useTransform(lit, (v) => (v > 0.5 ? "var(--field)" : "var(--ink)"));
  const x = useTransform(lit, [0, 1], [i % 2 ? 24 : -24, 0]);
  // The badge waits as a faded grey outline, then presses in, spins to its tilt and takes its colour.
  const badgeScale = useTransform(lit, [0, 0.7, 1], [0.62, 1.12, 1]);
  const badgeRotate = useTransform(lit, [0, 1], [r.tilt - 40, r.tilt]);
  const badgeOpacity = useTransform(lit, [0, 1], [0.3, 1]);
  const badgeFilter = useTransform(lit, (v) => `grayscale(${Math.round((1 - v) * 100)}%)`);
  const badgeStyle = still ? { scale: 1, rotate: r.tilt, opacity: 1, filter: "grayscale(0%)" } : { scale: badgeScale, rotate: badgeRotate, opacity: badgeOpacity, filter: badgeFilter };
  // Climbing the ladder plays it like a xylophone: one note as each rung lights.
  useMotionValueEvent(lit, "change", (v) => {
    if (!still && v >= 0.5 && (lit.getPrevious() ?? 0) < 0.5) play("note", 0.8, false, i);
  });
  return (
    <motion.li style={{ x: still ? 0 : x }} className="relative grid grid-cols-[84px_1fr] items-center gap-4 sm:grid-cols-[120px_1fr_auto] sm:gap-6">
      <motion.div style={still ? { background: "var(--ink)", color: "var(--field)" } : { background: bg, color }} className="relative z-10 grid aspect-square place-items-center rounded-lg border-[3px] border-ink">
        <span className="text-center">
          <span className="display block text-4xl tabular-nums sm:text-6xl">{r.day}</span>
          <span className="text-xs font-bold">days</span>
        </span>
      </motion.div>
      <div className="card relative p-4 pr-14 sm:p-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className="display-soft text-2xl sm:text-3xl">{r.title}</h3>
          {r.cert && <span className="rounded-sm bg-paper-ink px-2 py-0.5 text-xs font-bold text-paper">+ certificate</span>}
        </div>
        <p className="mt-1 text-base opacity-90 sm:text-lg">{r.note}</p>
        {/* On phones the badge tucks into the corner of the card. */}
        <motion.div aria-hidden className="absolute -top-5 -right-3 w-16 drop-shadow-[0_8px_10px_rgba(0,0,0,0.25)] sm:hidden" style={badgeStyle}>
          <StreakBadge className="w-full" bg={r.bg} label={`DAY ${r.day}`} />
        </motion.div>
      </div>
      <motion.div className="hidden w-28 drop-shadow-[0_10px_12px_rgba(0,0,0,0.28)] sm:block lg:w-32" style={badgeStyle}>
        <StreakBadge className="w-full" bg={r.bg} label={`DAY ${r.day}`} title={`${r.title} badge, ${r.day} days`} />
      </motion.div>
    </motion.li>
  );
}

/** The streak ladder: each rung lights up, and its badge is earned, as you climb past it on scroll. */
export function StreakLadder() {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  const fill = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  return (
    <div className="relative">
      <div aria-hidden className="absolute top-0 bottom-0 left-[39px] w-1.5 rounded-sm bg-ink/15 sm:left-[57px]">
        <motion.div className="w-full rounded-sm bg-ink" style={{ height: reduce ? "100%" : fill }} />
      </div>
      <ol ref={ref} className="relative grid gap-8 sm:gap-10">
        {rungs.map((r, i) => (
          <Rung key={r.day} r={r} i={i} progress={scrollYProgress} still={!!reduce} />
        ))}
      </ol>
    </div>
  );
}
