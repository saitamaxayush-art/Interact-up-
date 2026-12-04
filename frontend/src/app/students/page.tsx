import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/shell/page-shell";
import { ShakyTitle } from "@/components/motion/shaky-title";
import { ScatterTitle } from "@/components/motion/scatter-title";
import { Arrive, DrawOnScroll, Draggable } from "@/components/motion/primitives";
import { MicSticker, NameBadge, StarBadge, StreakBadge, TicketStub } from "@/components/art/stickers";
import { ProgramList } from "@/components/students/program-list";
import { ActionForm } from "@/components/forms/form-kit";
import { submitInquiry } from "@/lib/actions";
import { getStudentPrograms } from "@/lib/data";

export const metadata: Metadata = {
  title: "For students",
  description: "Practise public speaking every week, join a circle, take part in debates and earn streak certificates. Free for students in India.",
};

const journey = [
  { when: "Day 1", title: "Thirty seconds in the Speak Booth", body: "No sign-up. Get a topic, talk, see your scorecard. Most people's first try is shaky. That is the point.", sticker: <MicSticker className="w-full" bg="#0b6e4b" /> },
  { when: "Week 1", title: "Find your circle", body: "Five questions match you to a group: debates, fluency coaching, wellness circles, theatre or hard skills.", sticker: <StarBadge className="w-full" bg="#ff5d3a" label="YOUR CREW" /> },
  { when: "Week 3", title: "Your first impromptu debate", body: "Two minutes on a surprise topic in a room that claps for trying. Feedback is short and kind.", sticker: <NameBadge className="w-full" label="Debate night" bg="#0b6e4b" /> },
  { when: "Month 2", title: "A streak certificate", body: "Practise on 21 days and get a certificate with a public verification ID you can put on LinkedIn.", sticker: <StreakBadge className="w-full" bg="#ff5d3a" label="DAY 21" /> },
  { when: "Month 4", title: "Run a session yourself", body: "Host a table-topics round or lead a casing team. The person who was nervous on day one is now holding the mic.", sticker: <TicketStub className="w-full" bg="#06331f" fg="#8fe3b0" label="YOUR SHOW" /> },
];

export default async function StudentsPage() {
  const programs = await getStudentPrograms();
  return (
    <PageShell palette="students">
      <section className="relative overflow-hidden px-4 pt-36 pb-20 sm:px-8 sm:pt-44">
        <div className="mx-auto max-w-7xl">
          <p className="mb-4 font-semibold">For students and early-career builders</p>
          <ShakyTitle lines={["From shaky", "to sure."]} className="display text-[22vw] sm:text-[15vw] lg:text-[13rem]" />
          <div className="mt-8 grid gap-8 md:grid-cols-[1.2fr_1fr] md:items-end">
            <p className="measure text-xl">
              Practise public speaking every week with people your age. It&apos;s free, it&apos;s peer-led, and nobody expects you to be good on day one.
            </p>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <Link href="/speak" className="btn text-lg">
                Try the booth now
              </Link>
              <Link href="/circles" className="btn btn-ghost text-lg">
                Take the circle quiz
              </Link>
            </div>
          </div>
        </div>
        <Draggable className="absolute top-32 right-[6%] hidden w-36 lg:block" rotate={14} label="Streak sticker">
          <StreakBadge bg="#ff5d3a" />
        </Draggable>
      </section>

      {/* Journey: a dotted path that draws itself as you scroll */}
      <section className="relative bg-deep px-4 py-24 text-on-deep sm:px-8 sm:py-32" aria-labelledby="journey-title">
        <div className="mx-auto max-w-6xl">
          <h2 id="journey-title" className="display text-[14vw] sm:text-8xl">
            A first-year path
          </h2>
          <p className="measure mt-4 text-lg opacity-90">A suggested route, not a syllabus. Skip ahead, loop back, take your time.</p>
          <div className="relative mt-16">
            <DrawOnScroll
              viewBox="0 0 100 1000"
              d="M50 0 C 90 100, 10 200, 50 300 S 90 500, 50 600 S 10 800, 50 1000"
              className="absolute inset-y-0 left-1/2 hidden w-40 -translate-x-1/2 text-on-deep md:block"
              strokeWidth={3}
            />
            <ol className="relative grid gap-16 md:gap-24">
              {journey.map((j, i) => (
                <li key={j.when} className={`grid items-center gap-6 md:grid-cols-2 ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}>
                  <Arrive className={i % 2 ? "md:pl-16" : "md:pr-16 md:text-right"}>
                    <p className="hand text-3xl">{j.when}</p>
                    <h3 className="display-soft mt-1 text-4xl">{j.title}</h3>
                    <p className="mt-3 text-lg opacity-90">{j.body}</p>
                  </Arrive>
                  <div className={`flex ${i % 2 ? "md:justify-end md:pr-16" : "md:pl-16"}`}>
                    <Draggable className="w-40 sm:w-48" rotate={i % 2 ? -8 : 8}>
                      {j.sticker}
                    </Draggable>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="px-4 py-24 sm:px-8 sm:py-32" aria-labelledby="programs-title">
        <div className="mx-auto max-w-7xl">
          <ScatterTitle lines={["Pick what", "fits you"]} className="display mb-12 text-[17vw] sm:text-9xl" />
          <span id="programs-title" className="sr-only">
            Programmes for students
          </span>
          <ProgramList programs={programs} />
        </div>
      </section>

      <section className="px-4 pb-28 sm:px-8" aria-labelledby="coaching-title">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2">
          <div>
            <h2 id="coaching-title" className="scroll-mt-32 display text-[13vw] sm:text-7xl">
              Want a coach in your corner?
            </h2>
            <p className="measure mt-5 text-lg">
              Certified Fluency Coaching runs in batches of four with Shweta Shukla, so you speak in every session. Leave your details and the coaching team will tell you when the next batch opens.
            </p>
          </div>
          <ActionForm
            action={submitInquiry}
            hidden={{ type: "coaching" }}
            submitLabel="Ask about the next batch"
            fields={[
              { name: "name", label: "Full name", required: true, autoComplete: "name" },
              { name: "email", label: "Email", type: "email", required: true, autoComplete: "email" },
              { name: "org", label: "College or workplace", autoComplete: "organization" },
              { name: "message", label: "What do you want to work on?", type: "textarea", required: true, rows: 4, placeholder: "For example: I freeze in group discussions and want to speak up in placements." },
            ]}
          />
        </div>
      </section>
    </PageShell>
  );
}
