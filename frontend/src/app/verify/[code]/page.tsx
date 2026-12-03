import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/shell/page-shell";
import { CertificateCard } from "@/components/streaks/certificate";
import { VerifyForm } from "@/components/streaks/verify-form";
import { TiltCard } from "@/components/motion/primitives";
import { StampMark } from "@/components/streaks/stamp-mark";
import { verifyCertificate } from "@/lib/data";

export async function generateStaticParams() {
  return [{ code: "IU-DEMO-0001" }];
}

export async function generateMetadata({ params }: PageProps<"/verify/[code]">): Promise<Metadata> {
  const { code } = await params;
  return { title: `Certificate ${decodeURIComponent(code).toUpperCase()}`, robots: { index: false } };
}

export default async function VerifyCodePage({ params }: PageProps<"/verify/[code]">) {
  const { code } = await params;
  const clean = decodeURIComponent(code).toUpperCase();
  const cert = await verifyCertificate(clean);

  return (
    <PageShell palette="paper">
      <section className="px-4 pt-36 pb-28 sm:px-8 sm:pt-44">
        <div className="mx-auto max-w-4xl">
          {cert ? (
            <>
              <div className="flex flex-wrap items-center gap-6">
                <StampMark ok />
                <div>
                  <h1 className="display text-6xl sm:text-8xl">Verified</h1>
                  <p className="mt-2 text-lg">This certificate was issued by InteractUp.</p>
                </div>
              </div>
              {cert.sample && <p className="mt-4 inline-block rounded-sm bg-ink px-2 py-1 text-sm font-semibold text-field">Sample certificate for demonstration</p>}
              <div className="mt-10">
                <TiltCard max={8}>
                  <CertificateCard cert={cert} />
                </TiltCard>
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-6">
                <StampMark ok={false} />
                <div>
                  <h1 className="display text-6xl sm:text-8xl">Not found</h1>
                  <p className="mt-2 text-lg">
                    No certificate has the ID <strong>{clean}</strong>. Check for typos: IDs look like IU-DEMO-0001.
                  </p>
                </div>
              </div>
              <div className="card mt-10 p-6">
                <VerifyForm />
              </div>
            </>
          )}
          <p className="mt-10">
            <Link href="/streaks" className="font-semibold underline underline-offset-4">
              How streak certificates work
            </Link>
          </p>
        </div>
      </section>
    </PageShell>
  );
}
