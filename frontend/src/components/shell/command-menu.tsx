"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";
import { nav } from "@/lib/site";
import { useScrollLock } from "@/components/motion/smooth-scroll";

const extra = [
  { href: "/", label: "Home", hint: "Start from the top" },
  { href: "/verify", label: "Verify a certificate", hint: "Check a streak certificate ID" },
  { href: "/login", label: "Member sign in", hint: "Your dashboard and streak" },
  { href: "/me", label: "My dashboard", hint: "Your Speak Booth attempts" },
  { href: "/privacy", label: "Privacy Policy", hint: "What we collect and why" },
  { href: "/terms", label: "Terms and Conditions", hint: "Rules for using the site" },
];

/** Cmd/Ctrl + K quick jump. Arrow keys move, Enter opens. */
export function CommandMenu() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();
  useScrollLock(open);

  const items = useMemo(() => {
    const all = [...nav.map((n) => ({ href: n.href, label: n.label, hint: n.hint })), ...extra];
    const t = q.trim().toLowerCase();
    return t ? all.filter((i) => `${i.label} ${i.hint}`.toLowerCase().includes(t)) : all;
  }, [q]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("iu:command", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("iu:command", onOpen);
    };
  }, []);

  useEffect(() => {
    if (open) requestAnimationFrame(() => input.current?.focus());
  }, [open]);

  const go = (href: string) => {
    setOpen(false);
    setQ("");
    // The page transition takes the navigation if it is running; otherwise navigate directly.
    const handled = !window.dispatchEvent(new CustomEvent("iu:go", { detail: href, cancelable: true }));
    if (!handled) router.push(href);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] grid place-items-start justify-center bg-[#1b1714]/55 px-4 pt-[12vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Jump to a page"
            data-lenis-prevent
            className="w-full max-w-lg overflow-hidden rounded-xl border-2 border-[#1b1714] bg-[#fffdf6] text-[#1b1714] shadow-[8px_10px_0_rgba(0,0,0,0.3)]"
            initial={{ y: -20, scale: 0.96 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: -10, scale: 0.98 }}
            onKeyDown={(e) => {
              if (e.key === "Escape") setOpen(false);
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(items.length - 1, a + 1));
              }
              if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(0, a - 1));
              }
              if (e.key === "Enter" && items[active]) go(items[active].href);
            }}
          >
            <label className="flex items-center gap-3 border-b-2 border-[#1b1714] px-4">
              <Search aria-hidden className="size-5 shrink-0" />
              <span className="sr-only">Search pages</span>
              <input
                ref={input}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setActive(0);
                }}
                role="combobox"
                aria-expanded="true"
                aria-controls={listId}
                aria-activedescendant={items[active] ? `${listId}-${active}` : undefined}
                placeholder="Search pages, like booth or events"
                className="h-14 w-full bg-transparent text-lg outline-none placeholder:text-[#1b1714]/55"
              />
              <kbd className="hidden rounded border border-[#1b1714]/40 px-1.5 text-xs sm:inline">Esc</kbd>
            </label>
            <ul id={listId} role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
              {items.length === 0 && <li className="p-4 text-sm">No page matches. Try a shorter word.</li>}
              {items.map((item, i) => (
                <li
                  key={item.href}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => go(item.href)}
                  className={`flex cursor-pointer items-baseline justify-between gap-4 rounded-md px-3 py-2.5 ${i === active ? "bg-[#1b1714] text-[#fffdf6]" : ""}`}
                >
                  <span className="display-soft text-lg">{item.label}</span>
                  <span className="truncate text-sm opacity-75">{item.hint}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
