import type { Metadata } from "next";
import { PageShell } from "@/components/shell/page-shell";
import { Dashboard } from "@/components/me/dashboard";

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
          <p className="measure mt-4 mb-10 text-lg">
            Saved on this device only. When member accounts open, you&apos;ll be able to keep this history across devices.
          </p>
          <Dashboard />
        </div>
      </section>
    </PageShell>
  );
}
