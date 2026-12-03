import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/shell/page-shell";
import { ActionForm } from "@/components/forms/form-kit";
import { signIn } from "@/lib/actions";
import { NameBadge } from "@/components/art/stickers";
import { Draggable } from "@/components/motion/primitives";

export const metadata: Metadata = {
  title: "Member sign in",
  description: "Sign in to see your streak, Speak Booth history and event registrations.",
};

export default function LoginPage() {
  return (
    <PageShell palette="paper">
      <section className="px-4 pt-36 pb-28 sm:px-8 sm:pt-44">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2 lg:items-center">
          <div className="relative">
            <h1 className="display text-[18vw] sm:text-9xl">Welcome back.</h1>
            <p className="measure mt-6 text-xl">Sign in to keep your streak, see your Speak Booth history and manage event registrations.</p>
            <p className="mt-4">
              New here?{" "}
              <Link href="/speak" className="font-semibold underline underline-offset-4">
                Try the booth as a guest
              </Link>{" "}
              first. No account needed.
            </p>
            <Draggable className="mt-10 hidden w-56 lg:block" rotate={-8}>
              <NameBadge label="Member" bg="#1b1714" />
            </Draggable>
          </div>
          <ActionForm
            action={signIn}
            title="Sign in"
            submitLabel="Sign in"
            fields={[
              { name: "email", label: "Email", type: "email", required: true, autoComplete: "email" },
              { name: "password", label: "Password", type: "password", required: true, autoComplete: "current-password" },
            ]}
          />
        </div>
      </section>
    </PageShell>
  );
}
