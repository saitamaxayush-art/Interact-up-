import type { Metadata } from "next";
import { PageShell } from "@/components/shell/page-shell";
import { StampTitle } from "@/components/motion/shaky-title";
import { HorizontalWords } from "@/components/motion/horizontal-words";
import { Arrive, TiltCard } from "@/components/motion/primitives";
import { ActionForm } from "@/components/forms/form-kit";
import { submitInquiry } from "@/lib/actions";
import { TicketStub } from "@/components/art/stickers";

export const metadata: Metadata = {
  title: "For colleges",
  description: "Bring the InteractUp University Immersion Program to your campus: speaking drills, team challenges and a closing showcase run by student facilitators.",
};

const steps = [
  { t: "Call with your team", d: "We learn what your students need: placements, viva confidence, club leadership or all three." },
  { t: "Plan the day", d: "Pick a format: half day, full day or a four-week series. We share a run sheet you can take to your principal." },
  { t: "Drills in small groups", d: "Groups of eight to ten with a facilitator. Everyone speaks several times before lunch." },
  { t: "Team challenge", d: "Mixed teams solve a real case and present it. Practise structure, roles and speaking under time." },
  { t: "Closing showcase", d: "Students present to faculty and peers. Participants get certificates with public verification IDs." },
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
        <h2 className="display mx-auto max-w-7xl text-5xl sm:text-7xl">How a campus day works</h2>
      </div>
      <HorizontalWords height={320}>
        {steps.map((s, i) => (
          <article key={s.t} className="card flex h-[56vh] max-h-[460px] w-[78vw] shrink-0 flex-col justify-between p-7 sm:w-[44vw] lg:w-[34vw]" style={{ rotate: `${i % 2 ? 1.5 : -1.5}deg` }}>
            <span className="display text-[7rem] leading-none text-accent">{i + 1}</span>
            <div>
              <h3 className="display-soft text-4xl">{s.t}</h3>
              <p className="mt-3 text-lg">{s.d}</p>
            </div>
          </article>
        ))}
        <div className="w-[60vw] shrink-0 sm:w-[30vw]">
          <TicketStub className="w-full rotate-6" bg="#0a2148" fg="#8ccbff" label="SHOWCASE" />
        </div>
      </HorizontalWords>

      <section className="bg-deep px-4 py-24 text-on-deep sm:px-8 sm:py-32" aria-labelledby="gets-title">
        <div className="mx-auto max-w-7xl">
          <h2 id="gets-title" className="display text-[13vw] sm:text-8xl">
            What your campus gets
          </h2>
          <ul className="mt-12 grid gap-6 sm:grid-cols-2">
            {gets.map((g, i) => (
              <li key={g.t}>
                <Arrive delay={i * 0.08}>
                  <TiltCard className="h-full">
                    <div className="h-full rounded-[10px] border-2 border-on-deep p-7">
                      <h3 className="display-soft text-3xl">{g.t}</h3>
                      <p className="mt-3 text-lg opacity-90">{g.d}</p>
                    </div>
                  </TiltCard>
                </Arrive>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="px-4 py-24 sm:px-8 sm:py-32" aria-labelledby="faq-title">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2">
          <div>
            <h2 id="faq-title" className="display text-6xl sm:text-7xl">
              Questions faculty ask
            </h2>
            <div className="mt-8 space-y-3">
              {faqs.map((f) => (
                <details key={f.q} className="group rounded-lg border-[3px] border-ink p-5 open:bg-paper open:text-paper-ink">
                  <summary className="display-soft flex cursor-pointer list-none items-center justify-between gap-4 text-2xl">
                    {f.q}
                    <span aria-hidden className="text-3xl transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-lg">{f.a}</p>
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
