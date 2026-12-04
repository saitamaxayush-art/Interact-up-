import Link from "next/link";
import { nav } from "@/lib/site";
import { WHATSAPP_URL } from "@/lib/data";
import { Marquee } from "@/components/motion/marquee";
import { FooterScene } from "./footer-stages";
import type { PaletteName } from "@/lib/types";
import { StarBadge } from "@/components/art/stickers";
import { ArchEdge } from "@/components/motion/primitives";

const shout: Record<PaletteName, [string, string]> = {
  home: ["Speak", "up."],
  students: ["Start", "shy."],
  colleges: ["Bring", "us in."],
  partners: ["Build", "with us."],
  community: ["Come", "sit."],
  speak: ["Say", "it."],
  circles: ["Find", "yours."],
  events: ["Be", "there."],
  streaks: ["Once", "more."],
  launch: ["Ship", "it."],
  impact: ["Read", "all."],
  paper: ["Speak", "up."],
};

export function SiteFooter({ palette }: { palette: PaletteName }) {
  const [first, second] = shout[palette];
  const flip = ["colleges", "community", "circles", "streaks", "impact"].includes(palette);
  return (
    <>
      {/* The footer rises out of the page on an arch that flattens as you reach it. */}
      <ArchEdge className="-mb-px h-[9vw] max-h-28" />
      <footer className="relative overflow-hidden bg-deep text-on-deep">
        <Marquee className="border-y-2 border-on-deep/30 py-3" speed={40} reverse={flip} label="InteractUp motto">
          {Array.from({ length: 3 }).map((_, i) => (
            <span key={i} className="display flex items-center gap-6 pr-6 text-3xl sm:text-5xl">
              You don&apos;t have to be great to start
              <StarBadge className="size-10 sm:size-14" bg="var(--accent)" label="START" />
              but you have to start to be great
              <StarBadge className="size-10 sm:size-14" bg="var(--pop)" label="SPEAK UP" />
            </span>
          ))}
        </Marquee>

        <div className="mx-auto grid max-w-7xl gap-12 px-4 pt-16 sm:px-8 lg:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <p className="display text-[18vw] leading-[0.8] sm:text-[9rem] lg:text-[8rem]">
              {first}
              <br />
              {second}
            </p>
            <p className="measure mt-6 text-lg opacity-90">
              InteractUp is a free, student-led community in India for public speaking, leadership and real friendships.
            </p>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="btn mt-6 !border-on-deep !bg-on-deep !text-deep">
              Join the WhatsApp community
              <span className="sr-only">(opens WhatsApp)</span>
            </a>
          </div>
          <nav aria-label="Footer: audiences">
            <p className="mb-3 text-sm font-semibold opacity-75">Pick your door</p>
            <ul className="space-y-1">
              {nav
                .filter((n) => n.group === "doors")
                .map((n) => (
                  <li key={n.href}>
                    <Link href={n.href} className="display-soft text-3xl hover:underline hover:decoration-4 hover:underline-offset-4">
                      {n.label}
                    </Link>
                  </li>
                ))}
            </ul>
          </nav>
          <nav aria-label="Footer: things to do">
            <p className="mb-3 text-sm font-semibold opacity-75">Do something now</p>
            <ul className="space-y-1">
              {nav
                .filter((n) => n.group !== "doors")
                .map((n) => (
                  <li key={n.href}>
                    <Link href={n.href} className="display-soft text-2xl hover:underline hover:decoration-4 hover:underline-offset-4">
                      {n.label}
                    </Link>
                  </li>
                ))}
              <li>
                <Link href="/verify" className="display-soft text-2xl hover:underline hover:decoration-4 hover:underline-offset-4">
                  Verify a certificate
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <FooterScene palette={palette} />

        <div className="relative z-10 border-t-2 border-on-deep/30">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p className="opacity-80">
              Independent redesign concept for the InteractUp National Hackathon 2026. Not the official InteractUp site.
            </p>
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              <li>
                <Link href="/privacy" className="underline underline-offset-4">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="underline underline-offset-4">
                  Terms and Conditions
                </Link>
              </li>
              <li>
                <Link href="/login" className="underline underline-offset-4">
                  Member sign in
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </footer>
    </>
  );
}
