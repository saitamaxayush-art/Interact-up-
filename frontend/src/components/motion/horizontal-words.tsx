"use client";

import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

/**
 * Pinned section: giant words slide sideways while you scroll down, with props riding along.
 * Falls back to a stacked list with reduced motion.
 */
export function HorizontalWords({ children, className, height = 380 }: { children: ReactNode; className?: string; height?: number }) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const reduce = useReducedMotion();

  useLayoutEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => setDistance(Math.max(0, el.scrollWidth - window.innerWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });
  const x = useTransform(smooth, [0, 1], [0, -distance]);

  if (reduce) {
    return (
      <section className={className}>
        <div className="flex flex-col gap-10 px-4 py-20">{children}</div>
      </section>
    );
  }

  return (
    <section ref={section} className={`relative ${className ?? ""}`} style={{ height: `${height}vh` }}>
      <div className="sticky top-0 flex h-svh items-center overflow-hidden">
        <motion.div ref={track} style={{ x }} className="flex w-max items-center gap-[6vw] pr-[10vw] pl-[6vw] will-change-transform">
          {children}
        </motion.div>
      </div>
    </section>
  );
}
