"use client";

import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Mic, Search } from "lucide-react";
import { Logo } from "@/components/art/stickers";
import { Magnetic } from "@/components/motion/primitives";
import { BackstagePass } from "./backstage-pass";

/** Header objects each carry their own paper edge, so they stay legible over any band of colour. */
export function SiteHeader({ hideBooth = false, account }: { hideBooth?: boolean; account?: ReactNode }) {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const reduce = useReducedMotion();
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > 240 && y > prev + 4 ? true : y < prev - 4 ? false : hidden);
  });

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
      <div className="flex items-start gap-2 px-3 pt-3 sm:gap-3 sm:px-6 sm:pt-4">
        {/* Logo, search and booth slide away on scroll down and return on scroll up. */}
        <motion.div
          className="flex min-w-0 flex-1 items-start justify-between gap-3"
          animate={{ y: hidden && !reduce ? -140 : 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 30 }}
        >
          <Link href="/" className="pointer-events-auto block w-[112px] drop-shadow-[0_2px_0_var(--paper)] sm:w-[140px]" aria-label="InteractUp home">
            <Logo className="w-full text-ink" />
          </Link>
          <div className="pointer-events-auto flex items-start gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("iu:command"))}
              className="mt-1 hidden h-11 items-center gap-2 rounded-md border-2 border-ink bg-paper px-3 text-sm font-semibold text-paper-ink sm:flex"
            >
              <Search aria-hidden className="size-4" />
              Search
              <kbd className="rounded border border-current/40 px-1 text-xs opacity-70">Ctrl K</kbd>
            </button>
            {!hideBooth && (
              <Magnetic className="mt-1">
                <Link href="/speak" className="btn !px-3 !py-2.5 text-base whitespace-nowrap ring-2 ring-paper sm:!px-4">
                  <Mic aria-hidden className="size-4" />
                  <span className="sm:hidden">Booth</span>
                  <span className="hidden sm:inline">Try the booth</span>
                </Link>
              </Magnetic>
            )}
          </div>
        </motion.div>
        {/* The profile circle stays put like the pass, so your profile (or sign in) is always one tap away. */}
        {account && <div className="pointer-events-auto mt-1 shrink-0">{account}</div>}
        {/* The menu pass stays hanging at all times, so it can always be pulled. */}
        <div className="pointer-events-auto -mt-3 shrink-0 sm:-mt-4">
          <BackstagePass />
        </div>
      </div>
    </header>
  );
}
