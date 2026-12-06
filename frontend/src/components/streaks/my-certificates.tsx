import Link from "next/link";
import { getMyDashboard } from "@/lib/data/session";
import { CertificateCard } from "@/components/streaks/certificate";
import { RubberStamp } from "@/components/art/props";
import { StampIn, TiltCard } from "@/components/motion/primitives";
import { LinkedInPost } from "@/components/streaks/linkedin-post";

const sample = { code: "IU-DEMO-0001", holderName: "Your name here", title: "21-day speaking streak", issuedAt: "2026-11-30", streakDays: 21 };

/** Share section under the certificates: filled in from the member's latest certificate when there is one. */
function Share({ name, days, code }: { name?: string; days?: number; code?: string }) {
  return (
    <section aria-labelledby="share-title" id="share" className="mt-24 scroll-mt-28">
      <h2 id="share-title" className="display text-6xl sm:text-8xl">
        Share it on LinkedIn
      </h2>
      <p className="measure mt-4 mb-10 text-lg">
        {code ? "We've filled in your latest certificate. Add one line about what changed, then share it." : "Fill in a few details, then copy the text or open LinkedIn with it ready to post."}
      </p>
      <LinkedInPost initialName={name} initialDays={days} initialCode={code} />
    </section>
  );
}

/** The visitor's own certificates, then the LinkedIn post writer. Reads the session, so render inside <Suspense>. */
export async function MyCertificates() {
  const me = await getMyDashboard();
  const latest = me?.certificates[0];
  return (
    <>
      <CertificatesBlock me={me} />
      <Share name={me ? me.profile.fullName || me.user.name : undefined} days={latest?.streakDays ?? (me?.streak && me.streak >= 3 ? me.streak : undefined)} code={latest?.code} />
    </>
  );
}

function CertificatesBlock({ me }: { me: Awaited<ReturnType<typeof getMyDashboard>> }) {
  // Guests: what a certificate looks like, and how to start earning one.
  if (!me) {
    return (
      <div className="grid items-center gap-14 lg:grid-cols-[1fr_1fr]">
        <div className="card p-6 sm:p-8">
          <h2 className="display-soft text-3xl">Sign in to see yours</h2>
          <p className="mt-3 text-lg">
            Certificates are issued to members after 21 days of practice in a row. Sign in and every certificate you have earned shows up here, each with an ID anyone can check.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/login?next=/verify" className="btn btn-paper">
              Sign in
            </Link>
            <Link href="/signup" className="btn btn-ghost !border-paper-ink !text-paper-ink">
              Create a free account
            </Link>
          </div>
          <p className="mt-6 text-sm opacity-80">
            Not started yet?{" "}
            <Link href="/streaks" className="font-semibold underline underline-offset-4">
              See the streak ladder
            </Link>
            .
          </p>
        </div>
        <div className="relative mx-auto w-full max-w-xl">
          <TiltCard max={7}>
            <div className="rotate-2">
              <CertificateCard cert={sample} />
            </div>
          </TiltCard>
          <StampIn rotate={-12} className="absolute -top-8 -left-4 w-36 sm:w-44">
            <RubberStamp text="SAMPLE" color="#b3001b" />
          </StampIn>
          <p className="hand absolute -bottom-12 right-2 rotate-[-4deg] text-2xl">the ID is printed bottom right</p>
        </div>
      </div>
    );
  }

  const { user, certificates, streak } = me;

  if (certificates.length === 0) {
    const left = Math.max(0, 21 - streak);
    return (
      <div className="card p-6 sm:p-8">
        <h2 className="display-soft text-3xl">No certificates yet, {user.name}</h2>
        <p className="mt-3 text-lg">
          You are on day {streak}. {left === 0 ? "Your certificate is on its way." : `${left} more ${left === 1 ? "day" : "days"} in a row earns your first one.`}
        </p>
        <div className="mt-4 h-4 max-w-md overflow-hidden rounded-full border-2 border-paper-ink">
          <div className="h-full origin-left bg-paper-ink" style={{ transform: `scaleX(${Math.max(0.03, Math.min(1, streak / 21))})` }} />
        </div>
        <Link href="/speak" className="btn btn-paper mt-6">
          Do today&apos;s round
        </Link>
      </div>
    );
  }

  return (
    <ul className="grid gap-12 lg:grid-cols-2">
      {certificates.map((c, i) => (
        <li key={c.code} className="relative">
          <TiltCard max={6}>
            <div className={i % 2 ? "rotate-1" : "-rotate-1"}>
              <CertificateCard cert={{ ...c, holderName: user.name }} />
            </div>
          </TiltCard>
          <StampIn rotate={-10} delay={0.2 + i * 0.1} className="absolute -top-7 -left-3 w-32 sm:w-40">
            <RubberStamp text="VERIFIED" color="#0e6b45" />
          </StampIn>
          <Link href={`/verify/${c.code}`} className="mt-5 inline-block font-semibold underline decoration-2 underline-offset-4">
            Open its public page to share
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function MyCertificatesFallback() {
  return (
    <div className="card p-8" aria-busy="true">
      <p className="display-soft text-2xl">Loading your certificates</p>
    </div>
  );
}
