"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useRef } from "react";
import { ZigzagEdge } from "@/components/art/props";

type Offer = { t: string; d: string; fit: string };

function Slot({ o, i }: { o: Offer; i: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 95%", "start 45%"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-100%", "0%"]);
  const rotate = useTransform(scrollYProgress, [0, 1], [i % 2 ? -4 : 4, i % 2 ? 1 : -1]);
  // The machine's light glows while the slip is still printing, then goes out.
  const led = useTransform(scrollYProgress, [0, 0.9, 1], [1, 1, 0.25]);
  return (
    <li ref={ref} className="group relative">
      {/* the slot the slip prints out of */}
      <div aria-hidden className="relative z-10 flex h-7 items-center justify-between rounded-md bg-ink px-3 shadow-[inset_0_-5px_0_rgba(0,0,0,0.5)]">
        <span className="h-1.5 w-2/3 rounded-sm bg-black/60" />
        <motion.svg viewBox="0 0 10 10" className="size-2.5" style={{ opacity: reduce ? 1 : led }}>
          <circle cx="5" cy="5" r="5" fill="#ffe14d" />
        </motion.svg>
      </div>
      <div className="-mt-3 overflow-hidden px-3 pt-3 pb-8">
        <motion.article
          style={{ y: reduce ? "0%" : y, rotate: reduce ? 0 : rotate }}
          className="origin-top drop-shadow-[6px_8px_0_rgba(36,6,0,0.3)] transition-transform duration-300 group-hover:translate-y-2"
        >
          <div className="bg-paper p-6 text-paper-ink">
            <p className="flex justify-between border-b-2 border-dashed border-current/40 pb-2 text-sm font-semibold tabular-nums">
              <span>Option {String(i + 1).padStart(2, "0")}</span>
              <span aria-hidden>Partners desk</span>
            </p>
            <h3 className="display mt-4 text-4xl">{o.t}</h3>
            <p className="mt-3 text-lg">{o.d}</p>
            <p className="mt-5 border-t-2 border-dashed border-current/40 pt-3 text-sm font-semibold">Good fit for: {o.fit}</p>
          </div>
          <ZigzagEdge color="var(--paper)" teeth={20} />
        </motion.article>
      </div>
    </li>
  );
}

/** Partnership options print out of slots as you scroll, like slips from a ticket machine with a torn edge. */
export function SlotCards({ offers }: { offers: Offer[] }) {
  return (
    <ul className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
      {offers.map((o, i) => (
        <Slot key={o.t} o={o} i={i} />
      ))}
    </ul>
  );
}
