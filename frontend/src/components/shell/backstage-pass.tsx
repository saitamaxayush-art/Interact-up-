"use client";

import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { nav, paletteSwatch } from "@/lib/site";
import { useScrollLock } from "@/components/motion/smooth-scroll";
import { play } from "@/lib/sound";

const groups = [
  { id: "doors", title: "Pick your door" },
  { id: "do", title: "Do something now" },
  { id: "about", title: "About" },
] as const;

/**
 * The menu is a backstage pass hanging on a lanyard. Click it, or pull it down, to open.
 * Each row carries a swatch of the page's own colour so you can see where you are going.
 */
export function BackstagePass() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useScrollLock(open);
  // How far the pass is being pulled. Only the cord grows, so it never comes away from the top edge.
  const pull = useMotionValue(0);
  const cord = useTransform(pull, (v) => 44 + v);
  const pulled = useRef(false);

  // Close when the route changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const first = panel.current?.querySelector<HTMLElement>("a,button");
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
      if (e.key === "Tab" && panel.current) {
        const items = Array.from(panel.current.querySelectorAll<HTMLElement>("a,button"));
        const f = items[0];
        const l = items[items.length - 1];
        if (e.shiftKey && document.activeElement === f) {
          e.preventDefault();
          l.focus();
        } else if (!e.shiftKey && document.activeElement === l) {
          e.preventDefault();
          f.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <motion.button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls="site-menu"
        data-sound="pop"
        onPointerDown={() => (pulled.current = false)}
        onClick={() => {
          if (!pulled.current) setOpen((v) => !v);
        }}
        onPan={(_, info) => {
          if (reduce) return;
          if (Math.abs(info.offset.y) > 6) pulled.current = true;
          pull.set(Math.max(0, Math.min(120, info.offset.y * 0.75)));
        }}
        onPanEnd={() => {
          if (pull.get() > 30) {
            play("stretch");
            setOpen(true);
          }
          animate(pull, 0, { type: "spring", stiffness: 420, damping: 13 });
        }}
        className="group relative flex w-[88px] origin-top cursor-grab flex-col items-center active:cursor-grabbing sm:w-[104px]"
        style={{ touchAction: "none" }}
        animate={reduce ? undefined : { rotate: [-2, 2, -2] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        {/* lanyard: a printed strap with a dark edge and a cream halo, readable on every page colour */}
        <motion.span aria-hidden className="lanyard relative block w-[22px] overflow-hidden" style={{ height: cord }} />
        {/* metal clip */}
        <span aria-hidden className="relative -mt-px flex flex-col items-center">
          <span className="h-2.5 w-8 rounded-sm border-2 border-[#1b1714] bg-[#d9d4c7] shadow-[0_0_0_2px_#fffdf6]" />
          <span className="h-2 w-3 border-x-2 border-[#1b1714] bg-[#b9b3a4]" />
        </span>
        {/* the pass */}
        <span
          aria-hidden
          className="relative -mt-px flex w-full flex-col items-center rounded-md border-2 border-[#1b1714] bg-[#fffdf6] px-2 pt-2.5 pb-2 text-[#1b1714] shadow-[3px_4px_0_rgba(0,0,0,0.3)]"
        >
          <span className="mb-1.5 h-1.5 w-8 rounded-sm bg-[#1b1714]/80" />
          <span className="display text-[0.95rem] leading-none sm:text-lg">{open ? "Close" : "Backstage"}</span>
          <span className="display text-[0.95rem] leading-none text-[#c41a22] sm:text-lg">pass</span>
          <span className="hand mt-1 text-[0.8rem] leading-none opacity-75">{open ? "tap to close" : "pull me"}</span>
        </span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="scrim"
              className="fixed inset-0 z-[60] bg-[#1b1714]/50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              aria-hidden
            />
            <motion.div
              key="panel"
              id="site-menu"
              ref={panel}
              role="dialog"
              aria-modal="true"
              aria-label="Site menu"
              data-lenis-prevent
              className="fixed top-3 right-3 left-3 z-[70] max-h-[calc(100svh-1.5rem)] origin-top-right overflow-y-auto rounded-xl border-2 border-[#1b1714] bg-[#fffdf6] p-5 text-[#1b1714] shadow-[8px_10px_0_rgba(0,0,0,0.3)] sm:left-auto sm:w-[480px] sm:p-6"
              initial={reduce ? { opacity: 0 } : { y: "-110%", rotate: -6 }}
              animate={reduce ? { opacity: 1 } : { y: 0, rotate: 0 }}
              exit={reduce ? { opacity: 0 } : { y: "-110%", rotate: 4 }}
              transition={{ type: "spring", stiffness: 210, damping: 22 }}
            >
              <div className="mb-3 flex items-center justify-between">
                <p className="hand text-xl">Where to?</p>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    trigger.current?.focus();
                  }}
                  className="grid size-10 place-items-center rounded-md border-2 border-[#1b1714] hover:bg-[#1b1714] hover:text-[#fffdf6]"
                >
                  <X aria-hidden className="size-5" />
                  <span className="sr-only">Close menu</span>
                </button>
              </div>
              <nav aria-label="Main">
                {groups.map((g) => (
                  <div key={g.id} className="mb-4">
                    <p className="mb-1 text-sm font-semibold opacity-70">{g.title}</p>
                    <ul>
                      {nav
                        .filter((n) => n.group === g.id)
                        .map((n, i) => {
                          const active = pathname === n.href;
                          const sw = paletteSwatch[n.palette];
                          return (
                            <motion.li
                              key={n.href}
                              initial={reduce ? false : { x: 30, opacity: 0 }}
                              animate={{ x: 0, opacity: 1 }}
                              transition={{ delay: 0.12 + i * 0.04 }}
                              className="border-b-2 border-dotted border-[#1b1714]/40"
                            >
                              <Link
                                href={n.href}
                                aria-current={active ? "page" : undefined}
                                className="group/row flex items-center justify-between gap-3 py-2"
                              >
                                <span>
                                  <span className={`display block text-[2rem] transition-transform group-hover/row:translate-x-2 sm:text-[2.5rem] ${active ? "underline decoration-4 underline-offset-4" : ""}`}>
                                    {n.label}
                                  </span>
                                  <span className="block text-sm opacity-75">{n.hint}</span>
                                </span>
                                <span
                                  aria-hidden
                                  className="grid size-9 shrink-0 place-items-center rounded-md border-2 border-[#1b1714] transition-transform group-hover/row:rotate-12"
                                  style={{ background: sw.field }}
                                >
                                  <span className="size-3 rounded-sm" style={{ background: sw.ink }} />
                                </span>
                              </Link>
                            </motion.li>
                          );
                        })}
                    </ul>
                  </div>
                ))}
                <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-sm">
                  <Link href="/login" className="font-semibold underline underline-offset-4">
                    Member sign in
                  </Link>
                  <Link href="/verify" className="underline underline-offset-4">
                    Verify a certificate
                  </Link>
                </div>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
