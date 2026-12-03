"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

type Offer = { t: string; d: string; fit: string };

function Slot({ o, i }: { o: Offer; i: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 95%", "start 45%"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-100%", "0%"]);
  const rotate = useTransform(scrollYProgress, [0, 1], [i % 2 ? -4 : 4, i % 2 ? 1 : -1]);
  return (
    <li ref={ref} className="relative">
      {/* the slot the card prints out of */}
      <div aria-hidden className="relative z-10 h-4 rounded-sm bg-ink shadow-[inset_0_-4px_0_rgba(0,0,0,0.5)]" />
      <div className="-mt-2 overflow-hidden px-3 pt-2 pb-6">
        <motion.article style={reduce ? undefined : { y, rotate }} className="card origin-top p-6 shadow-[6px_8px_0_rgba(0,0,0,0.25)]">
          <h3 className="display-soft text-3xl">{o.t}</h3>
          <p className="mt-3 text-lg">{o.d}</p>
          <p className="mt-5 border-t-2 border-dashed border-current/40 pt-3 text-sm font-semibold">Good fit for: {o.fit}</p>
        </motion.article>
      </div>
    </li>
  );
}

/** Partnership options print out of slots as you scroll, like tickets from a machine. */
export function SlotCards({ offers }: { offers: Offer[] }) {
  return (
    <ul className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
      {offers.map((o, i) => (
        <Slot key={o.t} o={o} i={i} />
      ))}
    </ul>
  );
}
