"use client";

import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import Link from "next/link";
import { play } from "@/lib/sound";
import { useMemo, useState } from "react";
import { ArrowLeft, RotateCcw } from "lucide-react";
import type { Circle } from "@/lib/types";
import { saveQuizResult, warmUp, type SaveResult } from "@/lib/actions";
import { RoundReward } from "@/components/speak/round-reward";

type Option = { label: string; boost: Record<string, number> };
type Question = { q: string; options: Option[] };

const questions: Question[] = [
  {
    q: "What do you want to get better at first?",
    options: [
      { label: "Speaking without freezing", boost: { "fluency-coaching": 2, "impromptu-debates": 2 } },
      { label: "Making real friends", boost: { "connect-circle": 3 } },
      { label: "Hard skills for my career", boost: { "mind-nutrients": 2, "casing-challenge": 1 } },
      { label: "Building something of my own", boost: { "blueprint-syndicate": 3 } },
      { label: "Performing and storytelling", boost: { "weirdo-theatre": 3 } },
    ],
  },
  {
    q: "How do you like to practise?",
    options: [
      { label: "Same small group every week", boost: { "fluency-coaching": 2, "connect-circle": 1, "mind-nutrients": 1 } },
      { label: "A quick challenge when I have time", boost: { "impromptu-debates": 2 } },
      { label: "A team working on a real problem", boost: { "casing-challenge": 2, "blueprint-syndicate": 1 } },
      { label: "In person, meeting people", boost: { "professionals-mba": 1, "professionals-open": 1, "weirdo-theatre": 1, "connect-circle": 1 } },
    ],
  },
  {
    q: "Where are you right now?",
    options: [
      { label: "In college", boost: { "impromptu-debates": 1, "casing-challenge": 1, "connect-circle": 1 } },
      { label: "On an MBA or CA track", boost: { "professionals-mba": 3, "mind-nutrients": 1 } },
      { label: "Working, outside MBA or CA", boost: { "professionals-open": 3 } },
      { label: "Between things, figuring it out", boost: { "connect-circle": 1, "blueprint-syndicate": 1, "impromptu-debates": 1 } },
    ],
  },
  {
    q: "Standing up to speak makes you feel...",
    options: [
      { label: "Terrified, honestly", boost: { "fluency-coaching": 3, "connect-circle": 1 } },
      { label: "Nervous but curious", boost: { "impromptu-debates": 2, "casing-challenge": 1 } },
      { label: "Fine. I want to get sharper", boost: { "impromptu-debates": 1, "mind-nutrients": 1, "casing-challenge": 1 } },
      { label: "Like home", boost: { "weirdo-theatre": 2, "impromptu-debates": 1 } },
    ],
  },
  {
    q: "What would make this worth your time?",
    options: [
      { label: "A habit and a certificate", boost: { "fluency-coaching": 1, "impromptu-debates": 1 } },
      { label: "People I can call friends", boost: { "connect-circle": 3 } },
      { label: "Better interviews and referrals", boost: { "professionals-mba": 1, "professionals-open": 1, "mind-nutrients": 1 } },
      { label: "A co-founder or a real project", boost: { "blueprint-syndicate": 3 } },
    ],
  },
];

const cardColors = ["#fffdf6", "#ffc531", "#ff5d3a", "#8fe3b0", "#8ccbff"];

