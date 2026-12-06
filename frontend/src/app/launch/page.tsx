import type { Metadata } from "next";
import { PageShell } from "@/components/shell/page-shell";
import { KineticTitle } from "@/components/motion/kinetic-title";
import { PitchDeck } from "@/components/launch/pitch-deck";
import { ActionForm } from "@/components/forms/form-kit";
import { ArchEdge, Arrive } from "@/components/motion/primitives";
import { ScallopEdge } from "@/components/art/props";
import { submitPitch } from "@/lib/actions";

export const metadata: Metadata = {
  title: "Startup Launch",
  description: "Submit a startup pitch, test your MVP with InteractUp members, and find a co-founder among student builders.",
};

const tracks = [
  { t: "Test your MVP", d: "Share a link or prototype. Members try it and tell you what confused them, in plain words.", bring: "a link or a prototype", bg: "#f4f5ff", tilt: -3, place: "" },
  { t: "Find a co-founder", d: "Say what you're building and what you're missing. We introduce you to members who fit.", bring: "what you're missing", bg: "#ffc531", tilt: 2, place: "md:mt-20" },
  { t: "Pitch for feedback", d: "Present to a small panel of members in five minutes. Leave with three things to fix.", bring: "five minutes and a deck", bg: "#ff6a3d", tilt: -1.5, place: "md:mt-8" },
];

export default function LaunchPage() {
  return (
    <PageShell palette="launch">
      <section className="px-4 pt-36 pb-16 sm:px-8 sm:pt-44">
        <div className="mx-auto max-w-7xl">
          <p className="mb-4 font-semibold">Startup Launch, with the Blueprint Syndicate</p>
          <KineticTitle lines={["Pitch it", "before it's", "perfect."]} className="display text-[16vw] sm:text-[11vw] lg:text-[10rem]" delay={1} tilt={5} />
          <p className="measure mt-6 text-xl">Student founders get early users, honest feedback and co-founders from the community. Bring an idea at any stage.</p>
        </div>
      </section>

      <section className="px-4 pt-12 pb-28 sm:px-8" aria-labelledby="tracks-title">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="tracks-title" className="display text-6xl sm:text-8xl">
              Three ways in
            </h2>
            <p className="hand -rotate-2 text-2xl">pick one, or do all three</p>
          </div>
          {/* Each track is a slide pulled from a deck and leaned against the wall. */}
          <ul className="mt-12 grid gap-10 md:grid-cols-3 md:gap-6">
            {tracks.map((t, i) => (
              <li key={t.t} className={t.place}>
                <Arrive delay={i * 0.08} className="h-full">
                  <article
                    className="flex min-h-[22rem] flex-col rounded-md border-[3px] border-[#0a1240] p-5 text-[#0a1240] shadow-[10px_12px_0_rgba(10,18,64,0.55)] transition-[rotate,translate,box-shadow] duration-300 hover:-translate-y-2 hover:rotate-0 hover:shadow-[14px_18px_0_rgba(10,18,64,0.55)]"
                    style={{ background: t.bg, rotate: `${t.tilt}deg` }}
                  >
                    <p className="flex items-center justify-between border-b-2 border-current pb-2 text-sm font-semibold tabular-nums">
                      <span>
                        Track {String(i + 1).padStart(2, "0")} / {String(tracks.length).padStart(2, "0")}
                      </span>
                      <span aria-hidden className="flex gap-1">
                        {tracks.map((_, j) => (
                          <svg key={j} viewBox="0 0 8 8" className="size-2">
                            <rect width="8" height="8" rx="1" fill="currentColor" opacity={j === i ? 1 : 0.3} />
                          </svg>
                        ))}
                      </span>
                    </p>
                    <h3 className="display mt-5 text-5xl lg:text-6xl">{t.t}</h3>
                    <p className="mt-3 text-lg">{t.d}</p>
                    <p className="mt-auto pt-6 text-sm font-semibold">
                      Bring: <span className="hand text-xl font-normal">{t.bring}</span>
                    </p>
                  </article>
                </Arrive>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ArchEdge color="var(--deep)" />

      <section className="-mt-px bg-deep px-4 pt-10 pb-24 text-on-deep sm:px-8 sm:pb-32" aria-labelledby="deck-title">
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
          <div>
            <h2 id="deck-title" className="display text-[13vw] sm:text-8xl">
              Five slides is enough
            </h2>
            <p className="measure mt-5 text-lg opacity-90">
              Reviewers in the community look for the same five things. Flick through the deck, then use it to structure your submission.
            </p>
          </div>
          <PitchDeck />
        </div>
      </section>
      <ScallopEdge color="var(--deep)" count={14} className="-mt-px h-8 sm:h-12" />

      <section className="px-4 py-24 sm:px-8 sm:py-32" aria-labelledby="submit-title">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2">
          <div>
            <h2 id="submit-title" className="display text-[13vw] sm:text-8xl">
              Submit your pitch
            </h2>
            <p className="measure mt-5 text-lg">Reviewers are community members who have built or worked at startups. We&apos;ll be in touch by email.</p>
          </div>
          <ActionForm
            action={submitPitch}
            submitLabel="Submit pitch"
            fields={[
              { name: "name", label: "Your name", required: true, autoComplete: "name" },
              { name: "email", label: "Email", type: "email", required: true, autoComplete: "email" },
              { name: "title", label: "Idea name", required: true },
              {
                name: "stage",
                label: "Stage",
                type: "select",
                required: true,
                options: [
                  { value: "idea", label: "Just an idea" },
                  { value: "prototype", label: "Prototype" },
                  { value: "mvp", label: "MVP with users" },
                  { value: "revenue", label: "Making money" },
                ],
              },
              {
                name: "lookingFor",
                label: "What you need most",
                type: "select",
                required: true,
                options: [
                  { value: "feedback", label: "Feedback on the pitch" },
                  { value: "testers", label: "People to test the MVP" },
                  { value: "cofounder", label: "A co-founder" },
                ],
              },
              { name: "summary", label: "Problem and solution", type: "textarea", required: true, rows: 5, hint: "Who has the problem, and what you do about it. 30 to 1,200 characters." },
            ]}
          />
        </div>
      </section>
    </PageShell>
  );
}
