import type { Metadata } from "next";
import { Suspense } from "react";
import { PageShell } from "@/components/shell/page-shell";
import { MemberView, MemberViewFallback } from "@/components/me/member-view";

export const metadata: Metadata = {
  title: "My dashboard",
  robots: { index: false },
};

export default function MePage() {
  return (
    <PageShell palette="streaks">
      <section className="px-4 pt-36 pb-28 sm:px-8 sm:pt-44">
        <div className="mx-auto max-w-6xl">
          <h1 className="display text-[16vw] sm:text-9xl">Your practice</h1>
          <Suspense fallback={<MemberViewFallback />}>
            <MemberView />
          </Suspense>
        </div>
      </section>
    </PageShell>
  );
}
