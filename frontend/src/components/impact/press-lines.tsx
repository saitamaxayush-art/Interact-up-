"use client";

import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** Lines print onto the page left to right, like a press roller passing over newsprint. */
export function PressLines({ lines, className, as = "h1" }: { lines: string[]; className?: string; as?: "h1" | "h2" }) {
  const reduce = useReducedMotion();
  const Tag = as;
  return (
    <Tag className={className}>
      <span className="sr-only">{lines.join(" ")}</span>
      {lines.map((l, i) => (
        <motion.span
          key={i}
          aria-hidden
          className="block"
          initial={{ clipPath: "inset(0 100% 0 0)" }}
          whileInView={{ clipPath: "inset(0 0% 0 0)" }}
          viewport={{ once: true }}
          transition={reduce ? { duration: 0 } : { duration: 0.9, ease: [0.65, 0, 0.35, 1], delay: (as === "h1" ? 1 : 0) + i * 0.18 }}
        >
          {l}
        </motion.span>
      ))}
    </Tag>
  );
}
