import Link from "next/link";
import { PageShell } from "@/components/shell/page-shell";
import { UmmBubble } from "@/components/art/stickers";
import { KineticTitle } from "@/components/motion/kinetic-title";
import { Draggable } from "@/components/motion/primitives";

// Dropped cue cards: each one is a place to pick the talk back up.
const cards = [
  { href: "/", cue: "Cue 1", label: "Back to the top", note: "Start again from the home page", tilt: -4 },
  { href: "/speak", cue: "Cue 2", label: "Warm up in the booth", note: "Thirty seconds, a surprise topic", tilt: 3 },
  { href: "/events", cue: "Cue 3", label: "See what's on", note: "Debates, mixers and campus days", tilt: -2 },
];

export default function NotFound() {
  return (
    <PageShell palette="home">
      <section className="relative overflow-hidden px-4 pt-36 pb-28 sm:px-8 sm:pt-44">
        <div className="mx-auto max-w-7xl">
          <p className="hand -rotate-2 text-2xl sm:text-3xl">Page not found.</p>
          <KineticTitle lines={["Lost your", "place?"]} className="display mt-2 text-[22vw] sm:text-[14vw] lg:text-[12rem]" delay={0.3} tilt={8} />
          <p className="measure mt-6 text-xl">This page doesn&apos;t exist. It happens on stage too: take a breath, pick up a cue card and carry on.</p>
          <ul className="mt-14 grid gap-6 sm:grid-cols-3 sm:gap-5">
            {cards.map((c) => (
              <li key={c.href}>
                <Link
                  href={c.href}
                  className="ruled group block rounded-md p-5 pt-4 text-[#1b1714] shadow-[6px_8px_0_rgba(61,6,16,0.35)] transition-[rotate,translate,box-shadow] duration-300 hover:-translate-y-2 hover:rotate-0 hover:shadow-[10px_14px_0_rgba(61,6,16,0.35)] focus-visible:rotate-0"
                  style={{ rotate: `${c.tilt}deg` }}
                >
                  <span className="hand block border-b-2 border-[#e3242b] pb-1 text-xl">{c.cue}</span>
                  <span className="display mt-3 block text-4xl">{c.label}</span>
                  <span className="mt-2 block leading-8">{c.note}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <Draggable className="absolute top-32 right-[6%] hidden w-56 md:block" rotate={10} label="Sticker with umm crossed out">
          <UmmBubble />
        </Draggable>
      </section>
    </PageShell>
  );
}
