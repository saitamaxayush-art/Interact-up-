"use client";

// The Students footer: paper planes cross the sky in both directions. When two paths meet they
// crash and fall under real physics (see plane-sim). A click throws a plane through that spot.
import { useEffect, useRef } from "react";
import { CENTRE, TILT, makePlane, step, type Hit, type Plane, type World } from "@/lib/plane-sim";
import { play } from "@/lib/sound";

const STEP = 1 / 120;
const REST_FOR = 2.4;
const FADE = 0.9;
const MAX_PLANES = 14;
const INK = "#1b1714";
const CREAM = "#fffdf6";

type Scrap = { x: number; y: number; vx: number; vy: number; angle: number; spin: number; color: string; size: number; life: number };
type Ring = { x: number; y: number; age: number; size: number };

export function PaperPlanes({ live }: { live: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const sim = useRef<{ world: World; scraps: Scrap[]; rings: Ring[]; queue: number[] } | null>(null);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx || !live) return;
    const state = (sim.current ??= { world: { width: 0, height: 0, planes: [], nextId: 1 }, scraps: [], rings: [], queue: [] });
    const { world } = state;
    let colors: string[] = [];
    const wing = new Path2D("M2 28 L98 2 L58 58 L46 38 Z");
    const top = new Path2D("M46 38 L98 2 L2 28 Z");
    const fold = new Path2D("M46 38 L98 2 L50 52 Z");

    const fit = () => {
      const box = el.getBoundingClientRect();
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      el.width = Math.round(box.width * ratio);
      el.height = Math.round(box.height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      world.width = box.width;
      world.height = box.height;
      const css = getComputedStyle(el);
      colors = ["--accent", "--pop", "--on-deep"].map((v) => css.getPropertyValue(v).trim() || CREAM);
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(el);

    const small = () => world.width < 640;

    // One ambient plane, entering from either side on its own gently waving glide path.
    const launch = (lead = 0) => {
      const dir = Math.random() < 0.5 ? 1 : -1;
      const size = (small() ? 58 : 92) * (0.85 + Math.random() * 0.3);
      const base = world.height * (0.16 + Math.random() * 0.46);
      const swing = 12 + Math.random() * 30;
      const length = 90 + Math.random() * 80;
      const phase = Math.random() * Math.PI * 2;
      const start = dir === 1 ? -size - lead : world.width + size + lead;
      makePlane(world, {
        dir,
        size,
        x: start,
        speed: (small() ? 80 : 125) + Math.random() * 70,
        color: Math.floor(Math.random() * 3),
        path: (x) => base + swing * Math.sin(x / length + phase),
      });
    };
    const flock = () => (small() ? 3 : 5);
    if (!world.planes.length && !state.queue.length) for (let i = 0; i < flock(); i++) launch(i * (small() ? 70 : 150));

    const crash = (h: Hit) => {
      const power = Math.min(1, 0.25 + h.force / 500);
      state.rings.push({ x: h.x, y: h.y, age: 0, size: 26 + power * 34 });
      for (let i = 0; i < 7 + Math.round(power * 9); i++) {
        const a = Math.random() * Math.PI * 2;
        const v = 60 + Math.random() * 260 * power;
        state.scraps.push({ x: h.x, y: h.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70, angle: a, spin: (Math.random() - 0.5) * 18, color: i % 3 === 0 ? CREAM : colors[h.colors[i % 2]], size: 3 + Math.random() * 6, life: 1.1 + Math.random() * 0.9 });
      }
      play("thud", h.thrown ? power : power * 0.45);
    };

    const advance = (dt: number) => {
      for (const hit of step(world, dt)) crash(hit);
      for (const s of state.scraps) {
        const drag = 1 + 2.6 * dt; // confetti-light: the air stops it quickly
        s.vx /= drag;
        s.vy = (s.vy + 520 * dt) / drag;
        s.x = s.x + s.vx * dt + Math.sin(s.angle) * 18 * dt;
        s.y = Math.min(world.height - 4, s.y + s.vy * dt);
        if (s.y < world.height - 4) s.angle += s.spin * dt;
        s.life -= dt;
      }
      state.scraps = state.scraps.filter((s) => s.life > 0);
      for (const r of state.rings) r.age += dt;
      state.rings = state.rings.filter((r) => r.age < 0.45);
      world.planes = world.planes.filter((p) => {
        const gone = p.mode === "fly" ? (p.dir === 1 ? p.x > world.width + p.size * 2 : p.x < -p.size * 2) : p.mode === "rest" && p.age > REST_FOR + FADE;
        // Every ambient plane that leaves the sky is replaced a moment later.
        if (gone && !p.thrown) state.queue.push(0.6 + Math.random() * 1.4);
        return !gone;
      });
      state.queue = state.queue.map((t) => t - dt);
      const due = state.queue.filter((t) => t <= 0).length;
      state.queue = state.queue.filter((t) => t > 0);
      for (let i = 0; i < due; i++) launch();
    };

    const drawPlane = (p: Plane) => {
      const alpha = p.mode === "rest" ? 1 - Math.max(0, p.age - REST_FOR) / FADE : 1;
      if (p.trail.length > 1) {
        ctx.save();
        ctx.strokeStyle = colors[2];
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 7]);
        for (let i = 1; i < p.trail.length; i++) {
          ctx.globalAlpha = 0.4 * (i / p.trail.length) * alpha;
          ctx.beginPath();
          ctx.moveTo(p.trail[i - 1].x, p.trail[i - 1].y);
          ctx.lineTo(p.trail[i].x, p.trail[i].y);
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.scale(p.size / 100, (p.size / 100) * p.dir);
      ctx.rotate(TILT);
      ctx.translate(-CENTRE.x, -CENTRE.y);
      ctx.shadowColor = "rgba(0,0,0,0.3)";
      ctx.shadowBlur = 9;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = colors[p.color];
      ctx.fill(wing);
      ctx.shadowColor = "transparent";
      ctx.fillStyle = CREAM;
      ctx.fill(top);
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      ctx.fill(fold);
      if (p.mode !== "fly") {
        // A crease where it was hit.
        ctx.strokeStyle = INK;
        ctx.globalAlpha *= 0.45;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(64, 14);
        ctx.lineTo(60, 25);
        ctx.lineTo(68, 28);
        ctx.lineTo(61, 40);
        ctx.stroke();
      }
      ctx.restore();
    };

    const draw = () => {
      ctx.clearRect(0, 0, world.width, world.height);
      // Shadows on the floor tighten and darken as a plane comes down.
      for (const p of world.planes) {
        const near = Math.max(0, 1 - (world.height - p.y) / world.height);
        ctx.fillStyle = `rgba(0,0,0,${0.2 * near * (p.mode === "rest" ? Math.max(0, 1 - Math.max(0, p.age - REST_FOR) / FADE) : 1)})`;
        ctx.beginPath();
        ctx.ellipse(p.x, world.height - 5, p.size * (0.55 - 0.2 * near), 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      world.planes.forEach(drawPlane);
      for (const s of state.scraps) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, s.life * 2);
        ctx.translate(s.x, s.y);
        ctx.rotate(s.angle);
        ctx.scale(1, Math.abs(Math.cos(s.angle * 1.7)) * 0.8 + 0.2);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.moveTo(-s.size, -s.size * 0.6);
        ctx.lineTo(s.size, 0);
        ctx.lineTo(-s.size * 0.3, s.size * 0.8);
        ctx.fill();
        ctx.restore();
      }
      for (const r of state.rings) {
        const t = r.age / 0.45;
        const out = 1 - (1 - t) ** 3;
        ctx.save();
        ctx.globalAlpha = 1 - t;
        ctx.strokeStyle = CREAM;
        ctx.lineWidth = 4 * (1 - t) + 1;
        ctx.lineCap = "round";
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * Math.PI * 2 + 0.3;
          ctx.beginPath();
          ctx.moveTo(r.x + Math.cos(a) * r.size * out * 0.55, r.y + Math.sin(a) * r.size * out * 0.55);
          ctx.lineTo(r.x + Math.cos(a) * r.size * out, r.y + Math.sin(a) * r.size * out);
          ctx.stroke();
        }
        ctx.restore();
      }
    };

    let raf = 0;
    let last = performance.now();
    let owed = 0;
    const frame = (now: number) => {
      // A long gap (hidden tab, slow device) is not replayed.
      owed += Math.min(0.05, (now - last) / 1000);
      last = now;
      while (owed >= STEP) {
        advance(STEP);
        owed -= STEP;
      }
      for (const p of world.planes) {
        if (p.mode !== "fly") p.trail.shift();
        else {
          const tail = { x: p.x - Math.cos(p.angle) * p.size * 0.5, y: p.y - Math.sin(p.angle) * p.size * 0.5 };
          const prev = p.trail.at(-1);
          if (!prev || Math.hypot(tail.x - prev.x, tail.y - prev.y) > 9) p.trail.push(tail);
          if (p.trail.length > 16) p.trail.shift();
        }
      }
      draw();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    // Thrown from the far side, arcing up through the spot that was clicked.
    const toss = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      const x = e.clientX - box.left;
      const y = e.clientY - box.top;
      const dir = x > box.width / 2 ? 1 : -1;
      const size = small() ? 72 : 118;
      play("flick");
      if (world.planes.length >= MAX_PLANES) {
        const old = world.planes.findIndex((p) => p.thrown);
        if (old >= 0) world.planes.splice(old, 1);
      }
      makePlane(world, {
        dir,
        size,
        x: dir === 1 ? -size * 0.4 : box.width + size * 0.4,
        speed: Math.max(430, box.width * 0.7),
        color: world.nextId % 3,
        thrown: true,
        path: (at) => y + 110 * ((at - x) / box.width) ** 2,
      });
    };
    el.addEventListener("pointerdown", toss);

    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
      el.removeEventListener("pointerdown", toss);
    };
  }, [live]);

  return <canvas ref={canvas} className="absolute inset-0 size-full cursor-crosshair touch-manipulation" />;
}
