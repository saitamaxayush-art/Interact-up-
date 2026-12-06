"use client";

import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useState, type ReactNode } from "react";
import { CueCard, MicSticker, NameBadge, StarBadge, TicketStub, UmmBubble } from "@/components/art/stickers";

const shots: { caption: string; scene: ReactNode; bg: string }[] = [
  { caption: "debate night", bg: "#1f5fd6", scene: <MicSticker className="w-3/4" bg="#ffa62b" fg="#2b1200" /> },
  { caption: "wellness mixer", bg: "#d7263d", scene: <StarBadge className="w-3/4" bg="#fff4e2" fg="#2b1200" label="NEW FRIENDS" /> },
  { caption: "casing finals", bg: "#0b6e4b", scene: <TicketStub className="w-11/12" bg="#fff4e2" fg="#0b6e4b" label="TEAM OF 3" /> },
  { caption: "open mic", bg: "#2b1200", scene: <UmmBubble className="w-4/5" /> },
  { caption: "theatre reading", bg: "#ff5d3a", scene: <CueCard className="w-11/12" label="Act one, scene two" /> },
  { caption: "city meetup", bg: "#1f5fd6", scene: <NameBadge className="w-4/5" label="Hi, I'm new" /> },
];

/**
 * A stack of instant photos. Click to fan them out; drag any one around.
 * Illustrated scenes stand in until real event photos are added.
 */
export function PolaroidFan() {
  const [fanned, setFanned] = useState(false);
  const reduce = useReducedMotion();
  return (
    <div className="relative">
      <div className="relative mx-auto h-[380px] w-full max-w-5xl sm:h-[440px]">
        {shots.map((s, i) => {
          const mid = (shots.length - 1) / 2;
          const off = i - mid;
          return (
            <motion.figure
              key={s.caption}
              drag={!reduce}
              dragMomentum={false}
              whileDrag={{ scale: 1.06, zIndex: 30 }}
              className="absolute top-6 left-1/2 w-[200px] cursor-grab touch-none bg-[#fffdf6] p-3 pb-12 text-[#1b1714] shadow-[0_12px_24px_rgba(0,0,0,0.3)] sm:w-[240px]"
              style={{ marginLeft: -120 }}
              initial={false}
              animate={
                fanned
                  ? { x: off * (typeof window !== "undefined" && window.innerWidth < 640 ? 34 : 150), rotate: off * 6, y: Math.abs(off) * 14 }
                  : { x: off * 4, rotate: (i % 2 ? 1 : -1) * (2 + i), y: 0 }
              }
              transition={{ type: "spring", stiffness: 160, damping: 18, delay: fanned ? i * 0.04 : 0 }}
            >
              <div className="grid aspect-square place-items-center" style={{ background: s.bg }}>
                {s.scene}
              </div>
              <figcaption className="hand absolute inset-x-0 bottom-2 text-center text-2xl">{s.caption}</figcaption>
            </motion.figure>
          );
        })}
      </div>
      <div className="mt-4 text-center">
        <button type="button" data-sound="deal" className="btn" onClick={() => setFanned((f) => !f)} aria-pressed={fanned}>
          {fanned ? "Stack them back" : "Spread the photos"}
        </button>
        <p className="mt-3 text-sm opacity-80">Illustrations for now. Real event photos will replace them.</p>
      </div>
    </div>
  );
}
