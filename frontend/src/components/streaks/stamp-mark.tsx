"use client";

import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Check, X } from "lucide-react";
import { play } from "@/lib/sound";

/** A rubber stamp that thumps down onto the page. */
export function StampMark({ ok }: { ok: boolean }) {
  const reduce = useReducedMotion();
  const color = ok ? "#0b6e4b" : "#b3001b";
  return (
    <motion.div
      aria-hidden
      initial={{ scale: 3, rotate: -30, opacity: 0 }}
      animate={{ scale: 1, rotate: -10, opacity: 1 }}
      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 18, delay: 1 }}
      onAnimationStart={() => {
        window.setTimeout(() => play(ok ? "stamp" : "drop"), 1050);
        if (ok) window.setTimeout(() => play("chime"), 1300);
      }}
      className="grid size-28 place-items-center rounded-full border-[6px] sm:size-32"
      style={{ borderColor: color, color }}
    >
      {ok ? <Check className="size-16" strokeWidth={3.5} /> : <X className="size-16" strokeWidth={3.5} />}
    </motion.div>
  );
}
