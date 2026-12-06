"use client";

import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { nav, paletteSwatch } from "@/lib/site";
import { play } from "@/lib/sound";
import { MicSticker, StarBadge, TicketStub } from "@/components/art/stickers";
import { jitter } from "@/components/motion/kinetic-title";

function routeInfo(path: string) {
  const match = nav.find((n) => path === n.href || path.startsWith(`${n.href}/`));
  if (match) return { label: match.label, line: match.hint, ...paletteSwatch[match.palette] };
  if (path === "/") return { label: "InteractUp", line: "Back to the top", ...paletteSwatch.home };
  if (path.startsWith("/verify")) return { label: "Certificates", line: "Yours, and checking any ID", ...paletteSwatch.paper };
  if (path === "/me") return { label: "Your profile", line: "Badges, streak and scores", ...paletteSwatch.streaks };
  return { label: "InteractUp", line: "One moment", ...paletteSwatch.paper };
}

type Show = { id: number; phase: "closing" | "opening"; path: string; ox: number };

const PANELS = 6;
const ease = [0.76, 0, 0.24, 1] as const;

const props = [
  { node: <MicSticker className="w-full" bg="#c41a22" />, cls: "top-[14%] left-[10%] w-[18vw] sm:w-[11vw]", r: -18 },
  { node: <StarBadge className="w-full" bg="#1f5fd6" label="UP NEXT" />, cls: "top-[18%] right-[9%] w-[19vw] sm:w-[12vw]", r: 16 },
  { node: <TicketStub className="w-full" bg="#3d0610" fg="#fff5da" label="ENTER" />, cls: "bottom-[15%] left-[30%] w-[40vw] sm:left-[40%] sm:w-[20vw]", r: -7 },
];

/**
 * A stage curtain between pages. Pressing a link drops pleated panels in the next page's colour,
 * the page's name is thrown up on them letter by letter with its props, then the panels fly out
 * to reveal the new page. Skipped entirely with reduced motion.
 */
export function RouteCurtain() {
  const pathname = usePathname();
  const router = useRouter();
  const reduce = useReducedMotion();
  const prev = useRef(pathname);
  const pending = useRef(false);
  const counter = useRef(0);
  const [show, setShow] = useState<Show | null>(null);

  const leave = useCallback(
    (href: string, ox = 50) => {
      if (pending.current) return;
      pending.current = true;
      const path = new URL(href, window.location.href).pathname;
      play("curtain");
      setShow({ id: ++counter.current, phase: "closing", path, ox });
      window.setTimeout(() => router.push(href), 660);
    },
    [router],
  );

  useEffect(() => {
    if (reduce) return;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;
      if (url.pathname.startsWith("/api") || url.pathname.startsWith("/auth")) return;
      // Hold the navigation until the curtain is down. Next's Link leaves prevented clicks alone.
      e.preventDefault();
      leave(url.pathname + url.search + url.hash, (e.clientX / window.innerWidth) * 100);
    };
    const onGo = (e: Event) => {
      const href = (e as CustomEvent<string>).detail;
      if (new URL(href, window.location.href).pathname === window.location.pathname) return;
      e.preventDefault();
      leave(href);
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("iu:go", onGo);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("iu:go", onGo);
    };
  }, [reduce, leave]);

  // The new page is in: lift the curtain. Also covers back and forward buttons.
  useLayoutEffect(() => {
    if (prev.current === pathname) return;
    prev.current = pathname;
    if (reduce) return;
    const id = pending.current ? counter.current : ++counter.current;
    pending.current = false;
    setShow((s) => ({ id, phase: "opening", path: pathname, ox: s?.ox ?? 50 }));
    play("reveal");
  }, [pathname, reduce]);

  // Take the curtain away once it has lifted, and never leave it stuck if a navigation stalls.
  useEffect(() => {
    if (!show) return;
    const t = window.setTimeout(
      () => {
        pending.current = false;
        setShow(null);
      },
      show.phase === "opening" ? 1300 : 6000,
    );
    return () => window.clearTimeout(t);
  }, [show]);

  if (!show) return null;
  const info = routeInfo(show.path);
  const opening = show.phase === "opening";
  const from = Math.min(PANELS - 1, Math.max(0, Math.floor((show.ox / 100) * PANELS)));

  return (
    <div key={show.id} aria-hidden className={`fixed inset-0 z-[120] overflow-hidden ${opening ? "pointer-events-none" : ""}`}>
      {/* A cream under-curtain leads, the page colour follows: it gives the drop some depth. */}
      {[0, 1].map((layer) =>
        Array.from({ length: PANELS }, (_, i) => {
          const lag = Math.abs(i - from) * 0.045;
          return (
            <motion.div
              key={`${layer}-${i}`}
              className="absolute top-0 h-full"
              style={{ left: `${(i / PANELS) * 100}%`, width: `calc(${100 / PANELS}% + 1px)`, zIndex: layer }}
              initial={{ y: opening ? "0%" : "-118%" }}
              animate={{ y: opening ? "-125%" : "0%" }}
              transition={{ duration: opening ? 0.7 : 0.46, ease, delay: opening ? 0.22 + lag + (1 - layer) * 0.09 : lag * 0.6 + layer * 0.08 }}
            >
              <div
                className="h-full w-full"
                style={{
                  background: layer
                    ? `linear-gradient(90deg, color-mix(in srgb, ${info.field} 78%, #000) 0%, ${info.field} 34%, color-mix(in srgb, ${info.field} 88%, #fff) 55%, ${info.field} 74%, color-mix(in srgb, ${info.field} 80%, #000) 100%)`
                    : "#fffdf6",
                }}
              />
              {/* scalloped hem */}
              <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="absolute top-full left-0 h-10 w-full">
                <path d="M0 0 H100 C 88 52, 12 52, 0 0Z" fill={layer ? info.field : "#fffdf6"} />
              </svg>
            </motion.div>
          );
        }),
      )}

      <motion.div
        className="absolute inset-0 z-10 flex flex-col items-center justify-center px-4 text-center"
        style={{ color: info.ink }}
        initial={{ y: 0 }}
        animate={{ y: opening ? "-120%" : "0%" }}
        transition={{ duration: 0.62, ease, delay: opening ? 0.2 : 0 }}
      >
        <p className="display flex flex-wrap justify-center text-[17vw] sm:text-[11vw]">
          {info.label.split("").map((ch, i) => (
            <motion.span
              key={i}
              className="inline-block whitespace-pre"
              initial={opening ? false : { y: "70%", scale: 0.4, opacity: 0, rotate: (jitter(i, 5) - 0.5) * 70 }}
              animate={{ y: "0%", scale: 1, opacity: 1, rotate: (jitter(i, 9) - 0.5) * 9 }}
              transition={{ type: "spring", stiffness: 430, damping: 17, delay: 0.2 + i * 0.022 }}
            >
              {ch}
            </motion.span>
          ))}
        </p>
        <motion.p className="hand mt-2 text-2xl sm:text-4xl" initial={opening ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.42 }}>
          {info.line}
        </motion.p>
        {props.map((p, i) => (
          <div key={i} className={`absolute ${p.cls}`}>
            <motion.div
              className="drop-shadow-[0_12px_14px_rgba(0,0,0,0.3)]"
              initial={opening ? false : { scale: 0, rotate: p.r - 160 }}
              animate={{ scale: 1, rotate: p.r }}
              transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.28 + i * 0.07 }}
            >
              {p.node}
            </motion.div>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
