import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageShell } from "@/components/shell/page-shell";
import { KineticTitle } from "@/components/motion/kinetic-title";
import { VerifyForm } from "@/components/streaks/verify-form";
import { MyCertificates, MyCertificatesFallback } from "@/components/streaks/my-certificates";

export const metadata: Metadata = {
  title: "Your certificates",
  description: "See the InteractUp streak certificates you have earned, or check that any certificate is genuine by entering its verification ID.",
};

export default function CertificatesPage() {
  return (
    <PageShell palette="paper">
      <section className="overflow-hidden px-4 pt-36 pb-24 sm:px-8 sm:pt-44" aria-labelledby="certs-title">
        <div className="mx-auto max-w-7xl">
          <KineticTitle as="h1" id="certs-title" lines={["Your", "certificates"]} className="display text-[16vw] sm:text-9xl" delay={0.2} tilt={5} />
          <p className="measure mt-6 text-xl">Every certificate you earn lives here, with an ID anyone can check. Below, you can confirm any InteractUp certificate is real.</p>
          <div className="mt-14">
            <Suspense fallback={<MyCertificatesFallback />}>
              <MyCertificates />
            </Suspense>
          </div>
        </div>
      </section>

      <section className="bg-deep px-4 py-24 text-on-deep sm:px-8 sm:py-28" aria-labelledby="check-title">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1fr_1fr]">
          <div>
            <h2 id="check-title" className="display text-[13vw] sm:text-8xl">
              Verify a certificate
            </h2>
            <p className="measure mt-5 text-lg opacity-90">
              Recruiters, colleges and friends can enter the ID printed on a certificate. If it&apos;s genuine, they see who it belongs to and when it was issued.
            </p>
          </div>
          <div className="relative rounded-md border-[3px] border-on-deep bg-paper p-6 text-paper-ink shadow-[10px_12px_0_rgba(0,0,0,0.35)] sm:p-8">
            <span className="tape -top-3 left-8 -rotate-3" />
            <VerifyForm />
            <p className="mt-4 text-sm">
              Testing? Try the sample ID{" "}
              <Link href="/verify/IU-DEMO-0001" className="font-bold underline decoration-2 underline-offset-4">
                IU-DEMO-0001
              </Link>
              .
            </p>
            <p className="mt-4 text-sm opacity-80">
              A verified page shows only the holder&apos;s name, the certificate title and the issue date. Certificates recognise consistent practice, not speaking skill.
            </p>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
