"use client";

import { motion, useMotionValue, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Mic } from "lucide-react";
import { play } from "@/lib/sound";
import { jitter } from "./kinetic-title";

export type Station = {
  /** Small lead-in word, for example "To". Omit for a free-form station. */
  lead?: string;
  word?: string;
  /** Sticker card that sits between the lead-in and the word, held on by tape. */
  slot?: ReactNode;
  /** Loose stickers around the word. x and y are percentages of the station box. */
  props?: { node: ReactNode; x: number; y: number; w: string; drift: number; spin?: number }[];
  note?: string;
  content?: ReactNode;
  /**
   * Where the station sits on the canvas, in viewport widths and heights.
   * From the third station on, x is worked out from the previous word's real width.
   */
  at: { x: number; y: number };
};

type Point = { x: number; y: number };

/** Words made of masked letters that spring up as the camera reaches them. */
export function Letters({ text, seed }: { text: string; seed: number }) {
  return (
    <span aria-hidden className="flex">
      {text.split("").map((ch, i) =>
        ch === " " ? (
          <span key={i} className="inline-block w-[0.26em]" />
        ) : (
          <span key={i} data-run-letter className="run-clip">
            <span
              className="run-char"
              style={{
                ["--tilt" as string]: `${Math.round((jitter(i, seed) - 0.5) * 11 * 10) / 10}deg`,
                ["--dy" as string]: `${Math.round(Math.sin(i * 0.75 + seed) * 70) / 1000}em`,
                transitionDelay: `${(i % 6) * 45}ms`,
              }}
            >
              {ch}
            </span>
          </span>
        ),
      )}
    </span>
  );
}

function StationBody({ s, i }: { s: Station; i: number }) {
  return (
    <>
      {s.content}
      {s.word && (
        <div className="relative flex flex-wrap items-center gap-x-[3vw] lg:flex-nowrap">
          <p className="sr-only">
            {s.lead} {s.word}
          </p>
          <span className="display flex items-center text-[22vw] leading-none whitespace-nowrap lg:text-[min(19vw,30rem)]">
            {s.lead && <Letters text={s.lead} seed={i + 3} />}
          </span>
          {s.slot && (
            <div data-run-item className="run-slot relative w-[34vw] shrink-0 sm:w-[24vw] lg:w-[17vw]" style={{ ["--tilt" as string]: `${i % 2 ? -7 : 6}deg` }}>
              <span aria-hidden className="tape run-tape -top-3 left-1/2" />
              <div aria-hidden>{s.slot}</div>
            </div>
          )}
          <span className="display flex items-center text-[22vw] leading-none whitespace-nowrap lg:text-[min(19vw,30rem)]">
            <Letters text={s.word} seed={i + 11} />
          </span>
        </div>
      )}
      {s.props?.map((p, k) => (
        <div
          key={k}
          aria-hidden
          data-run-prop
          data-drift={p.drift}
          data-spin={p.spin ?? 0}
          className="pointer-events-none absolute drop-shadow-[0_12px_14px_rgba(0,0,0,0.25)]"
          style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.w }}
        >
          {p.node}
        </div>
      ))}
      {s.note && (
        <div data-run-item className="run-note absolute -bottom-[16vh] left-[8%] flex items-end gap-2">
          <svg aria-hidden viewBox="0 0 90 60" className="h-12 w-20" fill="none">
            <path className="run-ink" pathLength={1} d="M84 54 C 50 56, 14 42, 14 8 M4 20 L 14 6 L 27 17" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <p className="hand -rotate-3 text-2xl whitespace-nowrap sm:text-3xl">{s.note}</p>
        </div>
      )}
    </>
  );
}

/**
 * A pinned canvas with a camera. Scrolling pans across each giant word, then swings down or up to
 * the next one, so the run reads as a journey rather than a straight conveyor. Letters spring out
 * of masks, tape slaps on, props drift at their own speed and arrows draw themselves.
 */
