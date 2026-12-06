"use client";

import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { play } from "@/lib/sound";

const slides = [
  { n: "Problem", t: "Who hurts, and how much?", d: "One sentence about a real person with a real problem. If you can't name them, you're not ready to pitch.", c: "#ffc531" },
  { n: "Proof", t: "How do you know?", d: "Five conversations beat fifty assumptions. Bring what people actually said.", c: "#ff6a3d" },
  { n: "Fix", t: "What do you do about it?", d: "Show the smallest version that works. A form, a WhatsApp group, a spreadsheet. Fancy comes later.", c: "#8fe3b0" },
  { n: "Why you", t: "Why are you the one?", d: "Your unfair advantage: access, skill, or a story nobody else can tell.", c: "#8ccbff" },
  { n: "Ask", t: "What do you need?", d: "Testers, a co-founder, feedback, an intro. Be specific so people can say yes.", c: "#fff1d9" },
];

/**
 * A deck of pitch slides. Throw the top card aside to see the next.
 * Teaches the five-slide structure InteractUp reviewers look for.
 */
export function PitchDeck() {
  const [order, setOrder] = useState(slides.map((_, i) => i));
  const reduce = useReducedMotion();
  const next = () => {
    play("flick");
    setOrder((o) => [...o.slice(1), o[0]]);
  };
  const top = order[0];

  return (
    <div>
      <div className="relative mx-auto h-[400px] w-full max-w-[520px] sm:h-[440px]">
        {order
          .slice(0, 4)
          .reverse()
          .map((si) => {
            const depth = order.indexOf(si);
            const s = slides[si];
            const isTop = depth === 0;
            return (
              <motion.article
                key={si}
                className="absolute inset-0 flex cursor-grab touch-none flex-col rounded-xl border-[3px] border-[#0a1240] p-7 text-[#0a1240] shadow-[8px_10px_0_rgba(0,0,0,0.3)] active:cursor-grabbing"
                style={{ background: s.c, zIndex: 10 - depth }}
                animate={{ y: depth * 14, scale: 1 - depth * 0.04, rotate: depth === 0 ? 0 : depth % 2 ? 3 : -3 }}
                transition={{ type: "spring", stiffness: 260, damping: 24 }}
                drag={isTop && !reduce ? "x" : false}
                dragSnapToOrigin
                onDragEnd={(_, info) => {
                  if (Math.abs(info.offset.x) > 110 || Math.abs(info.velocity.x) > 600) next();
                }}
                aria-hidden={!isTop}
              >
                <span className="text-sm font-bold">
                  Slide {si + 1} of {slides.length}
                </span>
                <span className="display mt-2 text-7xl sm:text-8xl">{s.n}</span>
                <h3 className="display-soft mt-4 text-3xl">{s.t}</h3>
                <p className="mt-3 text-lg">{s.d}</p>
              </motion.article>
            );
          })}
      </div>
      <div className="mt-6 flex items-center justify-center gap-4">
        <button type="button" data-sound="flick" className="btn" onClick={next}>
          Next slide <ArrowRight aria-hidden className="size-4" />
        </button>
        <span className="text-sm font-semibold" aria-live="polite">
          {slides[top].n}: {top + 1} of {slides.length}
        </span>
      </div>
      <p className="mt-3 text-center text-sm opacity-85">Or drag the top card sideways.</p>
    </div>
  );
}
