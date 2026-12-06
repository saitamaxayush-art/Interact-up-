"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useEffect, useRef } from "react";
import { Award, Loader2 } from "lucide-react";
import type { SaveResult } from "@/lib/actions";
import { BadgeMark } from "@/components/badges/badge-mark";
import { play } from "@/lib/sound";

type Reward = (SaveResult & { ok: true })["data"] | "pending" | null;

/**
 * Under the score: what this round did for a member (the streak, a new certificate, new badges),
 * or, for a guest, what signing in would have earned.
 */
export function RoundReward({ reward }: { reward: Reward }) {
  const reduce = useReducedMotion();
  const cheered = useRef(false);
  const big = reward && reward !== "pending" && (reward.certificateCode || reward.newBadges.length > 0);

  useEffect(() => {
    if (!big || cheered.current) return;
    cheered.current = true;
    play("reveal");
    const t = window.setTimeout(() => play("chime"), 450);
    return () => window.clearTimeout(t);
  }, [big]);

  if (reward === "pending") {
    return (
      <p className="mt-5 flex items-center gap-2 text-sm opacity-80" role="status">
        <Loader2 aria-hidden className="size-4 animate-spin" /> Saving your round
      </p>
    );
  }

  if (!reward || !reward.saved) {
    return (
      <div className="mt-5 rounded-lg border-2 border-dashed border-accent/70 p-4">
        <p className="font-semibold">Want badges and certificates for this?</p>
        <p className="mt-1 text-sm opacity-85">
          Rounds count toward badges, the leaderboard and a 21-day certificate when you&apos;re signed in.
        </p>
        <div className="mt-3 flex flex-wrap gap-3 text-sm font-semibold">
          <Link href="/signup" className="underline underline-offset-4">
            Create a free account
          </Link>
          <Link href="/login?next=/speak" className="underline underline-offset-4">
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  const enter = (i: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 18, scale: 0.9 }, animate: { opacity: 1, y: 0, scale: 1 }, transition: { delay: 0.25 + i * 0.12, type: "spring" as const, stiffness: 260, damping: 18 } };

  return (
    <div className="mt-5 grid gap-3" aria-live="polite">
      {reward.certificateCode && (
        <motion.div {...enter(0)} className="relative overflow-hidden rounded-lg border-2 border-accent bg-accent p-4 text-[#14060a]">
          <p className="flex items-center gap-2 font-semibold">
            <Award aria-hidden className="size-5" /> You earned your certificate
          </p>
          <p className="display mt-1 text-3xl">{reward.streakDays}-day speaking streak</p>
          <p className="mt-1 text-sm">
            Certificate ID <strong className="tracking-wide">{reward.certificateCode}</strong>. Anyone can check it.
          </p>
          <div className="mt-3 flex flex-wrap gap-4 text-sm font-bold">
            <Link href="/verify" className="underline underline-offset-4">
              See your certificates
            </Link>
            <Link href={`/verify/${reward.certificateCode}`} className="underline underline-offset-4">
              Open its public page
            </Link>
          </div>
        </motion.div>
      )}

      {reward.newBadges.length > 0 && (
        <motion.div {...enter(1)} className="rounded-lg border-2 border-accent p-4">
          <p className="font-semibold text-accent">{reward.newBadges.length === 1 ? "New badge unlocked" : `${reward.newBadges.length} new badges unlocked`}</p>
          <ul className="mt-3 flex flex-wrap gap-4">
            {reward.newBadges.map((b, i) => (
              <motion.li
                key={b.slug}
                className="flex items-center gap-3"
                initial={reduce ? false : { scale: 0, rotate: -120 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.45 + i * 0.12, type: "spring", stiffness: 300, damping: 14 }}
              >
                <BadgeMark badge={b} className="w-16 drop-shadow-[0_6px_8px_rgba(0,0,0,0.4)]" />
                <span>
                  <span className="display-soft block text-xl">{b.name}</span>
                  <span className="text-xs opacity-80">{b.description}</span>
                </span>
              </motion.li>
            ))}
          </ul>
          <Link href="/me" className="mt-3 inline-block text-sm font-bold underline underline-offset-4">
            See all your badges
          </Link>
        </motion.div>
      )}

      {!reward.certificateCode && reward.newBadges.length === 0 && reward.streakDays !== null && (
        <p className="text-sm font-semibold">
          Day {reward.streakDays} of your streak, saved to your profile.
        </p>
      )}
    </div>
  );
}
