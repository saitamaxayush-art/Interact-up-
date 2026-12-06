import type { Metadata } from "next";
import { PageShell } from "@/components/shell/page-shell";
import { ForgotPasswordForm } from "@/components/auth/account-forms";

export const metadata: Metadata = {
  title: "Forgot your password",
  robots: { index: false },
};

export default function ForgotPasswordPage() {
  return (
    <PageShell palette="paper">
      <section className="px-4 pt-36 pb-28 sm:px-8 sm:pt-44">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <h1 className="display text-[16vw] sm:text-9xl">It happens.</h1>
            <p className="measure mt-6 text-xl">We&apos;ll email you a link. Open it on this device to choose a new password, and you&apos;ll be signed straight in.</p>
          </div>
          <ForgotPasswordForm />
        </div>
      </section>
    </PageShell>
  );
}
