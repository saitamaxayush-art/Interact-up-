"use client";

import { animate, motion, useInView, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { play } from "@/lib/sound";

/** A sticker you can pick up and throw. Idles with a slow bob. */
export function Draggable({
  children,
  className,
  rotate = 0,
  float = true,
  label,
  snapBack = false,
}: {
  children: ReactNode;
  className?: string;
  rotate?: number;
  float?: boolean;
  label?: string;
  /** Spring back to where it was stuck once let go. Use when the prop carries content people read in place. */
  snapBack?: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={`touch-none select-none ${className ?? ""}`}
      style={{ rotate }}
      drag={!reduce}
      onDragStart={() => play("pop")}
      onDragEnd={() => play("drop")}
      dragSnapToOrigin={snapBack}
      dragMomentum
      dragElastic={0.4}
      whileHover={reduce ? undefined : { scale: 1.05, rotate: rotate + 4 }}
      whileDrag={{ scale: 1.12, rotate: rotate - 8, cursor: "grabbing", zIndex: 40 }}
      animate={float && !reduce ? { y: [0, -8, 0] } : undefined}
      transition={{ y: { duration: 4 + Math.abs(rotate % 3), repeat: Infinity, ease: "easeInOut" } }}
      aria-label={label}
      role={label ? "img" : undefined}
    >
      <div className="cursor-grab drop-shadow-[0_10px_14px_rgba(0,0,0,0.22)]">{children}</div>
    </motion.div>
  );
}

/** Element drifts at a different scroll speed than the page. */
export function Parallax({ children, className, speed = 0.2 }: { children: ReactNode; className?: string; speed?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [`${speed * 100}%`, `${-speed * 100}%`]);
  return (
    <motion.div ref={ref} className={className} style={{ y: reduce ? 0 : y }}>
      {children}
    </motion.div>
  );
}

/** Pulls toward the pointer while hovered. Used on primary calls to action. */
export function Magnetic({ children, strength = 0.35, className }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useSpring(0, { stiffness: 220, damping: 14 });
  const y = useSpring(0, { stiffness: 220, damping: 14 });
  const reduce = useReducedMotion();
  return (
    <motion.div
      ref={ref}
      className={`inline-block ${className ?? ""}`}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * strength);
        y.set((e.clientY - r.top - r.height / 2) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/** Card that tilts in 3D toward the pointer, with a moving glare. */
export function TiltCard({ children, className, max = 12 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const rx = useSpring(0, { stiffness: 180, damping: 18 });
  const ry = useSpring(0, { stiffness: 180, damping: 18 });
  const gx = useMotionValue(50);
  const gy = useMotionValue(50);
  const glare = useTransform([gx, gy] as MotionValue<number>[], ([a, b]) => `radial-gradient(circle at ${a}% ${b}%, rgba(255,255,255,0.35), transparent 55%)`);
  const reduce = useReducedMotion();
  return (
    <div style={{ perspective: 1000 }} className={className}>
      <motion.div
        ref={ref}
        className="relative h-full w-full"
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        onPointerMove={(e) => {
          if (reduce || !ref.current) return;
          const r = ref.current.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          ry.set((px - 0.5) * max * 2);
          rx.set(-(py - 0.5) * max * 2);
          gx.set(px * 100);
          gy.set(py * 100);
        }}
        onPointerLeave={() => {
          rx.set(0);
          ry.set(0);
        }}
      >
        {children}
        <motion.div aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit]" style={{ background: glare }} />
      </motion.div>
    </div>
  );
}

/** Counts up once when scrolled into view. Shows the final value without JS or with reduced motion. */
export function CountUp({ value, suffix = "", className }: { value: number; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (!inView || reduce) return;
    const controls = animate(0, value, {
      duration: 1.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setShown(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, reduce, value]);
  return (
    <span ref={ref} className={className}>
      <span className="tabular-nums">{shown.toLocaleString("en-IN")}</span>
      {suffix}
    </span>
  );
}

/** A curved edge whose bulge flattens as you scroll past it, like a curtain settling. */
export function ArchEdge({ color = "var(--deep)", className }: { color?: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const bulge = useTransform(scrollYProgress, [0.1, 0.7], [-60, 100]);
  const d = useTransform(bulge, (b) => `M0 100 Q50 ${b} 100 100 Z`);
  return (
    <div ref={ref} aria-hidden>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={`block w-full ${className ?? "h-[12vw] max-h-40"}`}>
        {reduce ? <path d="M0 100 Q50 0 100 100 Z" fill={color} /> : <motion.path d={d} fill={color} />}
      </svg>
    </div>
  );
}

/** Draws an SVG path as you scroll. */
export function DrawOnScroll({ d, className, viewBox, strokeWidth = 4 }: { d: string; className?: string; viewBox: string; strokeWidth?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 60%"] });
  const len = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const full = useMotionValue(1);
  return (
    <div ref={ref} className={className} aria-hidden>
      <svg viewBox={viewBox} className="size-full" fill="none" preserveAspectRatio="none">
        <path d={d} stroke="currentColor" strokeOpacity={0.18} strokeWidth={strokeWidth} strokeDasharray="2 12" strokeLinecap="round" />
        <motion.path d={d} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" style={{ pathLength: reduce ? full : len }} />
      </svg>
    </div>
  );
}

/**
 * Thumps down like a rubber stamp the first time it scrolls into view.
 * Reduced motion: already stamped.
 */
export function StampIn({ children, className, rotate = -8, delay = 0 }: { children: ReactNode; className?: string; rotate?: number; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ scale: 2.2, opacity: 0, rotate: rotate - 18 }}
      whileInView={{ scale: 1, opacity: 1, rotate }}
      viewport={{ once: true, margin: "-15% 0px" }}
      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 20, delay }}
    >
      {children}
    </motion.div>
  );
}

/** Small entrance used sparingly: content arrives with a slight tilt, once. */
export function Arrive({ children, className, delay = 0, from = 40 }: { children: ReactNode; className?: string; delay?: number; from?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ y: from, rotate: 2, opacity: 0 }}
      whileInView={{ y: 0, rotate: 0, opacity: 1 }}
      viewport={{ once: true, margin: "-12% 0px" }}
      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 140, damping: 18, delay }}
    >
      {children}
    </motion.div>
  );
}
