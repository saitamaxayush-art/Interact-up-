import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/shell/page-shell";
import { CertificateCard } from "@/components/streaks/certificate";
import { VerifyForm } from "@/components/streaks/verify-form";
import { Draggable, TiltCard } from "@/components/motion/primitives";
import { CueCard, UmmBubble } from "@/components/art/stickers";
import { StampMark } from "@/components/streaks/stamp-mark";
import { verifyCertificate } from "@/lib/data";

// The page depends on the address, so navigation waits for it instead of showing an empty shell.
export const instant = false;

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
        <div className="mx-auto max-w-7xl">
          {cert ? (
            <div className="grid items-start gap-14 lg:grid-cols-[0.8fr_1.2fr]">
              <div>
                <StampMark ok />
                <h1 className="display mt-6 text-[20vw] sm:text-9xl">Verified</h1>
                <p className="mt-3 text-lg">This certificate was issued by InteractUp.</p>
                {cert.sample && <p className="mt-4 inline-block rounded-sm bg-ink px-2 py-1 text-sm font-semibold text-field">Sample certificate for demonstration</p>}
                <div className="ruled relative mt-10 -rotate-1 rounded-md p-6 pt-5 text-[#1b1714] shadow-[6px_8px_0_rgba(34,26,20,0.3)]">
                  <span className="tape -top-3 right-8 rotate-6" />
                  <p className="hand border-b-2 border-[#e3242b] pb-1 text-2xl">What this confirms</p>
                  <ul className="lines mt-1 text-lg">
                    <li>The holder kept a {cert.streakDays}-day practice streak.</li>
                    <li>InteractUp issued it under ID {cert.code}.</li>
                    <li>It recognises practice, not speaking skill.</li>
                  </ul>
                </div>
              </div>
              <div className="lg:mt-10">
                <TiltCard max={8}>
                  <CertificateCard cert={cert} />
                </TiltCard>
              </div>
            </div>
          ) : (
            <div className="grid items-center gap-14 lg:grid-cols-[1.2fr_0.8fr]">
              <div>
                <StampMark ok={false} />
                <h1 className="display mt-6 text-[20vw] sm:text-9xl">Not found</h1>
                <p className="measure mt-3 text-lg">
                  No certificate has the ID <strong className="break-all">{clean}</strong>. Check for typos: IDs look like IU-DEMO-0001.
                </p>
                <div className="relative mt-10 rounded-md border-[3px] border-ink bg-paper p-6 text-paper-ink shadow-[10px_12px_0_rgba(34,26,20,0.3)]">
                  <span className="tape -top-3 left-8 -rotate-3" />
                  <VerifyForm />
                </div>
              </div>
              <div className="relative hidden h-80 lg:block">
                <Draggable className="absolute top-0 right-6 w-56" rotate={8} label="Sticker with umm crossed out">
                  <UmmBubble />
                </Draggable>
                <Draggable className="absolute bottom-0 left-0 w-72" rotate={-6} label="Cue card reading: letter O or number 0?">
                  <CueCard label="Letter O or zero?" />
                </Draggable>
              </div>
            </div>
          )}
          <p className="mt-14">
            <Link href="/streaks" className="font-semibold underline decoration-2 underline-offset-4">
              How streak certificates work
            </Link>
          </p>
        </div>
      </section>
    </PageShell>
  );
}
