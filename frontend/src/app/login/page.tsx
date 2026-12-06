import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageShell } from "@/components/shell/page-shell";
import { SignInForm } from "@/components/auth/sign-in-form";
import { ResendConfirmationForm } from "@/components/auth/account-forms";
import { SignedInRedirect } from "@/components/auth/signed-in-redirect";
import { NameBadge } from "@/components/art/stickers";
import { Draggable } from "@/components/motion/primitives";

export const metadata: Metadata = {
  title: "Member sign in",
  description: "Sign in to see your streak, Speak Booth history and event registrations.",
};

/** Reads ?next= at request time so the static shell still prerenders. */
async function FormWithNext({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const { next, error } = await searchParams;
  const to = typeof next === "string" ? next : undefined;
  return (
    <>
      <SignedInRedirect to={to} />
      {error === "link" && (
        <p role="alert" className="mb-4 rounded-md border-2 border-[#b3001b] bg-[#b3001b]/10 p-3 font-semibold text-[#8a0015]">
          That link has expired or was already used. Sign in, ask for a new reset link, or resend your confirmation email below.
        </p>
      )}
      <SignInForm next={to} />
    </>
  );
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <PageShell palette="paper">
      <section className="px-4 pt-36 pb-28 sm:px-8 sm:pt-44">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2 lg:items-center">
          <div className="relative">
            <h1 className="display text-[18vw] sm:text-9xl">Welcome back.</h1>
            <p className="measure mt-6 text-xl">Sign in to keep your streak, see your Speak Booth history and manage event registrations.</p>
            <p className="mt-4">
              New here?{" "}
              <Link href="/signup" className="font-semibold underline underline-offset-4">
                Create a free account
              </Link>{" "}
              or{" "}
              <Link href="/speak" className="font-semibold underline underline-offset-4">
                try the booth as a guest
              </Link>
              . No account needed for that.
            </p>
            <Draggable className="mt-10 hidden w-56 lg:block" rotate={-8}>
              <NameBadge label="Member" bg="#1b1714" />
            </Draggable>
          </div>
          <div>
            <Suspense fallback={<SignInForm />}>
              <FormWithNext searchParams={searchParams} />
            </Suspense>
            <details className="mt-6">
              <summary className="cursor-pointer font-semibold underline underline-offset-4">Didn&apos;t get your confirmation email?</summary>
              <div className="mt-4">
                <ResendConfirmationForm />
              </div>
            </details>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
