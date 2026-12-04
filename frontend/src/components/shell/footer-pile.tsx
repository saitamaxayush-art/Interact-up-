"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { play } from "@/lib/sound";
import { MicSticker, NameBadge, StarBadge, StreakBadge, TicketStub, UmmBubble } from "@/components/art/stickers";

type Item = { key: string; w: number; h: number; shape: "circle" | "box"; node: ReactNode; mobile?: boolean };

const items: Item[] = [
  { key: "mic", w: 150, h: 150, shape: "circle", node: <MicSticker className="size-full" />, mobile: true },
  { key: "star", w: 130, h: 130, shape: "circle", node: <StarBadge className="size-full" bg="#1f5fd6" />, mobile: true },
  { key: "streak", w: 140, h: 140, shape: "circle", node: <StreakBadge className="size-full" />, mobile: true },
  { key: "badge", w: 190, h: 135, shape: "box", node: <NameBadge className="size-full" label="Debate night" /> },
  { key: "ticket", w: 220, h: 102, shape: "box", node: <TicketStub className="size-full" bg="#0e8a5f" /> },
  { key: "umm", w: 170, h: 131, shape: "box", node: <UmmBubble className="size-full" /> },
  { key: "mic2", w: 120, h: 120, shape: "circle", node: <MicSticker className="size-full" bg="#ff6a3d" label="FIRST TALK  •  YOU DID IT  •  " /> },
  { key: "star2", w: 115, h: 115, shape: "circle", node: <StarBadge className="size-full" bg="#e3242b" label="CROWD CHEERED" /> },
];

/**
 * A pile of stickers that drops into the footer when it scrolls into view.
 * Mouse users can grab and throw them. Purely decorative, hidden from assistive tech.
 */
export function FooterPile() {
  const box = useRef<HTMLDivElement>(null);
  const els = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    const container = box.current;
    if (!container) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // No physics: the stickers are already lying in a heap along the floor.
      const W = container.clientWidth;
      const H = container.clientHeight;
      const scale = W < 640 ? 0.6 : 1;
      let x = 8;
      items.forEach((it, idx) => {
        const el = els.current[it.key];
        if (!el) return;
        const w = it.w * scale;
        const h = it.h * scale;
        if (x + w > W) {
          el.style.display = "none";
          return;
        }
        el.style.width = `${w}px`;
        el.style.height = `${h}px`;
        el.style.display = "block";
        el.style.transform = `translate(${x}px, ${H - h - 6}px) rotate(${idx % 2 ? 8 : -6}deg)`;
        x += w * 0.82;
      });
      return;
    }
    let cleanup = () => {};
    let started = false;

    const start = async () => {
      started = true;
      const Matter = (await import("matter-js")).default;
      const { Engine, Bodies, Composite, Runner, Mouse, MouseConstraint, Body, Events } = Matter;
      const W = container.clientWidth;
      const H = container.clientHeight;
      const small = W < 640;
      const scale = small ? 0.7 : 1;
      const engine = Engine.create({ gravity: { x: 0, y: 1.1 } });
      const wall = { isStatic: true, render: { visible: false } };
      const walls = [
        Bodies.rectangle(W / 2, H + 40, W * 2, 80, wall),
        Bodies.rectangle(-40, H / 2, 80, H * 4, wall),
        Bodies.rectangle(W + 40, H / 2, 80, H * 4, wall),
      ];
      const active = items.filter((i) => !small || i.mobile || W > 420);
      const bodies = active.map((it, idx) => {
        const x = ((idx + 0.5) / active.length) * W;
        const y = -150 - idx * 120;
        const opts = { restitution: 0.45, friction: 0.3, frictionAir: 0.012, angle: (idx % 2 ? 1 : -1) * 0.3 };
        const b =
          it.shape === "circle"
            ? Bodies.circle(x, y, (it.w * scale) / 2, opts)
            : Bodies.rectangle(x, y, it.w * scale, it.h * scale, { ...opts, chamfer: { radius: 14 } });
        return { it, b };
      });
      Composite.add(engine.world, [...walls, ...bodies.map((b) => b.b)]);

      for (const { it } of bodies) {
        const el = els.current[it.key];
        if (el) {
          el.style.width = `${it.w * scale}px`;
          el.style.height = `${it.h * scale}px`;
          el.style.display = "block";
        }
      }

      let mc: ReturnType<typeof MouseConstraint.create> | null = null;
      if (window.matchMedia("(pointer: fine)").matches) {
        const mouse = Mouse.create(container);
        // Matter blocks page scrolling on wheel by default; give the wheel back to the page.
        const m = mouse as unknown as { mousewheel: EventListener };
        container.removeEventListener("wheel", m.mousewheel);
        container.removeEventListener("mousewheel", m.mousewheel);
        container.removeEventListener("DOMMouseScroll", m.mousewheel);
        mc = MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.2, render: { visible: false } } });
        Composite.add(engine.world, mc);
      }

      // Stickers knock as they land, louder the harder they hit.
      Events.on(engine, "collisionStart", (e) => {
        for (const { bodyA, bodyB } of e.pairs) {
          const speed = Math.hypot(bodyA.velocity.x - bodyB.velocity.x, bodyA.velocity.y - bodyB.velocity.y);
          if (speed > 6) play("thud", speed / 18);
        }
      });
      const runner = Runner.create();
      Runner.run(runner, engine);
      let raf = 0;
      const tick = () => {
        for (const { it, b } of bodies) {
          const el = els.current[it.key];
          if (!el) continue;
          if (b.position.y > H + 400) Body.setPosition(b, { x: W / 2, y: -100 });
          el.style.transform = `translate(${b.position.x - (it.w * scale) / 2}px, ${b.position.y - (it.h * scale) / 2}px) rotate(${b.angle}rad)`;
        }
        raf = requestAnimationFrame(tick);
      };
      tick();
      cleanup = () => {
        cancelAnimationFrame(raf);
        Runner.stop(runner);
        if (mc) Composite.remove(engine.world, mc);
        Engine.clear(engine);
      };
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !started) {
          start();
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(container);
    return () => {
      io.disconnect();
      cleanup();
    };
  }, []);

  return (
    <div ref={box} aria-hidden className="relative h-[300px] w-full cursor-grab overflow-hidden select-none sm:h-[380px]">
      {/* The wordmark the pile lands on, like SweetTape's tape rolls heaped on their name. */}
      <p className="display pointer-events-none absolute inset-x-0 -bottom-[0.12em] text-center text-[23vw] leading-none whitespace-nowrap opacity-[0.16]">
        InteractUp
      </p>
      <p className="hand pointer-events-none absolute top-4 right-4 hidden -rotate-3 text-2xl opacity-90 sm:right-8 motion-safe:[@media(pointer:fine)]:block">
        Grab one. Throw it.
      </p>
      {items.map((it) => (
        <div
          key={it.key}
          ref={(el) => {
            els.current[it.key] = el;
          }}
          className="absolute top-0 left-0 hidden drop-shadow-[0_8px_10px_rgba(0,0,0,0.3)] will-change-transform"
        >
          {it.node}
        </div>
      ))}
    </div>
  );
}