/** A deck of question cards. Each answer throws the top card off the stack. */
export function CircleQuiz({ circles }: { circles: Circle[] }) {
  const [answers, setAnswers] = useState<number[]>([]);
  const [dir, setDir] = useState(1);
  // A member's quiz also counts as a day of practice and can earn badges.
  const [reward, setReward] = useState<(SaveResult & { ok: true })["data"] | null>(null);
  const reduce = useReducedMotion();
  const step = answers.length;
  const done = step >= questions.length;

  const ranked = useMemo(() => {
    if (!done) return [];
    const score: Record<string, number> = {};
    answers.forEach((a, qi) => {
      for (const [slug, v] of Object.entries(questions[qi].options[a].boost)) score[slug] = (score[slug] ?? 0) + v;
    });
    return [...circles].map((c) => ({ c, s: score[c.slug] ?? 0 })).sort((a, b) => b.s - a.s);
  }, [answers, circles, done]);

  const choose = (i: number) => {
    setDir(i % 2 ? 1 : -1);
    if (answers.length === 0) void warmUp().catch(() => {});
    const next = [...answers, i];
    setAnswers(next);
    if (next.length === questions.length) {
      window.setTimeout(() => play("chime"), 350);
      try {
        localStorage.setItem("iu-quiz", JSON.stringify({ answers: next, at: new Date().toISOString() }));
      } catch {
        /* ignore */
      }
      try { const s: Record<string, number> = {}; next.forEach((a, qi) => Object.entries(questions[qi].options[a].boost).forEach(([k, v]) => (s[k] = (s[k] ?? 0) + v))); saveQuizResult({ answers: next, matchedSlugs: Object.keys(s).sort((x, y) => s[y] - s[x]).slice(0, 3) }).then((r) => setReward(r.ok ? r.data : null)).catch(() => {}); } catch {}
    }
  };

  if (done) {
    const [top, ...rest] = ranked;
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center" aria-live="polite">
        <div className="relative mx-auto aspect-square w-full max-w-[460px]">
          {/* orbit of runner-up circles around the match */}
          <div className="absolute inset-0 spin-slow" aria-hidden>
            {rest.slice(0, 5).map((r, i) => {
              const a = (i / 5) * Math.PI * 2;
              return (
                <span
                  key={r.c.id}
                  className="absolute grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[3px] border-ink bg-paper p-2 text-center text-[11px] leading-tight font-bold text-paper-ink sm:size-24"
                  style={{ left: `${50 + Math.cos(a) * 42}%`, top: `${50 + Math.sin(a) * 42}%` }}
                >
                  {r.c.name}
                </span>
              );
            })}
          </div>
          <motion.div
            initial={reduce ? false : { scale: 0, rotate: -40 }}
            animate={{ scale: 1, rotate: -4 }}
            transition={{ type: "spring", stiffness: 180, damping: 12, delay: 0.2 }}
            className="absolute inset-[24%] grid place-items-center rounded-full border-4 border-ink bg-deep p-4 text-center text-on-deep shadow-[8px_10px_0_rgba(0,0,0,0.25)]"
          >
            <span>
              <span className="block text-sm font-semibold">Your match</span>
              <span className="display mt-1 block text-3xl sm:text-4xl">{top.c.name}</span>
            </span>
          </motion.div>
        </div>
        <div>
          <h2 className="display text-6xl sm:text-7xl">Try {top.c.name}.</h2>
          <p className="mt-4 text-xl">{top.c.summary}</p>
          <p className="mt-2 font-semibold">{top.c.format}</p>
          {reward?.saved && (reward.certificateCode || reward.newBadges.length > 0) && <RoundReward reward={reward} />}
          <p className="mt-8 text-sm font-semibold">Also worth a look</p>
          <ul className="mt-2 space-y-2">
            {rest.slice(0, 2).map((r) => (
              <li key={r.c.id} className="border-b-2 border-dotted border-ink/50 pb-2">
                <span className="display-soft text-2xl">{r.c.name}</span>
                <span className="block opacity-85">{r.c.summary}</span>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/events" className="btn">
              See upcoming sessions
            </Link>
            <button type="button" className="btn btn-ghost" onClick={() => setAnswers([])}>
              <RotateCcw aria-hidden className="size-4" /> Retake the quiz
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  const q = questions[step];
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center justify-between font-semibold">
        <span>
          Question {step + 1} of {questions.length}
        </span>
        {step > 0 && (
          <button type="button" className="inline-flex items-center gap-1 underline underline-offset-4" onClick={() => setAnswers((a) => a.slice(0, -1))}>
            <ArrowLeft aria-hidden className="size-4" /> Back
          </button>
        )}
      </div>
      <div className="relative">
        {/* the rest of the deck, peeking out */}
        {questions.slice(step + 1, step + 3).map((_, i) => (
          <div
            key={i}
            aria-hidden
            className="absolute inset-0 rounded-xl border-[3px] border-ink"
            style={{ background: cardColors[(step + 1 + i) % cardColors.length], transform: `translateY(${(i + 1) * 12}px) rotate(${(i + 1) * (i % 2 ? -2 : 2)}deg) scale(${1 - (i + 1) * 0.03})`, zIndex: -1 - i }}
          />
        ))}
        <AnimatePresence mode="popLayout" custom={dir} initial={false}>
          <motion.fieldset
            key={step}
            custom={dir}
            initial={reduce ? { opacity: 0 } : { y: 30, scale: 0.96, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1, rotate: 0 }}
            exit={reduce ? { opacity: 0 } : { x: dir * 600, rotate: dir * 25, opacity: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 24 }}
            className="relative rounded-xl border-[3px] border-ink p-6 text-[#032c2a] shadow-[8px_10px_0_rgba(0,0,0,0.2)] sm:p-8"
            style={{ background: cardColors[step % cardColors.length] }}
          >
            <legend className="sr-only">{q.q}</legend>
            <p aria-hidden className="display text-[11vw] sm:text-6xl">
              {q.q}
            </p>
            <div className="mt-6 grid gap-2">
              {q.options.map((o, i) => (
                <button
                  key={o.label}
                  type="button"
                  data-sound="flick"
                  onClick={() => choose(i)}
                  className="rounded-md border-2 border-[#032c2a] bg-[#fffdf6] px-4 py-3 text-left text-lg font-semibold transition-transform hover:-translate-y-0.5 hover:bg-[#032c2a] hover:text-[#fffdf6]"
                >
                  {o.label}
                </button>
              ))}
            </div>
          </motion.fieldset>
        </AnimatePresence>
      </div>
      <div className="mt-8 flex gap-1.5" aria-hidden>
        {questions.map((_, i) => (
          <span key={i} className={`h-2 flex-1 rounded-sm ${i < step ? "bg-ink" : "bg-ink/20"}`} />
        ))}
      </div>
    </div>
  );
}
