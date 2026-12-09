import type { Metadata } from "next";
import Image from "next/image";
import { CalendarDays, Phone, Presentation, Puzzle, Users, type LucideIcon } from "lucide-react";
import { PageShell } from "@/components/shell/page-shell";
import { StampTitle } from "@/components/motion/shaky-title";
import { HorizontalWords } from "@/components/motion/horizontal-words";
import { ArchEdge, Draggable, StampIn } from "@/components/motion/primitives";
import { ActionForm } from "@/components/forms/form-kit";
import { submitInquiry } from "@/lib/actions";
import { NameBadge, TicketStub } from "@/components/art/stickers";
import { RubberStamp } from "@/components/art/props";

export const metadata: Metadata = {
  title: "For colleges",
  description: "Bring the InteractUp University Immersion Program to your campus: speaking drills, team challenges and a closing showcase run by student facilitators.",
};

const steps: { t: string; d: string; icon: LucideIcon; bg: string; photo: string; alt: string }[] = [
  { t: "Call with your team", d: "We learn what your students need: placements, viva confidence, club leadership or all three.", icon: Phone, bg: "#f2f8ff", photo: "/photos/colleges/step-1.webp", alt: "A faculty member and two student leaders on a video call about a campus day." },
  { t: "Plan the day", d: "Pick a format: half day, full day or a four-week series. We share a run sheet you can take to your principal.", icon: CalendarDays, bg: "#ffe08a", photo: "/photos/colleges/step-2.webp", alt: "A coordinator and a student facilitator plan the day over a printed run sheet." },
  { t: "Drills in small groups", d: "Groups of eight to ten with a facilitator. Everyone speaks several times before lunch.", icon: Users, bg: "#f2f8ff", photo: "/photos/colleges/step-3.webp", alt: "A student speaks to a small group seated in a circle while a facilitator takes notes." },
  { t: "Team challenge", d: "Mixed teams solve a real case and present it. Practise structure, roles and speaking under time.", icon: Puzzle, bg: "#ffd2c2", photo: "/photos/colleges/team-challenge.webp", alt: "A mixed team presents its solution at a whiteboard while faculty take notes." },
  { t: "Closing showcase", d: "Students present to faculty and peers. Participants get certificates with public verification IDs.", icon: Presentation, bg: "#f2f8ff", photo: "/photos/colleges/step-5.webp", alt: "A student presents on a college auditorium stage to faculty and peers." },
];

const gets = [
  { t: "Student facilitators", d: "Peers who were nervous speakers once. Students open up faster to them." },
  { t: "A plan you can repeat", d: "Run sheets, topic banks and scoring guides stay with your club after we leave." },
  { t: "Verifiable certificates", d: "Each certificate has an ID anyone can check on this site." },
  { t: "A way in to the community", d: "Students keep practising online after the day ends, at no cost." },
];

const faqs = [
  { q: "Does it cost anything?", a: "InteractUp's community programmes are free for students. For campus days, talk to us about travel and logistics; we will be upfront about any costs before anything is agreed." },
  { q: "How many students can take part?", a: "Small groups work best. A typical day is built around groups of eight to ten, so the total depends on how many facilitators we bring." },
  { q: "Can it run online?", a: "Yes. Drills and team challenges both work over video. The showcase works best in person." },
  { q: "Who are the facilitators?", a: "Experienced InteractUp members who have run debates, circles and coaching sessions in the community." },
];

