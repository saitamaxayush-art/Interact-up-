"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import type { EventKind, InteractEvent } from "@/lib/types";
import { dayNum, monthShort, time } from "@/lib/format";

const filters: { id: EventKind | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "competition", label: "Competitions" },
  { id: "workshop", label: "Workshops" },
  { id: "challenge", label: "Challenges" },
  { id: "meetup", label: "Meetups" },
];

/** SweetTape-style news board: a big filter list on the left, cards that reshuffle on the right. */
export function EventBoard({ events }: { events: InteractEvent[] }) {
  const [filter, setFilter] = useState<EventKind | "all">("all");
  const shown = filter === "all" ? events : events.filter((e) => e.kind === filter);
  const count = (id: EventKind | "all") => (id === "all" ? events.length : events.filter((e) => e.kind === id).length);

  return (
    <div className="grid gap-10 lg:grid-cols-[300px_1fr]">
      <LayoutGroup>
        <div role="group" aria-label="Filter events" className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:gap-0 lg:overflow-visible">
          {filters.map((f) => {
            const active = filter === f.id;
            return (
              <button
                data-sound="note"
                data-step={filters.indexOf(f)}
                key={f.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(f.id)}
                className={`relative shrink-0 border-ink/40 px-3 py-2 text-left lg:border-b-2 lg:border-dotted lg:px-0 lg:py-3 ${active ? "" : "opacity-55 hover:opacity-90"}`}
              >
                <span className="display text-3xl lg:text-5xl">{f.label}</span>
                <sup className="ml-1 text-sm font-bold tabular-nums">({count(f.id)})</sup>
                {active && <motion.span layoutId="filter-mark" className="absolute inset-x-0 bottom-0 h-1 bg-ink lg:-left-5 lg:top-1/2 lg:bottom-auto lg:h-3 lg:w-3 lg:-translate-y-1/2 lg:rounded-sm" />}
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      <motion.ul layout className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3" aria-live="polite">
        <AnimatePresence mode="popLayout">
          {shown.map((e, i) => (
            <motion.li
              key={e.id}
              layout
              initial={{ opacity: 0, scale: 0.85, rotate: -4 }}
              animate={{ opacity: 1, scale: 1, rotate: i % 2 ? 1 : -1 }}
              exit={{ opacity: 0, scale: 0.85, rotate: 6 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
            >
              <Link href={`/events/${e.slug}`} className="card group flex h-full flex-col p-5 transition-transform hover:-translate-y-1 hover:rotate-0">
                <span className="text-sm font-semibold opacity-80">
                  {e.format === "Online" ? "Online" : e.city}, {time(e.startsAt)}
                </span>
                <span className="display-soft mt-3 text-2xl leading-tight">{e.title}</span>
                <span className="mt-2 flex-1 opacity-90">{e.summary}</span>
                <span className="mt-6 flex items-end justify-between">
                  <span className="display text-7xl leading-none tabular-nums">{dayNum(e.startsAt)}</span>
                  <span className="text-right text-sm font-semibold">
                    {monthShort(e.startsAt)}
                    {e.sample && <span className="block font-normal opacity-75">Sample listing</span>}
                  </span>
                </span>
              </Link>
            </motion.li>
          ))}
        </AnimatePresence>
        {shown.length === 0 && <li className="text-lg">Nothing in this category yet. Check back soon or try All.</li>}
      </motion.ul>
    </div>
  );
}
