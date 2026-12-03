import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/shell/page-shell";
import { SignUpForm } from "@/components/auth/sign-up-form";

export const metadata: Metadata = {
  title: "Create an account",
  description: "A free InteractUp account keeps your Speak Booth history, streak and certificates across devices.",
};

export default function SignUpPage() {
  return (
    <PageShell palette="paper">
      <section className="px-4 pt-36 pb-28 sm:px-8 sm:pt-44">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <h1 className="display text-[18vw] sm:text-9xl">Join in.</h1>
            <p className="measure mt-6 text-xl">
              An account keeps your Speak Booth rounds, your daily streak and any certificate you earn, on every device.
            </p>
            <ul className="measure mt-6 grid gap-2 text-lg">
              <li>Practise on any day and the streak counts it.</li>
              <li>Reach 21 days in a row and get a certificate anyone can verify.</li>
              <li>See the events you registered for in one place.</li>
            </ul>
            <p className="mt-6">
              Already a member?{" "}
              <Link href="/login" className="font-semibold underline underline-offset-4">
                Sign in
              </Link>
            </p>
          </div>
          <SignUpForm />
        </div>
      </section>
    </PageShell>
  );
}
