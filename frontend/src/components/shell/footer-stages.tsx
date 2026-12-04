"use client";

// One footer scene per page. Every scene is decorative (hidden from assistive tech), only runs
// while on screen, and has a still version for visitors who prefer reduced motion.
import { motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import type { PaletteName } from "@/lib/types";
import { play } from "@/lib/sound";
import { jitter } from "@/components/motion/kinetic-title";
import { MicSticker, NameBadge, StarBadge, TicketStub, UmmBubble } from "@/components/art/stickers";
import { FooterPile } from "./footer-pile";

type SceneProps = { live: boolean; still: boolean };

/** Rounded so the server and the browser write identical style strings. */
const r2 = (v: number) => Math.round(v * 100) / 100;

const INK = "#1b1714";
const CREAM = "#fffdf6";

function Stage({ hint, wordmark = true, children }: { hint?: string; wordmark?: boolean; children: (p: SceneProps) => ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const live = useInView(ref, { amount: 0.3 });
  const still = !!useReducedMotion();
  return (
    <div ref={ref} aria-hidden className="relative h-[300px] w-full overflow-hidden select-none sm:h-[400px]">
      {wordmark && (
        <p className="display pointer-events-none absolute inset-x-0 -bottom-[0.12em] text-center text-[23vw] leading-none whitespace-nowrap opacity-[0.14]">InteractUp</p>
      )}
      {hint && !still && <p className="hand pointer-events-none absolute top-3 right-4 z-10 -rotate-3 text-2xl opacity-90 sm:right-8">{hint}</p>}
      {children({ live, still })}
    </div>
  );
}

/** Where a click landed, as percentages of the stage. */
function spot(e: PointerEvent<HTMLDivElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
}

/* Students: paper planes loop across the page. Click to throw another. */
function PaperPlane({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 100 60" className="w-full drop-shadow-[0_8px_8px_rgba(0,0,0,0.3)]">
      <path d="M2 28 L98 2 L58 58 L46 38 Z" fill={color} />
      <path d="M46 38 L98 2 L2 28 Z" fill={CREAM} />
      <path d="M46 38 L98 2 L50 52 Z" fill="rgba(0,0,0,0.18)" />
    </svg>
  );
}

function Planes({ live, still }: SceneProps) {
  const [thrown, setThrown] = useState<{ id: number; y: number }[]>([]);
  const colors = ["var(--accent)", "var(--pop)", "var(--on-deep)"];
  return (
    <div
      className="absolute inset-0 cursor-crosshair"
      onPointerDown={(e) => {
        if (still) return;
        play("flick");
        // Read the position now: the event is gone by the time React runs the updater.
        const { y } = spot(e);
        setThrown((t) => [...t.slice(-5), { id: (t.at(-1)?.id ?? 0) + 1, y }]);
      }}
    >
      {[0, 1, 2, 3, 4].map((i) =>
        still ? (
          <div key={i} className="absolute w-24" style={{ left: `${10 + i * 18}%`, top: `${20 + (i % 3) * 18}%`, rotate: `${-8 + i * 4}deg` }}>
            <PaperPlane color={colors[i % 3]} />
          </div>
        ) : (
          live && (
            <motion.div
              key={i}
              className="absolute w-16 sm:w-28"
              style={{ top: `${14 + i * 13}%` }}
              initial={{ left: "-15%" }}
              animate={{ left: "112%", y: [0, -50, 20, -30, 0], rotate: [4, -16, 14, -10, 6] }}
              transition={{ duration: 7 + i * 1.3, repeat: Infinity, delay: i * 1.1, ease: "linear" }}
            >
              <PaperPlane color={colors[i % 3]} />
            </motion.div>
          )
        ),
      )}
      {thrown.map((p) => (
        <motion.div
          key={p.id}
          className="absolute w-32"
          style={{ top: `${p.y - 8}%` }}
          initial={{ left: "-15%", rotate: 10 }}
          animate={{ left: "115%", y: [0, -90, -40], rotate: [10, -25, 8] }}
          transition={{ duration: 1.8, ease: "easeOut" }}
        >
          <PaperPlane color={colors[p.id % 3]} />
        </motion.div>
      ))}
    </div>
  );
}

/* Colleges: rubber stamps thump onto the page. Click anywhere to stamp. */
const stampWords = ["ATTENDED", "SPOKE UP", "SHOWCASE", "CAMPUS DAY", "WELL DONE", "ROUND TWO"];

function Stamps({ live, still }: SceneProps) {
  const [marks, setMarks] = useState<{ id: number; x: number; y: number }[]>([]);
  const add = (x: number, y: number, byHand = false) => {
    if (byHand) play("stamp");
    setMarks((m) => [...m.slice(-11), { id: (m.at(-1)?.id ?? 0) + 1, x, y }]);
  };
  const count = marks.length;
  useEffect(() => {
    if (!live || still || count >= 7) return;
    const n = count;
    const t = setTimeout(() => add(12 + ((n * 31) % 76), 30 + ((n * 23) % 45)), n === 0 ? 150 : 520);
    return () => clearTimeout(t);
  }, [live, still, count]);
  const shown = still ? [1, 2, 3, 4].map((id) => ({ id, x: id * 20, y: 40 + (id % 2) * 20 })) : marks;
  return (
    <div className="absolute inset-0 cursor-pointer" onPointerDown={(e) => !still && add(spot(e).x, spot(e).y, true)}>
      {shown.map((m) => (
        <motion.span
          key={m.id}
          className="display absolute -translate-x-1/2 -translate-y-1/2 rounded-md border-[6px] border-double border-current px-4 py-2 text-3xl whitespace-nowrap sm:text-5xl"
          style={{ left: `${m.x}%`, top: `${m.y}%`, color: m.id % 2 ? "var(--on-deep)" : "#ff8a6a" }}
          initial={still ? false : { scale: 3, opacity: 0, rotate: -40 }}
          animate={{ scale: 1, opacity: 0.95, rotate: Math.round((jitter(m.id, 8) - 0.5) * 36) }}
          transition={{ type: "spring", stiffness: 600, damping: 24 }}
        >
          {stampWords[m.id % stampWords.length]}
        </motion.span>
      ))}
    </div>
  );
}

/* Partners: two conveyor belts carry deliveries in opposite directions. */
function Belt({ reverse, top, live, still, children }: SceneProps & { reverse?: boolean; top: string; children: ReactNode }) {
  const run = live && !still;
  return (
    <div className="absolute inset-x-[-4%]" style={{ top, rotate: reverse ? "3deg" : "-3deg" }}>
      <div className={`flex w-max items-end ${run ? "marquee-track" : ""} ${reverse ? "reverse" : ""}`} style={{ ["--marquee-speed" as string]: "18s" }}>
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0 items-end gap-14 pr-14">
            {children}
            {children}
          </div>
        ))}
      </div>
      <div className="h-4 bg-on-deep" />
      <div className="flex justify-between px-6">
        {Array.from({ length: 14 }, (_, i) => (
          <svg key={i} viewBox="0 0 20 20" className={`size-6 ${run ? "spin-fast" : ""}`} style={{ animationDirection: reverse ? "reverse" : "normal" }}>
            <circle cx="10" cy="10" r="9" fill="var(--accent)" />
            <path d="M10 2 V18 M2 10 H18" stroke="var(--deep)" strokeWidth="2.5" />
          </svg>
        ))}
      </div>
    </div>
  );
}

