"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, useState } from "react";
import { nav, paletteSwatch } from "@/lib/site";

function routeInfo(path: string) {
  const match = nav.find((n) => path === n.href || path.startsWith(`${n.href}/`));
  if (match) return { label: match.label, ...paletteSwatch[match.palette] };
  if (path === "/") return { label: "InteractUp", ...paletteSwatch.home };
  return { label: "", ...paletteSwatch.paper };
}

/**
 * On every client-side navigation a curtain in the destination's colour lifts off the new page,
 * carrying its name. Skipped on first load and with reduced motion.
 */
export function RouteCurtain() {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const prev = useRef(pathname);
  const [show, setShow] = useState<{ key: string; label: string; field: string; ink: string } | null>(null);

  useLayoutEffect(() => {
    if (prev.current === pathname) return;
    prev.current = pathname;
    if (reduce) return;
    // Layout effect so the curtain is up before the browser paints the new page.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShow({ key: pathname, ...routeInfo(pathname) });
  }, [pathname, reduce]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key={show.key}
          aria-hidden
          className="pointer-events-none fixed inset-0 z-[120] flex items-center justify-center"
          style={{ background: show.field, color: show.ink }}
          initial={{ clipPath: "ellipse(150% 150% at 50% 0%)" }}
          animate={{ clipPath: "ellipse(150% 0% at 50% 0%)" }}
          transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1], delay: 0.25 }}
          onAnimationComplete={() => setShow(null)}
        >
          <motion.span
            className="display text-[18vw] sm:text-[12vw]"
            initial={{ y: 0, rotate: -3 }}
            animate={{ y: "-30vh", rotate: 3 }}
            transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1], delay: 0.15 }}
          >
            {show.label}
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
