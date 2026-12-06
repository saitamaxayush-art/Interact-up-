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

export function currentStreak(attempts: SpeakAttempt[]) {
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

const timeFmt = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
const dayFmt = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
const shortFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

type Day = { key: string; label: string; rounds: SpeakAttempt[]; best: number; average: number };

/** Rounds grouped by calendar day in India time, newest day first, newest round first within a day. */
export function byDay(attempts: SpeakAttempt[]): Day[] {
  const groups = new Map<string, SpeakAttempt[]>();
  for (const a of [...attempts].sort((x, y) => y.createdAt.localeCompare(x.createdAt))) {
    const k = dayKey(a.createdAt);
    groups.set(k, [...(groups.get(k) ?? []), a]);
  }
  const today = dayKey(new Date().toISOString());
  const yesterday = dayKey(new Date(Date.now() - 864e5).toISOString());
  return [...groups].map(([key, rounds]) => ({
    key,
    label: key === today ? `Today, ${dayFmt.format(new Date(rounds[0].createdAt))}` : key === yesterday ? `Yesterday, ${dayFmt.format(new Date(rounds[0].createdAt))}` : dayFmt.format(new Date(rounds[0].createdAt)),
    rounds,
    best: Math.max(...rounds.map((r) => r.score)),
    average: Math.round(rounds.reduce((t, r) => t + r.score, 0) / rounds.length),
  }));
}

/** The last `n` calendar days, oldest first, with that day's best score or null if nothing was done. */
export function lastDays(days: Day[], n: number) {
  const found = new Map(days.map((d) => [d.key, d.best]));
  return Array.from({ length: n }, (_, i) => {
    const at = new Date(Date.now() - (n - 1 - i) * 864e5);
    const key = dayKey(at.toISOString());
    return { key, best: found.get(key) ?? null, short: i === n - 1 ? "Today" : shortFmt.format(at) };
  });
}

function roundNote(a: SpeakAttempt) {
  const m = a.metrics;
  if (m.mode !== "voice") return "Older self-rated round";
  const talk = Math.round((m.speakingRatio ?? 0) * (m.durationS ?? 30));
  return `Talked about ${talk} of ${Math.round(m.durationS ?? 30)} seconds${m.fillers != null ? `, ${m.fillers} filler ${m.fillers === 1 ? "word" : "words"}` : ""}`;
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

/** Speak Booth attempts saved on this device. Empty on the server and before the first round. */
export function useLocalAttempts() {
  return useSyncExternalStore(subscribe, snapshot, () => empty);
}

/**
 * Practice dashboard. Guests see attempts saved on this device; members pass their saved
 * attempts and server-computed streak in.
 */
export function Dashboard({ saved, savedStreak }: { saved?: SpeakAttempt[]; savedStreak?: number } = {}) {
  const local = useLocalAttempts();
  const attempts = saved ?? local;
  const streak = savedStreak ?? currentStreak(attempts);
  const best = attempts.reduce((m, a) => Math.max(m, a.score), 0);
  const days = byDay(attempts);
  const last14 = lastDays(days, 14);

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
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="display-soft text-2xl">Last 14 days</p>
          <p className="text-sm opacity-75">Best score each day. Empty days are gaps.</p>
        </div>
        <div className="mt-6 flex h-48 items-end gap-1.5 border-b-2 border-paper-ink sm:gap-2" role="img" aria-label={`Best score per day, last 14 days: ${last14.map((d) => (d.best === null ? "none" : d.best)).join(", ")}`}>
          {last14.map((d, i) => (
            <div key={d.key} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              {d.best !== null && <span className="text-xs font-bold tabular-nums">{d.best}</span>}
              {d.best !== null ? (
                <motion.div
                  className="w-full max-w-10 rounded-t-sm bg-paper-ink"
                  initial={{ height: 0 }}
                  animate={{ height: `${Math.max(4, d.best) * 1.4}px` }}
                  transition={{ delay: i * 0.04, type: "spring", stiffness: 120, damping: 16 }}
                />
              ) : (
                <div className="h-1 w-full max-w-10 rounded-sm bg-paper-ink/20" />
              )}
            </div>
          ))}
        </div>
        <div className="mt-2 flex gap-1.5 sm:gap-2">
          {last14.map((d) => (
            <span key={d.key} className="flex-1 text-center text-[10px] leading-tight opacity-70 sm:text-xs">
              {d.short}
            </span>
          ))}
        </div>
      </div>

      <div className="card p-6">
        <p className="display-soft text-2xl">History, day by day</p>
        <ol className="mt-5 grid gap-5">
          {days.slice(0, 30).map((d) => (
            <li key={d.key} className="rounded-md border-2 border-paper-ink">
              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b-2 border-paper-ink bg-paper-ink/[0.06] px-4 py-3">
                <p className="display-soft text-xl">{d.label}</p>
                <p className="flex flex-wrap gap-x-5 text-sm">
                  <span>
                    <strong className="tabular-nums">{d.rounds.length}</strong> {d.rounds.length === 1 ? "round" : "rounds"}
                  </span>
                  <span>
                    best <strong className="tabular-nums">{d.best}</strong>
                  </span>
                  <span>
                    average <strong className="tabular-nums">{d.average}</strong>
                  </span>
                </p>
              </div>
              <ul className="px-4">
                {d.rounds.map((a) => (
                  <li key={a.id} className="grid grid-cols-[auto_1fr_auto] items-center gap-4 border-b-2 border-dotted border-current/30 py-3 last:border-b-0">
                    <span className="w-16 text-sm tabular-nums opacity-75">{timeFmt.format(new Date(a.createdAt))}</span>
                    <span className="min-w-0">
                      <span className="block font-semibold">{a.promptText}</span>
                      <span className="text-sm opacity-75">{roundNote(a)}</span>
                    </span>
                    <span className="display text-3xl tabular-nums">{a.score}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        {days.length > 30 && <p className="mt-4 text-sm opacity-75">Showing your latest 30 practice days.</p>}
      </div>
    </div>
  );
}
