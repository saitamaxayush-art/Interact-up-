"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { Plus } from "lucide-react";
import type { Program } from "@/lib/types";

/** Programmes as an accordion of index cards. One open at a time; the others make room. */
export function ProgramList({ programs }: { programs: Program[] }) {
  const [open, setOpen] = useState<string | null>(programs[0]?.id ?? null);
  return (
    <ul className="border-t-[3px] border-ink">
      {programs.map((p) => {
        const isOpen = open === p.id;
        return (
          <motion.li layout key={p.id} className="border-b-[3px] border-ink">
            <h3>
              <button
                data-sound="open"
                type="button"
                aria-expanded={isOpen}
                aria-controls={`prog-${p.id}`}
                onClick={() => setOpen(isOpen ? null : p.id)}
                className="flex w-full items-center justify-between gap-4 py-5 text-left"
              >
                <span className="display text-[11vw] sm:text-6xl lg:text-7xl">{p.name}</span>
                <motion.span animate={{ rotate: isOpen ? 45 : 0 }} className="grid size-12 shrink-0 place-items-center rounded-md border-[3px] border-ink">
                  <Plus aria-hidden className="size-6" />
                </motion.span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`prog-${p.id}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 200, damping: 26 }}
                  className="overflow-hidden"
                >
                  <div className="grid gap-4 pb-8 sm:grid-cols-[1fr_auto] sm:items-end">
                    <dl className="grid gap-3 text-lg sm:grid-cols-3">
                      <div>
                        <dt className="text-sm font-semibold opacity-75">Who it suits</dt>
                        <dd>{p.who}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-semibold opacity-75">What happens</dt>
                        <dd>{p.what}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-semibold opacity-75">How often</dt>
                        <dd>{p.cadence}</dd>
                      </div>
                    </dl>
                    <Link href={p.href} className="btn justify-self-start">
                      Go to {p.name}
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.li>
        );
      })}
    </ul>
  );
}
