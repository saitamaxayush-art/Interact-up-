"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { UserRound } from "lucide-react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const tints = ["#ff5d3a", "#1f5fd6", "#0e8a5f", "#7a3cff", "#e3242b", "#ffa62b"];

function tintFor(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return tints[h % tints.length];
}

type Props = { state: "loading" } | { state: "guest" } | { state: "member"; name: string };

/**
 * The header's profile circle, always one tap from your profile.
 * Members see their initial inside a slowly turning ring; guests see a breathing "sign in" circle.
 * Hovering or focusing it opens a small label so the destination is never a guess.
 */
export function AccountCircle(props: Props) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState(false);
  const instant = { duration: 0 };
  const entrance = reduce ? instant : { type: "spring" as const, stiffness: 300, damping: 15, delay: 0.4 };

  if (props.state === "loading") {
    return <span aria-hidden className="block size-10 rounded-full border-2 border-dashed border-ink/50 bg-paper/70 sm:size-11" />;
  }

  const member = props.state === "member";
  const name = member ? props.name : "";
  const first = name.trim().split(/\s+/)[0] || "Member";
  const initial = (first[0] ?? "M").toUpperCase();
  const tint = member ? tintFor(name) : "#fff5da";
  const href = member ? "/me" : "/login?next=/me";
  const title = member ? `Hi, ${first}` : "Sign in";
  const hint = member ? "Open your profile" : "to see your streak";

  return (
    <motion.div
      className="relative"
      initial={{ scale: 0.3, opacity: 0, rotate: -40 }}
      animate={{ scale: 1, opacity: 1, rotate: 0 }}
      transition={entrance}
    >
      {/* a soft ripple that invites guests, and gives members a one-time welcome pop */}
      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-full border-2"
        style={{ borderColor: member ? tint : "var(--ink)" }}
        initial={{ scale: 1, opacity: 0 }}
        animate={reduce ? { scale: 1, opacity: 0 } : { scale: [1, 1.7], opacity: [0.55, 0] }}
        transition={reduce ? instant : member ? { duration: 1.4, delay: 0.9, ease: "easeOut" } : { duration: 2.4, repeat: Infinity, repeatDelay: 2.2, ease: "easeOut", delay: 1.2 }}
      />
      {/* a turning ring around the circle */}
      <motion.span
        aria-hidden
        className="pointer-events-none absolute -inset-[5px] rounded-full"
        style={
          member
            ? {
                background: `conic-gradient(from 0deg, ${tint}, #ffa62b, #fff5da, ${tint})`,
                WebkitMask: "radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2px))",
                mask: "radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2px))",
              }
            : { border: "2px dashed var(--ink)" }
        }
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ duration: member ? 5 : 16, repeat: Infinity, ease: "linear" }}
      />

      <Link
        href={href}
        data-sound="pop"
        aria-label={member ? `Your profile, signed in as ${name}` : "Sign in to see your profile"}
        onPointerEnter={() => setHover(true)}
        onPointerLeave={() => setHover(false)}
        onFocus={() => setHover(true)}
        onBlur={() => setHover(false)}
        className="group relative block rounded-full outline-offset-4"
      >
        <motion.span
          className="relative grid size-10 place-items-center overflow-hidden rounded-full border-2 border-ink text-paper-ink shadow-[2px_3px_0_rgba(0,0,0,0.3)] sm:size-11"
          style={{ background: tint, color: member ? "#fffdf6" : "var(--paper-ink)" }}
          whileHover={reduce ? undefined : { scale: 1.1, rotate: member ? 6 : -6 }}
          whileTap={reduce ? undefined : { scale: 0.88 }}
          transition={{ type: "spring", stiffness: 420, damping: 18 }}
        >
          {member ? (
            <span className="display text-xl leading-none">{initial}</span>
          ) : (
            <motion.span
              className="grid place-items-center"
              animate={reduce ? undefined : { y: [0, -1.5, 0] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
            >
              <UserRound aria-hidden className="size-5" strokeWidth={2.4} />
            </motion.span>
          )}
          {/* a shine that sweeps across on hover */}
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-white/40"
            animate={hover && !reduce ? { left: "130%" } : { left: "-60%" }}
            transition={{ duration: hover ? 0.55 : 0, ease: "easeOut" }}
          />
        </motion.span>
      </Link>

      {/* the label slides out to the left of the circle */}
      <AnimatePresence>
        {hover && (
          <motion.span
            aria-hidden
            className="pointer-events-none absolute top-1/2 right-full mr-3 origin-right whitespace-nowrap rounded-md border-2 border-ink bg-paper px-3 py-1.5 text-paper-ink shadow-[3px_4px_0_rgba(0,0,0,0.3)]"
            initial={{ opacity: 0, x: 14, scaleX: 0.6, y: "-50%" }}
            animate={{ opacity: 1, x: 0, scaleX: 1, y: "-50%" }}
            exit={{ opacity: 0, x: 10, scaleX: 0.7, y: "-50%" }}
            transition={reduce ? instant : { type: "spring", stiffness: 380, damping: 24 }}
          >
            <span className="display block text-base leading-none">{title}</span>
            <span className="hand block text-sm leading-tight opacity-80">{hint}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
