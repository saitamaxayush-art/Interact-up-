"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { motion } from "motion/react";
import type { SpeakAttempt } from "@/lib/types";
import { loadAttempts } from "@/lib/speak-score";
import { StreakBadge } from "@/components/art/stickers";

function dayKey(iso: string) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date(iso));
}

function currentStreak(attempts: SpeakAttempt[]) {
  // Empty on the server prerender, so the clock is only read in the browser.
  if (attempts.length === 0) return 0;
  const days = new Set(attempts.map((a) => dayKey(a.createdAt)));
  let streak = 0;
  const d = new Date();
  // Allow today to be missing (the streak is still alive until midnight).
  if (!days.has(dayKey(d.toISOString()))) d.setDate(d.getDate() - 1);
  while (days.has(dayKey(d.toISOString()))) {
    streak += 1;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

let cache: { raw: string | null; value: SpeakAttempt[] } = { raw: null, value: [] };
function snapshot() {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem("iu-attempts");
  } catch {
    raw = null;
  }
  if (raw !== cache.raw) cache = { raw, value: loadAttempts() };
  return cache.value;
}
const empty: SpeakAttempt[] = [];
function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
}

/**
 * Practice dashboard. Guests see attempts saved on this device; members pass their saved
 * attempts and server-computed streak in.
 */
export function Dashboard({ saved, savedStreak }: { saved?: SpeakAttempt[]; savedStreak?: number } = {}) {
  const local = useSyncExternalStore(subscribe, snapshot, () => empty);
  const attempts = saved ?? local;
  const streak = savedStreak ?? currentStreak(attempts);
  const best = attempts.reduce((m, a) => Math.max(m, a.score), 0);
  const recent = [...attempts].slice(0, 12).reverse();

  if (attempts.length === 0) {
    return (
      <div className="card p-8 text-center">
        <p className="display-soft text-3xl">No attempts yet</p>
        <p className="mt-2 text-lg">Your Speak Booth scorecards will show up here after your first round.</p>
        <Link href="/speak" className="btn btn-paper mt-6">
          Do your first round
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <div className="grid gap-6 sm:grid-cols-3">
        <div className="card flex items-center gap-4 p-6">
          <StreakBadge className="w-20 shrink-0" label={`DAY ${streak}`} />
          <div>
            <p className="text-sm font-semibold">Current streak</p>
            <p className="display text-6xl tabular-nums">{streak}</p>
          </div>
        </div>
        <div className="card p-6">
          <p className="text-sm font-semibold">Rounds done</p>
          <p className="display text-6xl tabular-nums">{attempts.length}</p>
        </div>
        <div className="card p-6">
          <p className="text-sm font-semibold">Best score</p>
          <p className="display text-6xl tabular-nums">{best}</p>
        </div>
      </div>

      <div className="card p-6">
        <p className="display-soft text-2xl">Last {recent.length} scores</p>
        <div className="mt-6 flex h-48 items-end gap-2" role="img" aria-label={`Scores, oldest to newest: ${recent.map((a) => a.score).join(", ")}`}>
          {recent.map((a, i) => (
            <div key={a.id} className="flex flex-1 flex-col items-center gap-1">
              <span className="text-xs font-bold tabular-nums">{a.score}</span>
              <motion.div
                className="w-full rounded-t-sm bg-paper-ink"
                initial={{ height: 0 }}
                animate={{ height: `${Math.max(4, a.score) * 1.5}px` }}
                transition={{ delay: i * 0.05, type: "spring", stiffness: 120, damping: 16 }}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="card p-6">
        <p className="display-soft text-2xl">History</p>
        <ul className="mt-4">
          {attempts.slice(0, 20).map((a) => (
            <li key={a.id} className="grid grid-cols-[1fr_auto] gap-4 border-b-2 border-dotted border-current/30 py-3">
              <span>
                <span className="block font-semibold">{a.promptText}</span>
                <span className="text-sm opacity-75">
                  {new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(a.createdAt))},{" "}
                  {a.metrics.mode === "voice" ? "voice round" : "timer round"}
                </span>
              </span>
              <span className="display text-4xl tabular-nums">{a.score}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
