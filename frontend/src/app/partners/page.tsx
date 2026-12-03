import type { Metadata } from "next";
import { PageShell } from "@/components/shell/page-shell";
import { RailTitle } from "@/components/motion/shaky-title";
import { Marquee } from "@/components/motion/marquee";
import { ArchEdge, Draggable, Magnetic } from "@/components/motion/primitives";
import { HandArrow, PeeledSheet, ScallopEdge } from "@/components/art/props";
import { SlotCards } from "@/components/partners/slot-cards";
import { ActionForm } from "@/components/forms/form-kit";
import { submitInquiry } from "@/lib/actions";
import { StarBadge } from "@/components/art/stickers";

export const metadata: Metadata = {
  title: "For partners",
  description: "Sponsor a national speaking challenge, run a workshop with members, or meet early-career talent. Partner with InteractUp.",
};

const offers = [
  { t: "Sponsor a national challenge", d: "Back an impromptu debate or casing challenge. Your team can set a problem statement and judge the final.", fit: "brands building awareness with students" },
  { t: "Run a workshop", d: "Teach a skill your people are good at: negotiation, product thinking, storytelling. Members bring the questions.", fit: "companies with strong in-house experts" },
  { t: "Meet early-career talent", d: "Share internships and roles with members who have practised presenting, structuring and leading.", fit: "recruiters and hiring managers" },
  { t: "Collaborate on CSR", d: "Co-design confidence and communication programmes for schools or communities you already support.", fit: "foundations and CSR teams" },
  { t: "Fund a campus day", d: "Underwrite the Immersion Program at a college that could not run it otherwise.", fit: "organisations focused on access" },
  { t: "Something else", d: "Have an idea that fits a student speaking community? Pitch it to us the way our members pitch: briefly.", fit: "anyone with a good reason" },
];

const principles = ["Students first", "No spam to members", "Clear agreements", "Credit where due"];

export default function PartnersPage() {
  return (
    <PageShell palette="partners">
      <section className="overflow-hidden px-4 pt-36 pb-16 sm:px-8 sm:pt-44">
        <div className="mx-auto max-w-7xl">
          <p className="mb-4 font-semibold">For brands, companies and NGOs</p>
          <RailTitle lines={["Partner with", "a room full", "of future", "leaders."]} className="display text-[16vw] sm:text-[11vw] lg:text-[9.5rem]" />
          <div className="mt-10 grid gap-8 md:grid-cols-[1.3fr_1fr] md:items-end">
            <p className="measure text-xl">
              InteractUp members are students and early-career professionals who practise speaking, leading and building every week. Work with them in ways that are useful to them first.
            </p>
            <div className="md:justify-self-end">
              <Magnetic>
                <a href="#enquire" className="btn text-lg">
                  Start a conversation
                </a>
              </Magnetic>
            </div>
          </div>
        </div>
      </section>

      <div className="border-y-[3px] border-ink bg-ink py-3 text-field">
        <Marquee speed={28} label="Partnership principles">
          {principles.map((p) => (
            <span key={p} className="display flex items-center gap-5 pr-5 text-4xl sm:text-5xl">
              {p}
              <StarBadge className="size-10 sm:size-12" bg="var(--accent)" fg="#240600" label="OK" />
            </span>
          ))}
        </Marquee>
      </div>

      <section className="px-4 py-24 sm:px-8 sm:py-32" aria-labelledby="offers-title">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 flex flex-wrap items-end justify-between gap-4">
            <h2 id="offers-title" className="display text-[14vw] sm:text-8xl">
              Ways to work together
            </h2>
            <p className="hand -rotate-2 text-2xl">six slips, take the one that fits</p>
          </div>
          <SlotCards offers={offers} />
        </div>
      </section>

      <ArchEdge color="var(--deep)" />
      <section className="-mt-px bg-deep px-4 pt-10 pb-24 text-on-deep sm:px-8 sm:pb-28" aria-labelledby="logos-title">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <h2 id="logos-title" className="display text-[12vw] sm:text-7xl">
              Partner logos go here once agreements are signed.
            </h2>
            <p className="measure mt-6 text-lg opacity-90">
              We don&apos;t show logos of organisations we haven&apos;t formally worked with. When you partner with InteractUp, you appear here with a short note on what we did together.
            </p>
          </div>
          {/* A sticker sheet with every sticker already peeled off: the spaces are real, the logos are not yet. */}
          <div className="relative">
            <PeeledSheet className="w-full -rotate-2 text-on-deep" />
            <p className="hand mt-6 ml-4 flex items-start gap-2 text-2xl">
              <HandArrow className="w-14 shrink-0 -scale-y-100 -rotate-12" />
              your logo goes in one of these, after we work together
            </p>
            <Draggable className="absolute -top-8 right-0 w-28 sm:w-36" rotate={-14} label="Star sticker reading next">
              <StarBadge bg="#1f5fd6" label="YOU NEXT" />
            </Draggable>
          </div>
        </div>
      </section>
      <ScallopEdge color="var(--deep)" count={16} className="-mt-px h-8 sm:h-12" />

      <section id="enquire" className="scroll-mt-24 px-4 py-24 sm:px-8 sm:py-32" aria-labelledby="enquire-title">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2">
          <div>
            <h2 id="enquire-title" className="display text-[13vw] sm:text-8xl">
              Tell us what you have in mind
            </h2>
            <p className="measure mt-5 text-lg">The partnerships team reads every message and replies by email.</p>
          </div>
          <ActionForm
            action={submitInquiry}
            hidden={{ type: "partner" }}
            submitLabel="Send to the partnerships team"
            fields={[
              { name: "name", label: "Your name", required: true, autoComplete: "name" },
              { name: "email", label: "Work email", type: "email", required: true, autoComplete: "email" },
              { name: "org", label: "Organisation", required: true, autoComplete: "organization" },
              { name: "message", label: "What would you like to do together?", type: "textarea", required: true, rows: 5 },
            ]}
          />
        </div>
      </section>
    </PageShell>
  );
}
