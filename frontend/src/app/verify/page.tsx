import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/shell/page-shell";
import { VerifyForm } from "@/components/streaks/verify-form";
import { CertificateCard } from "@/components/streaks/certificate";
import { RubberStamp } from "@/components/art/props";
import { StampIn, TiltCard } from "@/components/motion/primitives";

export const metadata: Metadata = {
  title: "Verify a certificate",
  description: "Check that an InteractUp streak certificate is genuine by entering its verification ID.",
};

export default function VerifyPage() {
  return (
    <PageShell palette="paper">
      <section className="overflow-hidden px-4 pt-36 pb-28 sm:px-8 sm:pt-44">
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1fr_1fr]">
          <div>
            <h1 className="display text-[16vw] sm:text-9xl">Verify a certificate</h1>
            <p className="measure mt-6 text-xl">Enter the ID printed on the certificate. If it&apos;s genuine, you&apos;ll see who it belongs to and when it was issued.</p>
            <div className="relative mt-10 rounded-md border-[3px] border-ink bg-paper p-6 text-paper-ink shadow-[10px_12px_0_rgba(34,26,20,0.3)] sm:p-8">
              <span className="tape -top-3 left-8 -rotate-3" />
              <VerifyForm />
              <p className="mt-4 text-sm">
                Testing? Try the sample ID{" "}
                <Link href="/verify/IU-DEMO-0001" className="font-bold underline decoration-2 underline-offset-4">
                  IU-DEMO-0001
                </Link>
                .
              </p>
            </div>
            <p className="mt-6 text-sm">
              A verified page shows only the holder&apos;s name, the certificate title and the issue date. Certificates recognise consistent practice, not speaking skill.
            </p>
          </div>

          {/* Where the ID lives on a certificate, shown on the sample. */}
          <div className="relative mx-auto w-full max-w-xl lg:mt-16">
            <TiltCard max={7}>
              <div className="rotate-2">
                <CertificateCard cert={{ code: "IU-DEMO-0001", holderName: "Your name here", title: "21-day speaking streak", issuedAt: "2026-11-30", streakDays: 21 }} />
              </div>
            </TiltCard>
            <StampIn rotate={-12} className="absolute -top-8 -left-4 w-40 sm:w-48">
              <RubberStamp text="SAMPLE" color="#b3001b" />
            </StampIn>
            <p className="hand absolute -bottom-12 right-2 rotate-[-4deg] text-2xl">the ID is printed bottom right</p>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