function Conveyor(p: SceneProps) {
  return (
    <>
      <Belt {...p} top="8%">
        <TicketStub className="w-32 sm:w-48" bg="#1f5fd6" label="SPONSOR" />
        <MicSticker className="w-20 sm:w-28" bg="#e3242b" />
        <NameBadge className="w-28 sm:w-40" label="Mentor" bg="#0e8a5f" />
      </Belt>
      <Belt {...p} top="54%" reverse>
        <StarBadge className="w-20 sm:w-28" bg="#e3242b" label="NEW HIRE" />
        <TicketStub className="w-32 sm:w-48" bg="#0e8a5f" label="WORKSHOP" />
        <UmmBubble className="w-24 sm:w-32" />
      </Belt>
    </>
  );
}

/* Community: chatter floats up. Click a bubble to pop it. */
const chatter = ["hi, I'm new", "me too!", "your turn", "nice point", "see you Sunday", "you did it", "sit with us", "go again", "loved that"];

function Bubbles({ live, still }: SceneProps) {
  const [popped, setPopped] = useState<Record<number, number>>({});
  return (
    <>
      {chatter.map((c, i) => {
        const left = 3 + ((i * 37) % 82);
        const bg = [CREAM, "var(--accent)", "var(--pop)"][i % 3];
        const bubble = (
          <button
            type="button"
            tabIndex={-1}
            data-sound="pop"
            onClick={() => setPopped((p) => ({ ...p, [i]: (p[i] ?? 0) + 1 }))}
            className="hand rounded-2xl rounded-bl-none border-2 border-[#1b1714] px-4 py-2 text-xl whitespace-nowrap shadow-[4px_5px_0_rgba(0,0,0,0.3)] sm:text-3xl"
            style={{ background: bg, color: i % 3 === 0 ? INK : CREAM }}
          >
            {c}
          </button>
        );
        if (still) {
          return (
            <div key={c} className="absolute" style={{ left: `${left}%`, top: `${12 + ((i * 29) % 65)}%` }}>
              {bubble}
            </div>
          );
        }
        return (
          live && (
            <motion.div
              key={`${c}-${popped[i] ?? 0}`}
              className="absolute top-full"
              style={{ left: `${left}%` }}
              initial={{ y: 20, scale: 0.4 }}
              animate={{ y: -480, scale: 1, x: [0, 24, -24, 12, 0], rotate: [-6, 6, -4, 5, -3] }}
              transition={{ duration: 8 + (i % 4), repeat: Infinity, delay: (popped[i] ? 0.4 : i * 0.7), ease: "linear" }}
              whileTap={{ scale: 1.5, opacity: 0 }}
            >
              {bubble}
            </motion.div>
          )
        );
      })}
    </>
  );
}

