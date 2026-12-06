"use client";

import { useId, useMemo, useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { play } from "@/lib/sound";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { RubberStamp } from "@/components/art/props";

// Shared posts always link to the public site, even when the page is opened locally.
const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "https://interactup-redesign-ten.vercel.app").replace(/\/$/, "");

/**
 * Writes a LinkedIn post from your certificate details. Nothing is posted for you: copy the text,
 * or open LinkedIn with the post already filled in and publish it yourself.
 */
export function LinkedInPost({ initialName = "", initialDays = 21, initialCode = "" }: { initialName?: string; initialDays?: number; initialCode?: string }) {
  const id = useId();
  const [name, setName] = useState(initialName);
  const [days, setDays] = useState(initialDays);
  const [learned, setLearned] = useState("");
  const [code, setCode] = useState(initialCode);
  const [copied, setCopied] = useState(false);
  const reduce = useReducedMotion();

  const post = useMemo(() => {
    const lines = [
      `${days} days of practising public speaking with InteractUp.`,
      "",
      learned.trim() ? `What changed: ${learned.trim()}` : "What changed: I stopped waiting to feel ready before I spoke up.",
      "",
      "Every day I took a surprise topic and spoke for 30 seconds. Some days were rough. I kept going anyway.",
    ];
    if (code.trim()) {
      const clean = code.trim().toUpperCase();
      lines.push("", `Certificate ID: ${clean}`, `Verify it: ${SITE}/verify/${encodeURIComponent(clean)}`);
    }
    lines.push("", "If stage fear is holding you back, start small. You don't have to be great to start.", "", "#PublicSpeaking #InteractUp #StudentLeadership");
    if (name.trim()) lines.push("", `- ${name.trim()}`);
    return lines.join("\n");
  }, [name, days, learned, code]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(post);
      setCopied(true);
      play("stamp");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const initials =
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join("") || "You";

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-8">
      {/* Left: a notepad page taped to the wall */}
      <div className="relative -rotate-1 rounded-md bg-paper p-6 pt-8 text-paper-ink shadow-[8px_10px_0_rgba(23,33,0,0.35)] sm:p-8 sm:pt-10">
        <span className="tape -top-3 left-1/2 -translate-x-1/2 rotate-2" />
        <p className="display text-3xl">Your details</p>
        <div className="mt-5 grid gap-5">
          <div>
            <label htmlFor={`${id}-n`} className="mb-1 block font-semibold">
              Your name <span className="font-normal opacity-80">(optional)</span>
            </label>
            <input id={`${id}-n`} className="field-input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          </div>
          <div>
            <label htmlFor={`${id}-d`} className="mb-1 flex items-baseline justify-between font-semibold">
              <span>Streak length</span>
              <span className="display text-3xl tabular-nums">{days} days</span>
            </label>
            <input id={`${id}-d`} type="range" min={3} max={120} value={days} onChange={(e) => setDays(Number(e.target.value))} className="h-8 w-full cursor-pointer accent-[#172100]" />
            <p className="mt-1 flex justify-between text-sm opacity-80" aria-hidden>
              <span>3</span>
              <span>120</span>
            </p>
          </div>
          <div>
            <label htmlFor={`${id}-l`} className="mb-1 block font-semibold">
              One thing that changed <span className="font-normal opacity-80">(optional)</span>
            </label>
            <textarea id={`${id}-l`} rows={3} className="field-input" value={learned} onChange={(e) => setLearned(e.target.value)} placeholder="For example: I spoke first in a group discussion for the first time." />
          </div>
          <div>
            <label htmlFor={`${id}-c`} className="mb-1 block font-semibold">
              Certificate ID <span className="font-normal opacity-80">(optional)</span>
            </label>
            <input id={`${id}-c`} className="field-input uppercase" value={code} onChange={(e) => setCode(e.target.value)} placeholder="IU-DEMO-0001" />
          </div>
        </div>
      </div>

      {/* Right: the draft as it will read once pasted, with a stamp when it lands on the clipboard */}
      <div className="relative lg:mt-10">
        <p className="hand mb-3 rotate-1 text-2xl">updates as you type</p>
        <div className="relative rounded-md border-[3px] border-paper-ink bg-paper text-paper-ink shadow-[10px_12px_0_rgba(23,33,0,0.45)]">
          <div className="flex items-center gap-3 border-b-2 border-paper-ink/20 p-5">
            <span aria-hidden className="display grid size-12 shrink-0 place-items-center rounded-md bg-[#172100] text-xl text-[#cdf54a]">
              {initials}
            </span>
            <span>
              <span className="block font-semibold">{name.trim() || "Your name"}</span>
              <span className="block text-sm opacity-80">Draft. You publish it yourself on LinkedIn.</span>
            </span>
          </div>
          <pre className="max-h-[28rem] overflow-auto p-5 font-sans text-base leading-7 whitespace-pre-wrap" aria-live="polite" tabIndex={0} aria-label="Post preview">
            {post}
          </pre>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-paper-ink/20 p-5">
            <p className="text-sm font-semibold tabular-nums">{post.length.toLocaleString("en-IN")} characters</p>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={copy} className="btn btn-ghost !border-paper-ink !text-paper-ink">
                {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
                {copied ? "Copied" : "Copy text"}
              </button>
              <a
                href={`https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(post)}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => void navigator.clipboard?.writeText(post).catch(() => {})}
                className="btn btn-paper !bg-[#0a66c2] !text-white !border-[#0a66c2]"
              >
                <Share2 aria-hidden className="size-4" />
                Share on LinkedIn
              </a>
            </div>
          </div>
          <AnimatePresence>
            {copied && (
              <motion.div
                key="stamp"
                aria-hidden
                className="pointer-events-none absolute top-16 right-4 w-44 sm:w-52"
                initial={reduce ? { opacity: 1, rotate: -12 } : { scale: 2.4, opacity: 0, rotate: -30 }}
                animate={{ scale: 1, opacity: 1, rotate: -12 }}
                exit={{ opacity: 0 }}
                transition={{ type: "spring", stiffness: 520, damping: 20 }}
              >
                <RubberStamp text="COPIED" color="#0b6e4b" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
