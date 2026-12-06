import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageShell } from "@/components/shell/page-shell";
import { NewPasswordForm } from "@/components/auth/account-forms";
import { getCurrentUser } from "@/lib/data/session";

export const metadata: Metadata = {
  title: "Choose a new password",
  robots: { index: false },
};

/** Only a signed-in session (from the reset link, or a member changing their password) can set one. */
async function Gate() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <div className="card p-6 sm:p-8">
        <h2 className="display text-4xl">This link has expired</h2>
        <p className="mt-3 text-lg">Reset links work once and only for an hour. Ask for a fresh one and open it on this device.</p>
        <Link href="/forgot-password" className="btn btn-paper mt-6">
          Send a new link
        </Link>
      </div>
    );
  }
  return <NewPasswordForm />;
}

export default function ResetPasswordPage() {
  return (
    <PageShell palette="paper">
      <section className="px-4 pt-36 pb-28 sm:px-8 sm:pt-44">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <h1 className="display text-[16vw] sm:text-9xl">New password.</h1>
            <p className="measure mt-6 text-xl">Pick something you haven&apos;t used here before. You&apos;ll stay signed in on this device.</p>
          </div>
          <Suspense
            fallback={
              <div className="card p-8" aria-busy="true">
                <p className="display-soft text-2xl">Checking your link</p>
              </div>
            }
          >
            <Gate />
          </Suspense>
        </div>
      </section>
    </PageShell>
  );
}