export function CameraRun({ stations, className }: { stations: Station[]; className?: string }) {
  const reduce = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const path = useRef<{ pts: Point[]; len: number[]; total: number }>({ pts: [], len: [], total: 0 });
  const targets = useRef<{ el: HTMLElement; x: number; y: number; on: boolean; station: number }[]>([]);
  const drifters = useRef<{ el: HTMLElement; x: number; drift: number; spin: number }[]>([]);
  const cable = useRef<SVGPathElement>(null);
  const guide = useRef<SVGPathElement>(null);
  const plug = useRef<HTMLDivElement>(null);
  const trail = useRef<{ total: number; samples: { l: number; x: number; y: number }[] }>({ total: 0, samples: [] });
  const heard = useRef(0);
  const [height, setHeight] = useState(500);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const bank = useSpring(0, { stiffness: 60, damping: 16 });
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 80, damping: 22, mass: 0.35 });
  const { scrollYProgress: approach } = useScroll({ target: section, offset: ["start end", "start start"] });

  const frame = useCallback(
    (p: number) => {
      const { pts, len, total } = path.current;
      if (!pts.length) return;
      const d = Math.min(1, Math.max(0, p)) * total;
      let i = 1;
      while (i < len.length - 1 && len[i] < d) i++;
      const a = pts[i - 1];
      const b = pts[i];
      let t = len[i] === len[i - 1] ? 0 : (d - len[i - 1]) / (len[i] - len[i - 1]);
      t = Math.min(1, Math.max(0, t));
      // Ease only the swings between words, so reading across a word stays at an even pace.
      const swing = Math.abs(b.y - a.y) > 4;
      if (swing) t = t * t * (3 - 2 * t);
      const cx = a.x + (b.x - a.x) * t;
      const cy = a.y + (b.y - a.y) * t;
      x.set(-cx);
      y.set(-cy);
      bank.set(swing ? Math.sign(b.y - a.y) * Math.sin(t * Math.PI) * -2.4 : 0);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      // Nothing springs up until the section is actually arriving on screen.
      const box = section.current?.getBoundingClientRect();
      const arrived = !!box && box.top < vh * 0.55 && box.bottom > vh * 0.3;
      const gone = !!box && box.bottom <= vh * 0.3;
      // The cable pays out just ahead of the camera, with a mic plug on its tip.
      const { samples, total: reach } = trail.current;
      if (samples.length && cable.current && plug.current) {
        const edge = cx + vw * 0.7;
        let tip = samples[0];
        for (const q of samples) {
          if (q.x > edge) break;
          tip = q;
        }
        const end = p > 0.985 ? samples[samples.length - 1] : tip;
        cable.current.style.strokeDashoffset = `${reach - end.l}`;
        plug.current.style.transform = `translate3d(${end.x}px, ${end.y}px, 0)`;
      }
      for (const it of targets.current) {
        const sx = it.x - cx;
        const sy = it.y - cy;
        const inside = gone ? it.on : arrived && sx < vw * 0.93 && sy < vh * 0.96;
        if (inside !== it.on) {
          it.on = inside;
          it.el.classList.toggle("run-in", inside);
          // One marimba note the first time each new word arrives. Letters stay silent.
          if (inside && it.station > heard.current) {
            heard.current = it.station;
            play("note", 0.9, false, it.station - 1);
          } else if (!inside && it.station <= heard.current && it.station > 0) {
            heard.current = it.station - 1;
          }
        }
      }
      for (const dr of drifters.current) {
        const rel = (dr.x - cx - vw / 2) / vw;
        dr.el.style.transform = `translate3d(${rel * dr.drift}vw, ${Math.sin(rel * 2.2) * 3}vh, 0) rotate(${rel * dr.spin}deg)`;
      }
    },
    [x, y, bank],
  );

  useMotionValueEvent(smooth, "change", frame);
  useMotionValueEvent(approach, "change", () => frame(smooth.get()));

  useEffect(() => {
    if (reduce) return;
    const root = canvas.current;
    if (!root) return;
    const measure = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const boxes = Array.from(root.querySelectorAll<HTMLElement>("[data-station]"));
      // Pack each word just after the last one, whatever its width at this screen size.
      for (let k = 2; k < boxes.length; k++) boxes[k].style.left = `${boxes[k - 1].offsetLeft + boxes[k - 1].offsetWidth + vw * 0.04}px`;
      const pts: Point[] = [];
      for (const b of boxes) {
        const cy = b.offsetTop + b.offsetHeight / 2 - vh / 2;
        const from = b.offsetLeft - vw * 0.07;
        const to = b.offsetLeft + b.offsetWidth - vw * 0.93;
        if (to > from) pts.push({ x: from, y: cy }, { x: to, y: cy });
        else pts.push({ x: b.offsetLeft + b.offsetWidth / 2 - vw / 2, y: cy });
      }
      const len = [0];
      for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
      path.current = { pts, len, total: len[len.length - 1] ?? 0 };
      const origin = (el: HTMLElement) => {
        let ox = 0;
        let oy = 0;
        let n: HTMLElement | null = el;
        while (n && n !== root) {
          ox += n.offsetLeft;
          oy += n.offsetTop;
          n = n.offsetParent as HTMLElement | null;
        }
        return { x: ox, y: oy };
      };
      targets.current = Array.from(root.querySelectorAll<HTMLElement>("[data-run-letter],[data-run-item]")).map((el) => ({
        el,
        ...origin(el),
        on: el.classList.contains("run-in"),
        station: boxes.findIndex((b) => b.contains(el)),
      }));
      drifters.current = Array.from(root.querySelectorAll<HTMLElement>("[data-run-prop]")).map((el) => ({
        el,
        x: origin(el).x,
        drift: Number(el.dataset.drift),
        spin: Number(el.dataset.spin),
      }));
      // One continuous cable: off the title, under each word, then swinging to the next.
      const paths = [cable.current, guide.current];
      if (boxes.length > 1 && cable.current && guide.current) {
        const first = boxes[0];
        let px = first.offsetLeft + first.offsetWidth * 0.62;
        let py = first.offsetTop + first.offsetHeight + vh * 0.04;
        let d = `M ${px} ${py}`;
        for (const b of boxes.slice(1)) {
          const left = b.offsetLeft;
          const right = left + b.offsetWidth;
          const base = b.offsetTop + b.offsetHeight + vh * 0.035;
          const lead = Math.max(vw * 0.16, Math.abs(left - px) * 0.55);
          d += ` C ${px + lead} ${py}, ${left - lead} ${base}, ${left} ${base}`;
          const w = right - left;
          d += ` C ${left + w * 0.18} ${base + vh * 0.06}, ${left + w * 0.32} ${base - vh * 0.05}, ${left + w * 0.5} ${base}`;
          d += ` S ${left + w * 0.82} ${base + vh * 0.05}, ${right} ${base}`;
          px = right;
          py = base;
        }
        d += ` C ${px + vw * 0.2} ${py}, ${px + vw * 0.2} ${py - vh * 0.3}, ${px + vw * 0.45} ${py - vh * 0.28}`;
        paths.forEach((el) => el?.setAttribute("d", d));
        const total = cable.current.getTotalLength();
        cable.current.style.strokeDasharray = `${total}`;
        const samples = Array.from({ length: 481 }, (_, k) => {
          const l = (k / 480) * total;
          const q = cable.current!.getPointAtLength(l);
          return { l, x: q.x, y: q.y };
        });
        trail.current = { total, samples };
      }
      setHeight(Math.round(((path.current.total * 0.82 + vh) / vh) * 100));
      frame(smooth.get());
    };
    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [reduce, frame, smooth]);

  if (reduce) {
    return (
      <section className={`overflow-hidden px-4 py-24 ${className ?? ""}`}>
        {stations.map((s, i) => (
          <div key={i} className="run-static relative mx-auto mb-16 max-w-6xl [&_.display]:!text-[14vw]">
            <StationBody s={{ ...s, props: undefined, note: undefined }} i={i} />
          </div>
        ))}
      </section>
    );
  }

  return (
    <section ref={section} className={`relative ${className ?? ""}`} style={{ height: `${height}vh` }}>
      <div className="sticky top-0 h-svh overflow-hidden">
        <motion.div className="absolute inset-0" style={{ rotate: bank }}>
          <motion.div ref={canvas} className="absolute top-0 left-0 h-svh w-screen will-change-transform" style={{ x, y }}>
            <svg aria-hidden className="pointer-events-none absolute top-0 left-0 overflow-visible text-ink" width="1" height="1" fill="none">
              <path ref={guide} stroke="currentColor" strokeOpacity="0.28" strokeWidth="4" strokeDasharray="2 16" strokeLinecap="round" />
              <path ref={cable} stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div ref={plug} aria-hidden className="pointer-events-none absolute top-0 left-0 z-10">
              <span className="absolute -top-7 -left-7 grid size-14 place-items-center rounded-full border-4 border-ink bg-paper text-accent shadow-[4px_5px_0_rgba(0,0,0,0.25)]">
                <Mic className="size-6" strokeWidth={2.6} />
              </span>
            </div>
            {stations.map((s, i) => (
              <div key={i} data-station className="absolute w-max" style={{ left: `${s.at.x}vw`, top: `${s.at.y}vh` }}>
                <StationBody s={s} i={i} />
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
