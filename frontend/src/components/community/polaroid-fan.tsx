"use client";

import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import Image from "next/image";
import { useState } from "react";

const shots: { caption: string; src: string; alt: string }[] = [
  { caption: "debate night", src: "/photos/community/debate.webp", alt: "A student speaks with index cards while teammates take notes during a debate night." },
  { caption: "wellness mixer", src: "/photos/community/wellness.webp", alt: "Students laugh together over chai and board games on a campus lawn." },
  { caption: "casing finals", src: "/photos/community/casing.webp", alt: "A team presents a case in front of a whiteboard while judges take notes." },
  { caption: "open mic", src: "/photos/community/openmic.webp", alt: "A student performs at a microphone while the audience laughs." },
  { caption: "theatre reading", src: "/photos/community/theatre.webp", alt: "Students read scripts aloud in a half circle in a rehearsal room." },
  { caption: "city meetup", src: "/photos/community/meetup.webp", alt: "Two people shake hands at a cafe meetup while others chat nearby." },
];

/**
 * A stack of instant photos. Click to fan them out; drag any one around.
 * Scenes are AI-generated pictures of the kinds of events we host.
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
              <div className="relative aspect-square overflow-hidden bg-[#2b1200]">
                <Image src={s.src} alt={s.alt} fill sizes="240px" draggable={false} className="pointer-events-none object-cover select-none" />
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
        <p className="mt-3 text-sm opacity-80">These pictures are AI-generated to show the kinds of events we host. Real event photos will replace them.</p>
      </div>
    </div>
  );
}
