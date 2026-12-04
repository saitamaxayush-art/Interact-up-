import Link from "next/link";
import { paletteSwatch } from "@/lib/site";
import type { PaletteName } from "@/lib/types";

const doors: { href: string; palette: PaletteName; title: string; who: string; points: string[]; cta: string }[] = [
  {
    href: "/students",
    palette: "students",
    title: "Students",
    who: "For anyone in college or just out of it",
    points: ["Practise speaking every week", "Join a circle that fits you", "Earn streak certificates"],
    cta: "Start as a student",
  },
  {
    href: "/colleges",
    palette: "colleges",
    title: "Colleges",
    who: "For placement cells, clubs and faculty",
    points: ["University Immersion Program", "Campus speaking days", "Inter-college challenges"],
    cta: "Bring us to campus",
  },
  {
    href: "/partners",
    palette: "partners",
    title: "Partners",
    who: "For brands, companies and NGOs",
    points: ["Sponsor a national challenge", "Run a workshop with members", "Meet early-career talent"],
    cta: "Partner with us",
  },
  {
    href: "/community",
    palette: "community",
    title: "Community",
    who: "For members, event-goers and builders",
    points: ["City meetups and mixers", "Announcements and new slots", "The WhatsApp community"],
    cta: "See what's on",
  },
];

/**
 * Four stage doors, one per audience. The curtains part on hover or keyboard focus.
 * On touch screens the curtains start drawn back so nothing is hidden.
 */
export function Doors() {
  return (
    <section className="px-4 py-24 sm:px-8 sm:py-32" aria-labelledby="doors-title">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h2 id="doors-title" className="display text-[17vw] sm:text-8xl lg:text-9xl">
            Pick your
            <br />
            door.
          </h2>
          <p className="measure text-lg md:max-w-sm">
            Four ways in, depending on who you are. Each door opens onto its own page in its own colours.
          </p>
        </div>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {doors.map((d) => {
            const sw = paletteSwatch[d.palette];
            return (
              <li key={d.href}>
                <Link
                  href={d.href}
                  data-hover-sound
                  data-step={doors.indexOf(d)}
                  className="group relative flex h-[460px] flex-col overflow-hidden rounded-t-[999px] border-[3px] border-ink p-6 pt-24 transition-transform duration-300 hover:-translate-y-2"
                  style={{ background: sw.field, color: sw.ink }}
                >
                  <span className="display text-6xl">{d.title}</span>
                  <span className="mt-2 font-semibold">{d.who}</span>
                  <ul className="mt-5 space-y-2">
                    {d.points.map((p) => (
                      <li key={p} className="border-b-2 border-dotted border-current/40 pb-2">
                        {p}
                      </li>
                    ))}
                  </ul>
                  <span className="mt-auto inline-flex items-center gap-2 font-bold underline decoration-2 underline-offset-4">{d.cta}</span>
                  {/* curtains */}
                  <span
                    aria-hidden
                    className="curtain pointer-events-none absolute inset-y-0 left-0 w-1/2 origin-left transition-transform duration-700 ease-[cubic-bezier(.76,0,.24,1)] group-hover:scale-x-[0.08] group-focus-visible:scale-x-[0.08] [@media(hover:none)]:scale-x-[0.08]"
                    style={{ background: `repeating-linear-gradient(90deg, ${sw.ink} 0 14px, color-mix(in srgb, ${sw.ink} 80%, #000) 14px 28px)` }}
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-y-0 right-0 w-1/2 origin-right transition-transform duration-700 ease-[cubic-bezier(.76,0,.24,1)] group-hover:scale-x-[0.08] group-focus-visible:scale-x-[0.08] [@media(hover:none)]:scale-x-[0.08]"
                    style={{ background: `repeating-linear-gradient(90deg, ${sw.ink} 0 14px, color-mix(in srgb, ${sw.ink} 80%, #000) 14px 28px)` }}
                  />
                  <span
                    aria-hidden
                    className="display pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-5xl transition-opacity duration-300 group-hover:opacity-0 group-focus-visible:opacity-0 [@media(hover:none)]:opacity-0"
                    style={{ color: sw.field }}
                  >
                    {d.title}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
