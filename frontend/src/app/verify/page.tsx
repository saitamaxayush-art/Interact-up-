import type { Metadata } from "next";
import { PageShell } from "@/components/shell/page-shell";
import { VerifyForm } from "@/components/streaks/verify-form";

export const metadata: Metadata = {
  title: "Verify a certificate",
  description: "Check that an InteractUp streak certificate is genuine by entering its verification ID.",
};

export default function VerifyPage() {
  return (
    <PageShell palette="paper">
      <section className="px-4 pt-36 pb-28 sm:px-8 sm:pt-44">
        <div className="mx-auto max-w-3xl">
          <h1 className="display text-[16vw] sm:text-9xl">Verify a certificate</h1>
          <p className="measure mt-6 text-xl">Enter the ID printed on the certificate. If it&apos;s genuine, you&apos;ll see who it belongs to and when it was issued.</p>
          <div className="card mt-10 p-6 sm:p-8">
            <VerifyForm />
            <p className="mt-3 text-sm opacity-80">Sample ID for testing: IU-DEMO-0001</p>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
