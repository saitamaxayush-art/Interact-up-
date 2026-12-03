import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/shell/page-shell";
import { KineticTitle } from "@/components/motion/kinetic-title";
import { TiltCard } from "@/components/motion/primitives";
import { StreakLadder } from "@/components/streaks/streak-ladder";
import { CertificateCard } from "@/components/streaks/certificate";
import { LinkedInPost } from "@/components/streaks/linkedin-post";
import { VerifyForm } from "@/components/streaks/verify-form";

export const metadata: Metadata = {
  title: "Streaks",
  description: "Practise a little every day and climb the streak ladder. Three weeks earns a certificate with a public verification ID.",
};

export default function StreaksPage() {
  return (
    <PageShell palette="streaks">
      <section className="px-4 pt-36 pb-16 sm:px-8 sm:pt-44">
        <div className="mx-auto max-w-7xl">
          <p className="mb-4 font-semibold">Streak Arena</p>
          <KineticTitle lines={["Show up.", "Speak up.", "Repeat."]} className="display text-[18vw] sm:text-[11vw] lg:text-[10rem]" delay={1} tilt={6} />
          <p className="measure mt-6 text-xl">
            Each day you complete a Speak Booth round or attend a session, your streak grows. Climb the ladder, collect badges, and earn a certificate anyone can verify.
          </p>
          <Link href="/speak" className="btn mt-8 text-lg">
            Do today&apos;s round
          </Link>
        </div>
      </section>

      <section className="px-4 py-20 sm:px-8" aria-labelledby="ladder-title">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1fr_1.1fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 id="ladder-title" className="display text-[14vw] sm:text-8xl">
              The ladder
            </h2>
            <p className="measure mt-4 text-lg">Scroll to climb. Miss a day and your streak resets, but your badges stay.</p>
          </div>
          <StreakLadder />
        </div>
      </section>

      <section className="bg-deep px-4 py-24 text-on-deep sm:px-8 sm:py-32" aria-labelledby="cert-title">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
          <div>
            <h2 id="cert-title" className="display text-[13vw] sm:text-8xl">
              A certificate you can check
            </h2>
            <p className="measure mt-5 text-lg opacity-90">
              Every certificate carries an ID. Recruiters and colleges can type it in here to confirm it&apos;s real. Certificates recognise consistent practice. They don&apos;t grade how good a speaker you are.
            </p>
            <div className="card mt-8 p-5">
              <VerifyForm />
              <p className="mt-3 text-sm opacity-80">Try the sample ID IU-DEMO-0001.</p>
            </div>
          </div>
          <TiltCard>
            <CertificateCard cert={{ code: "IU-DEMO-0001", holderName: "Your name here", title: "21-day speaking streak", issuedAt: "2026-11-30", streakDays: 21 }} />
          </TiltCard>
        </div>
      </section>

      <section className="px-4 py-24 sm:px-8 sm:py-28" aria-labelledby="post-title">
        <div className="mx-auto max-w-7xl">
          <h2 id="post-title" className="display text-6xl sm:text-8xl">
            Write your LinkedIn post
          </h2>
          <p className="measure mt-4 mb-10 text-lg">Fill in a few details and copy the text. Nothing is posted for you.</p>
          <LinkedInPost />
        </div>
      </section>
    </PageShell>
  );
}
