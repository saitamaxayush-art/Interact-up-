"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { byDay, currentStreak, lastDays, useLocalAttempts } from "@/components/me/dashboard";
import { StreakBadge } from "@/components/art/stickers";

const rungs = [3, 7, 14, 21, 45, 90];

/**
 * Appears at the top of the Streaks page once this device has a Speak Booth round on it. Before
 * that it renders nothing, so the rest of the page is always the same for everyone.
 */
export function YourPractice() {
  const attempts = useLocalAttempts();
  const reduce = useReducedMotion();
  if (attempts.length === 0) return null;

  const streak = currentStreak(attempts);
  const best = attempts.reduce((m, a) => Math.max(m, a.score), 0);
  const next = rungs.find((d) => d > streak) ?? 90;
  const prev = [...rungs].reverse().find((d) => d <= streak) ?? 0;
  const toGo = Math.max(0, next - streak);
  const progress = next === prev ? 1 : (streak - prev) / (next - prev);
  const week = lastDays(byDay(attempts), 7);

  return (
    <motion.section
      id="your-practice"
      aria-labelledby="your-practice-title"
      className="scroll-mt-28 px-4 pt-32 sm:px-8 sm:pt-40"
      initial={reduce ? false : { opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="card mx-auto grid max-w-7xl gap-8 p-6 sm:p-8 lg:grid-cols-[auto_1fr_1fr] lg:items-center">
        <div className="flex items-center gap-5">
          <StreakBadge className="w-24 shrink-0 sm:w-28" label={`DAY ${streak}`} />
          <div>
            <p className="text-sm font-semibold">Your practice on this device</p>
            <h2 id="your-practice-title" className="display text-6xl tabular-nums sm:text-7xl">
              {streak} {streak === 1 ? "day" : "days"}
            </h2>
            <p className="text-sm opacity-80">
              {attempts.length} {attempts.length === 1 ? "round" : "rounds"} done, best score {best}
            </p>
          </div>
        </div>

        <div>
          <p className="display-soft text-2xl">{toGo === 0 ? "Top of the ladder" : `${toGo} ${toGo === 1 ? "day" : "days"} to the ${next}-day rung`}</p>
          <div className="mt-3 h-4 overflow-hidden rounded-full border-2 border-paper-ink">
            <motion.div
              className="h-full origin-left bg-paper-ink"
              initial={reduce ? false : { scaleX: 0 }}
              animate={{ scaleX: Math.max(0.04, progress) }}
              transition={{ delay: 0.3, type: "spring", stiffness: 90, damping: 18 }}
            />
          </div>
          <p className="mt-2 text-sm opacity-80">
            {streak >= 21 ? "You have reached certificate length." : `${Math.max(0, 21 - streak)} more ${21 - streak === 1 ? "day" : "days"} in a row earns a certificate.`}
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold">Last 7 days, best score each day</p>
          <div className="mt-2 flex h-20 items-end gap-1.5 border-b-2 border-paper-ink" role="img" aria-label={`Best score per day, last 7 days: ${week.map((d) => (d.best === null ? "none" : d.best)).join(", ")}`}>
            {week.map((d, i) =>
              d.best === null ? (
                <span key={d.key} className="h-1 flex-1 rounded-sm bg-paper-ink/20" />
              ) : (
                <motion.span
                  key={d.key}
                  className="flex-1 rounded-t-sm bg-paper-ink"
                  initial={reduce ? false : { height: 0 }}
                  animate={{ height: `${Math.max(6, d.best)}%` }}
                  transition={{ delay: 0.3 + i * 0.05, type: "spring", stiffness: 120, damping: 16 }}
                />
              ),
            )}
          </div>
          <div className="mt-1 flex gap-1.5">
            {week.map((d) => (
              <span key={d.key} className="flex-1 text-center text-[10px] opacity-70">
                {d.short}
              </span>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/speak" className="btn btn-paper !py-2 text-base">
              Do today&apos;s round
            </Link>
            <Link href="/me" className="btn btn-ghost !border-paper-ink !py-2 text-base !text-paper-ink">
              Your profile
            </Link>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
