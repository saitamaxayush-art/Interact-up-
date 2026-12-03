import type { Metadata } from "next";
import { PageShell } from "@/components/shell/page-shell";
import { KineticTitle } from "@/components/motion/kinetic-title";
import { PitchDeck } from "@/components/launch/pitch-deck";
import { ActionForm } from "@/components/forms/form-kit";
import { Arrive } from "@/components/motion/primitives";
import { submitPitch } from "@/lib/actions";

export const metadata: Metadata = {
  title: "Startup Launch",
  description: "Submit a startup pitch, test your MVP with InteractUp members, and find a co-founder among student builders.",
};

const tracks = [
  { t: "Test your MVP", d: "Share a link or prototype. Members try it and tell you what confused them, in plain words." },
  { t: "Find a co-founder", d: "Say what you're building and what you're missing. We introduce you to members who fit." },
  { t: "Pitch for feedback", d: "Present to a small panel of members in five minutes. Leave with three things to fix." },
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

      <section className="px-4 py-16 sm:px-8" aria-labelledby="tracks-title">
        <div className="mx-auto max-w-7xl">
          <h2 id="tracks-title" className="sr-only">
            Three ways in
          </h2>
          <ul className="grid gap-5 md:grid-cols-3">
            {tracks.map((t, i) => (
              <li key={t.t}>
                <Arrive delay={i * 0.08} className="h-full">
                  <div className="h-full rounded-xl border-[3px] border-ink p-6">
                    <h3 className="display text-5xl">{t.t}</h3>
                    <p className="mt-3 text-lg">{t.d}</p>
                  </div>
                </Arrive>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-deep px-4 py-24 text-on-deep sm:px-8 sm:py-32" aria-labelledby="deck-title">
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

      <section className="px-4 py-24 sm:px-8 sm:py-32" aria-labelledby="submit-title">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2">
          <div>
            <h2 id="submit-title" className="display text-[13vw] sm:text-8xl">
              Submit your pitch
            </h2>
            <p className="measure mt-5 text-lg">Reviewers are community members who have built or worked at startups. They reply by email.</p>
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