export default function CollegesPage() {
  return (
    <PageShell palette="colleges">
      <section className="px-4 pt-36 pb-16 sm:px-8 sm:pt-44">
        <div className="mx-auto max-w-7xl">
          <p className="mb-4 font-semibold">For placement cells, clubs and faculty</p>
          <StampTitle lines={["Bring the stage", "to your campus."]} className="display text-[15vw] sm:text-[11vw] lg:text-[10rem]" />
          <div className="mt-10 grid gap-8 md:grid-cols-[1.3fr_1fr]">
            <p className="measure text-xl">
              The University Immersion Program is a hands-on campus day: students practise speaking in small groups, solve a team challenge and finish with a showcase. Run by student facilitators from the InteractUp community.
            </p>
            <div className="flex items-start md:justify-end">
              <a href="#enquire" className="btn text-lg">
                Plan a campus day
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="px-4 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-4">
          <StampTitle as="h2" trigger="view" lines={["How a campus", "day works"]} className="display text-[14vw] sm:text-8xl" />
          <p className="hand mb-2 -rotate-2 text-2xl">five steps, one run sheet</p>
        </div>
        <p className="mx-auto mt-2 max-w-7xl text-sm opacity-80">These pictures are AI-generated to show what a campus day looks like. Real photos will replace them.</p>
      </div>
      <HorizontalWords height={340}>
        <ol className="flex flex-col gap-10 motion-safe:flex-row motion-safe:items-center motion-safe:gap-[6vw]">
          {steps.map((s, i) => {
            const Icon = s.icon;
            return (
              <li key={s.t} className="relative shrink-0" style={{ rotate: `${i % 2 ? 1.5 : -1.5}deg` }}>
                {/* the dashed route to the next folder */}
                {i < steps.length - 1 && <span aria-hidden className="absolute top-1/2 left-full w-[6vw] border-t-4 border-dashed border-ink motion-reduce:hidden" />}
                {/* folder tab */}
                <span
                  className="relative ml-6 inline-flex items-center gap-2 rounded-t-lg border-[3px] border-b-0 border-ink px-4 pt-2 pb-1 text-sm font-semibold text-ink"
                  style={{ background: s.bg }}
                >
                  <Icon aria-hidden className="size-4" strokeWidth={2.5} />
                  Step {i + 1} of {steps.length}
                </span>
                <article
                  className="-mt-[3px] flex h-[68vh] max-h-[560px] min-h-[440px] w-[78vw] flex-col overflow-hidden rounded-lg rounded-tl-none border-[3px] border-ink text-ink shadow-[8px_10px_0_rgba(10,33,72,0.35)] sm:w-[44vw] lg:w-[32vw]"
                  style={{ background: s.bg }}
                >
                  <div className="relative min-h-0 flex-1 border-b-[3px] border-ink bg-ink">
                    <Image src={s.photo} alt={s.alt} fill sizes="(min-width: 1024px) 32vw, (min-width: 640px) 44vw, 78vw" className="object-cover" />
                    <span aria-hidden className="display absolute bottom-2 left-4 text-6xl leading-none text-transparent [-webkit-text-stroke:2px_#ffffff] drop-shadow-[0_2px_6px_rgba(0,0,0,0.5)]">
                      {i + 1}
                    </span>
                  </div>
                  <div className="p-5">
                    <h3 className="display-soft text-3xl">{s.t}</h3>
                    <p className="mt-2 text-base">{s.d}</p>
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
        <div className="w-[60vw] shrink-0 sm:w-[30vw]">
          <TicketStub className="w-full rotate-6" bg="#0a2148" fg="#8ccbff" label="SHOWCASE" />
        </div>
      </HorizontalWords>

      <ArchEdge color="var(--deep)" />
      <section className="-mt-px bg-deep px-4 pt-12 pb-24 text-on-deep sm:px-8 sm:pb-32" aria-labelledby="gets-title">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 id="gets-title" className="display text-[15vw] sm:text-8xl">
              What your campus gets
            </h2>
            <p className="measure mt-5 text-lg">Everything on this sheet comes with a campus day. Nothing here is an add-on.</p>
            <Draggable className="mt-10 hidden w-56 lg:block" rotate={-8} label="Name badge sticker reading facilitator">
              <NameBadge label="Facilitator" bg="#ff5d3a" />
            </Draggable>
          </div>

          {/* A requisition sheet; each line gets stamped as it scrolls past. */}
          <div className="relative rotate-1 rounded-md bg-paper p-6 text-paper-ink shadow-[12px_14px_0_rgba(0,0,0,0.35)] sm:p-10">
            <span className="tape -top-3 left-10 -rotate-6" />
            <span className="tape -top-3 right-10 rotate-3" />
            <div className="flex items-end justify-between gap-4 border-b-[3px] border-paper-ink pb-4">
              <p className="display text-4xl sm:text-5xl">Campus day kit</p>
              <p className="text-sm font-semibold">Form IU-01</p>
            </div>
            <ul>
              {gets.map((g, i) => (
                <li key={g.t} className="relative grid grid-cols-[2.5rem_1fr] gap-x-3 border-b-2 border-dashed border-paper-ink/40 py-6 pr-0 sm:grid-cols-[3rem_1fr_9rem] sm:pr-2">
                  <span className="display text-4xl tabular-nums">{i + 1}</span>
                  <div>
                    <h3 className="display-soft text-2xl sm:text-3xl">{g.t}</h3>
                    <p className="mt-2 text-lg">{g.d}</p>
                  </div>
                  <span className="sr-only">Included.</span>
                  <StampIn rotate={i % 2 ? 6 : -9} delay={0.1} className="col-start-2 mt-3 w-32 sm:col-start-3 sm:mt-0 sm:w-full sm:self-center">
                    <RubberStamp text="INCLUDED" color="#0b6e4b" />
                  </StampIn>
                </li>
              ))}
            </ul>
            <p className="hand mt-6 text-2xl">Signed off by the campus team, InteractUp</p>
          </div>
        </div>
      </section>
      <ArchEdge color="var(--field)" className="h-[8vw] max-h-32 bg-deep" />

      <section className="px-4 pt-12 pb-24 sm:px-8 sm:pb-32" aria-labelledby="faq-title">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2">
          <div>
            <h2 id="faq-title" className="display text-6xl sm:text-7xl">
              Questions faculty ask
            </h2>
            <p className="mt-3 text-lg">Tap a card to turn it over.</p>
            <div className="mt-8 space-y-5">
              {faqs.map((f, i) => (
                <details
                  key={f.q}
                  className={`qcard group ruled relative rounded-md border-2 border-paper-ink text-paper-ink shadow-[6px_7px_0_rgba(10,33,72,0.3)] transition-[rotate,translate,box-shadow] duration-300 open:translate-x-1 open:-translate-y-1 open:rotate-0 open:shadow-[10px_12px_0_rgba(10,33,72,0.3)] ${i % 2 ? "rotate-[0.8deg]" : "rotate-[-0.8deg]"}`}
                >
                  <summary data-sound="open" className="flex cursor-pointer list-none items-center justify-between gap-4 border-b-2 border-[#e3242b] p-5">
                    <span className="display-soft text-2xl">{f.q}</span>
                    <svg aria-hidden viewBox="0 0 40 40" className="size-10 shrink-0 transition-transform duration-300 group-open:rotate-[135deg]">
                      <circle cx="20" cy="20" r="18" fill="#0a2148" />
                      <path d="M20 11 V29 M11 20 H29" stroke="#f2f8ff" strokeWidth="4" strokeLinecap="round" />
                    </svg>
                  </summary>
                  <p className="lines px-5 pb-5 text-lg">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
          <div id="enquire" className="scroll-mt-28">
            <ActionForm
              action={submitInquiry}
              hidden={{ type: "college" }}
              title="Plan a campus day"
              intro="Tell us about your college. The campus team replies by email."
              submitLabel="Send enquiry"
              fields={[
                { name: "name", label: "Your name", required: true, autoComplete: "name" },
                { name: "email", label: "Work email", type: "email", required: true, autoComplete: "email" },
                { name: "org", label: "College or university", required: true, autoComplete: "organization" },
                { name: "message", label: "What would you like students to get out of it?", type: "textarea", required: true, rows: 5 },
              ]}
            />
          </div>
        </div>
      </section>
    </PageShell>
  );
}