/* Speak Booth: a wall of level meters that swells under the pointer, below two sweeping lamps. */
function Meters({ live, still }: SceneProps) {
  const bars = useRef<HTMLDivElement>(null);
  const px = useRef(-1);
  useEffect(() => {
    const el = bars.current;
    if (!el || !live || still) return;
    let raf = 0;
    const kids = Array.from(el.children) as HTMLElement[];
    const loop = (t: number) => {
      kids.forEach((k, i) => {
        const at = (i + 0.5) / kids.length;
        const wave = 0.22 + 0.14 * Math.sin(t / 260 + i * 0.55) + 0.1 * Math.sin(t / 130 + i * 1.7);
        const near = px.current < 0 ? 0 : Math.max(0, 1 - Math.abs(at - px.current) * 7);
        k.style.transform = `scaleY(${Math.min(1, wave + near * 0.65)})`;
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [live, still]);
  return (
    <div className="absolute inset-0" onPointerMove={(e) => (px.current = spot(e).x / 100)} onPointerLeave={() => (px.current = -1)} onPointerDown={() => play("pop")}>
      {[0, 1].map((i) => (
        <motion.div
          key={i}
          className="absolute -top-8 h-[120%] w-[34%] origin-top opacity-25"
          style={{ left: i ? "58%" : "8%", background: CREAM, clipPath: "polygon(46% 0, 54% 0, 100% 100%, 0 100%)" }}
          animate={live && !still ? { rotate: i ? [18, -18, 18] : [-18, 18, -18] } : undefined}
          transition={{ duration: 6 + i, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
      <div ref={bars} className="absolute inset-x-3 bottom-0 flex h-[75%] items-end gap-1 sm:gap-1.5">
        {Array.from({ length: 48 }, (_, i) => (
          <span key={i} className="h-full flex-1 origin-bottom rounded-t-sm" style={{ background: i % 5 === 0 ? "var(--pop)" : "var(--on-deep)", transform: `scaleY(${r2(0.15 + jitter(i, 2) * 0.35)})` }} />
        ))}
      </div>
    </div>
  );
}

/* Circles: three rings orbit a centre. Click to spin the other way. */
function Orbits({ live, still }: SceneProps) {
  const [dir, setDir] = useState(1);
  const rings = [
    { size: 170, n: 3, dur: 14 },
    { size: 330, n: 6, dur: 22 },
    { size: 520, n: 9, dur: 34 },
  ];
  return (
    <div
      className="absolute inset-0 cursor-pointer"
      onPointerDown={() => {
        play("whoosh");
        setDir((d) => -d);
      }}
    >
      <div className="absolute top-1/2 left-1/2">
        {rings.map((r, k) => {
          const way = (k % 2 ? -1 : 1) * dir;
          return (
            <motion.div
              key={`${k}-${dir}`}
              className="absolute rounded-full border-2 border-dashed border-on-deep/50"
              style={{ width: r.size, height: r.size, left: -r.size / 2, top: -r.size / 2 }}
              animate={live && !still ? { rotate: way * 360 } : undefined}
              transition={{ duration: r.dur, repeat: Infinity, ease: "linear" }}
            >
              {Array.from({ length: r.n }, (_, i) => {
                const a = (i / r.n) * Math.PI * 2;
                return (
                  <span
                    key={i}
                    className="absolute size-9 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] sm:size-12"
                    style={{ left: `${r2(50 + Math.cos(a) * 50)}%`, top: `${r2(50 + Math.sin(a) * 50)}%`, borderColor: CREAM, background: ["var(--accent)", "var(--pop)", "var(--on-deep)"][(i + k) % 3] }}
                  />
                );
              })}
            </motion.div>
          );
        })}
        <span className="hand absolute -translate-x-1/2 -translate-y-1/2 text-3xl whitespace-nowrap">you</span>
      </div>
    </div>
  );
}

/* Events: ticket confetti bursts when the footer arrives, and again on every click. */
function Confetti({ live, still }: SceneProps) {
  const [burst, setBurst] = useState({ id: 0, x: 50, y: 62 });
  return (
    <div
      className="absolute inset-0 cursor-pointer"
      onPointerDown={(e) => {
        play("pop");
        const at = spot(e);
        setBurst((b) => ({ id: b.id + 1, ...at }));
      }}
    >
      <svg viewBox="0 0 1000 90" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-16 w-full">
        <path d="M0 6 Q 250 70 500 10 T 1000 8" fill="none" stroke="var(--on-deep)" strokeWidth="3" />
        {Array.from({ length: 20 }, (_, i) => {
          const x = 25 + i * 50;
          const y = r2(8 + Math.abs(Math.sin((x / 500) * Math.PI)) * 30);
          return <path key={i} d={`M${x - 16} ${y} h32 l-16 40 z`} fill={["var(--accent)", "var(--pop)", "var(--on-deep)"][i % 3]} className={live && !still ? "wobble" : ""} style={{ transformOrigin: `${x}px ${y}px`, animationDelay: `${r2(i * 0.12)}s` }} />;
        })}
      </svg>
      {(live || still) &&
        Array.from({ length: 60 }, (_, i) => {
          const a = jitter(i, burst.id + 1) * Math.PI * 2;
          const r = 90 + jitter(i, burst.id + 9) * 360;
          return (
            <motion.span
              key={`${burst.id}-${i}`}
              className="absolute h-3 w-6 rounded-[2px]"
              style={{ left: `${burst.x}%`, top: `${burst.y}%`, background: ["var(--accent)", "var(--pop)", "var(--on-deep)", CREAM][i % 4] }}
              initial={still ? false : { x: 0, y: 0, rotate: 0 }}
              animate={
                still
                  ? { x: Math.cos(a) * r, y: Math.sin(a) * 90, rotate: i * 37 }
                  : { x: [0, Math.cos(a) * r, Math.cos(a) * r * 1.2], y: [0, Math.sin(a) * r * 0.6 - 90, 320], rotate: [0, 300, 620 + i * 9], rotateX: [0, 360, 900] }
              }
              transition={still ? { duration: 0 } : { duration: 2.6 + jitter(i, 4), times: [0, 0.35, 1], ease: "easeOut" }}
            />
          );
        })}
      <TicketStub className="absolute bottom-6 left-1/2 w-56 -translate-x-1/2 -rotate-6 sm:w-72" bg="#e3242b" label="SEE YOU" />
    </div>
  );
}

/* Streaks: day blocks fall and stack into a wall. Click to start the streak again. */
function Blocks({ live, still }: SceneProps) {
  const [round, setRound] = useState(0);
  const cols = 10;
  return (
    <div className="absolute inset-0 cursor-pointer" onPointerDown={() => {
        play("chime");
        setRound((r) => r + 1);
      }}>
      <div className="absolute inset-x-3 bottom-3 grid grid-cols-10 gap-1.5 sm:inset-x-8">
        {Array.from({ length: 30 }, (_, i) => {
          const day = i + 1;
          const col = i % cols;
          const hot = day % 7 === 0 || day === 30;
          return (
            <motion.span
              key={`${round}-${i}`}
              className="display grid h-14 place-items-center rounded-md border-2 text-2xl sm:h-20 sm:text-4xl"
              style={{ gridRow: 3 - Math.floor(i / cols), gridColumn: col + 1, background: hot ? "var(--accent)" : "var(--on-deep)", color: "var(--deep)", borderColor: CREAM }}
              initial={still ? false : { y: -500, rotate: (jitter(i, round + 3) - 0.5) * 90 }}
              animate={live || still ? { y: 0, rotate: 0 } : undefined}
              transition={{ type: "spring", stiffness: 170, damping: 14, delay: i * 0.07 }}
            >
              {day}
            </motion.span>
          );
        })}
      </div>
    </div>
  );
}

/* Launch: stars, a countdown and a rocket made of one good idea. Click to launch again. */
function Rocket({ live, still }: SceneProps) {
  const [flight, setFlight] = useState(0);
  return (
    <div
      className="absolute inset-0 cursor-pointer"
      onPointerDown={() => {
        play("launch");
        setFlight((f) => f + 1);
      }}
    >
      {Array.from({ length: 36 }, (_, i) => (
        <motion.span
          key={i}
          className="absolute size-1.5 rounded-[1px] bg-on-deep"
          style={{ left: `${r2(jitter(i, 21) * 100)}%`, top: `${r2(jitter(i, 22) * 80)}%` }}
          animate={live && !still ? { opacity: [0.2, 1, 0.2], scale: [1, 1.8, 1] } : undefined}
          transition={{ duration: 1.5 + jitter(i, 23) * 2, repeat: Infinity }}
        />
      ))}
      <motion.div
        key={flight}
        className="absolute bottom-2 left-1/2 w-24 -translate-x-1/2 sm:w-32"
        initial={{ y: 0 }}
        animate={live && !still ? { y: [0, 0, 0, -560], x: [0, -4, 4, 0] } : undefined}
        transition={{ duration: 3.4, times: [0, 0.2, 0.45, 1], ease: "easeIn", repeat: Infinity, repeatDelay: 1.2 }}
      >
        <svg viewBox="0 0 100 200" className="w-full">
          <path d="M50 4 C 78 30 82 70 76 130 H24 C 18 70 22 30 50 4Z" fill={CREAM} />
          <circle cx="50" cy="62" r="15" fill="var(--pop)" stroke={INK} strokeWidth="4" />
          <path d="M24 96 L4 146 L26 132Z M76 96 L96 146 L74 132Z" fill="var(--accent)" />
          <rect x="32" y="130" width="36" height="10" fill={INK} />
          <path className={live && !still ? "flame" : ""} d="M34 140 Q50 210 66 140Z" fill="var(--accent)" />
        </svg>
      </motion.div>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <motion.span
          key={`s${flight}-${i}`}
          className="absolute bottom-[-40px] size-24 rounded-full bg-on-deep/70"
          style={{ left: `calc(50% - 48px + ${(i - 3) * 44}px)` }}
          animate={live && !still ? { scale: [0.2, 1.3, 0.9], opacity: [0, 0.75, 0], x: (i - 3) * 30 } : { opacity: 0.25 }}
          transition={{ duration: 2.2, delay: 0.5 + (i % 3) * 0.12, repeat: Infinity, repeatDelay: 2.4 }}
        />
      ))}
    </div>
  );
}

/* Impact: front pages spin in off the press, newsreel style. Click for the next edition. */
const editions = ["Shy student speaks first", "Debate room claps for trying", "Strangers leave as friends"];

function Press({ live, still }: SceneProps) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!live || still) return;
    const t = setInterval(() => setN((v) => v + 1), 3200);
    return () => clearInterval(t);
  }, [live, still]);
  return (
    <div
      className="absolute inset-0 cursor-pointer"
      onPointerDown={() => {
        play("whoosh");
        setN((v) => v + 1);
      }}
    >
      {[n - 2, n - 1, n]
        .filter((k) => k >= 0)
        .map((k) => (
          <motion.div
            key={k}
            className="absolute top-1/2 left-1/2 w-[min(86vw,520px)] border-2 border-[#1b1714] bg-[#fffdf6] p-4 text-[#1b1714] shadow-[10px_12px_0_rgba(0,0,0,0.35)] sm:p-6"
            style={{ x: "-50%", y: "-50%" }}
            initial={still ? false : { scale: 0.05, rotate: -1080 }}
            animate={live || still ? { scale: 1, rotate: Math.round((jitter(k, 6) - 0.5) * 16) } : { scale: 0.05 }}
            transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <p className="display border-b-4 border-double border-current pb-1 text-center text-2xl">The InteractUp Gazette</p>
            <p className="display mt-3 text-4xl sm:text-6xl">{editions[k % editions.length]}</p>
            <div className="mt-3 grid grid-cols-3 gap-3">
              {[0, 1, 2].map((c) => (
                <div key={c} className="space-y-1.5">
                  {[0, 1, 2, 3].map((l) => (
                    <span key={l} className="block h-1.5 bg-current opacity-30" style={{ width: `${r2(70 + jitter(l, c + k) * 30)}%` }} />
                  ))}
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs">An imagined headline, for fun.</p>
          </motion.div>
        ))}
    </div>
  );
}

/* Paper pages (verify, sign in, legal): a typewriter taps out the motto. */
const motto = ["You don't have to be great to start,", "but you have to start to be great."];

function Typewriter({ live, still }: SceneProps) {
  const total = motto.join("").length;
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!live || still) return;
    const t = setTimeout(
      () => {
        setN((v) => (v >= total ? 0 : v + 1));
        if (n === total - 1) play("bell");
      },
      n >= total ? 3500 : 75,
    );
    return () => clearTimeout(t);
  }, [live, still, n, total]);
  const shown = still ? total : n;
  const first = motto[0].slice(0, shown);
  const second = motto[1].slice(0, Math.max(0, shown - motto[0].length));
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-end">
      <motion.div className="mb-[-8px] min-h-40 w-[min(92vw,720px)] -rotate-1 border-2 border-[#1b1714] bg-[#fffdf6] px-5 py-6 text-[#1b1714]" animate={{ y: shown > motto[0].length ? -14 : 0 }}>
        <p className="hand min-h-[1.2em] text-2xl sm:text-4xl">{first}</p>
        <p className="hand min-h-[1.2em] text-2xl sm:text-4xl">{second}</p>
      </motion.div>
      <div className="relative h-20 w-[min(96vw,780px)] rounded-t-2xl bg-on-deep">
        <div className="flex justify-center gap-2 pt-4">
          {Array.from({ length: 14 }, (_, i) => (
            <span key={i} className="size-6 rounded-full border-[3px] border-deep bg-[#fffdf6] transition-transform sm:size-9" style={{ transform: shown && shown % 14 === i ? "translateY(8px)" : "none" }} />
          ))}
        </div>
      </div>
    </div>
  );
}

const scenes: Partial<Record<PaletteName, { hint?: string; wordmark?: boolean; scene: (p: SceneProps) => ReactNode }>> = {
  students: { hint: "Click to throw a plane.", scene: (p) => <Planes {...p} /> },
  colleges: { hint: "Click to stamp it.", scene: (p) => <Stamps {...p} /> },
  partners: { scene: (p) => <Conveyor {...p} />, wordmark: false },
  community: { hint: "Pop a bubble.", scene: (p) => <Bubbles {...p} /> },
  speak: { hint: "Run your cursor along the levels.", wordmark: false, scene: (p) => <Meters {...p} /> },
  circles: { hint: "Click to spin it back.", scene: (p) => <Orbits {...p} /> },
  events: { hint: "Click for confetti.", scene: (p) => <Confetti {...p} /> },
  streaks: { hint: "Click to rebuild the streak.", wordmark: false, scene: (p) => <Blocks {...p} /> },
  launch: { hint: "Click to launch.", scene: (p) => <Rocket {...p} /> },
  impact: { hint: "Click for the next edition.", scene: (p) => <Press {...p} /> },
  paper: { wordmark: false, scene: (p) => <Typewriter {...p} /> },
};

export function FooterScene({ palette }: { palette: PaletteName }) {
  const s = scenes[palette];
  if (!s) return <FooterPile />;
  return (
    <Stage hint={s.hint} wordmark={s.wordmark}>
      {(p) => s.scene(p)}
    </Stage>
  );
}
