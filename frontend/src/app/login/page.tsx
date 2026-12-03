import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageShell } from "@/components/shell/page-shell";
import { SignInForm } from "@/components/auth/sign-in-form";
import { NameBadge } from "@/components/art/stickers";
import { Draggable } from "@/components/motion/primitives";

export const metadata: Metadata = {
  title: "Member sign in",
  description: "Sign in to see your streak, Speak Booth history and event registrations.",
};

/** Reads ?next= at request time so the static shell still prerenders. */
async function FormWithNext({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const { next } = await searchParams;
  return <SignInForm next={typeof next === "string" ? next : undefined} />;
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
          <Suspense fallback={<SignInForm />}>
            <FormWithNext searchParams={searchParams} />
          </Suspense>
        </div>
      </section>
    </PageShell>
  );
}
