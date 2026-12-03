import Link from "next/link";
import { PageShell } from "@/components/shell/page-shell";
import { UmmBubble } from "@/components/art/stickers";

export default function NotFound() {
  return (
    <PageShell palette="home">
      <section className="px-4 pt-40 pb-28 text-center sm:px-8">
        <UmmBubble className="mx-auto w-56" />
        <h1 className="display mt-8 text-[18vw] sm:text-9xl">Lost your place?</h1>
        <p className="mx-auto mt-4 max-w-md text-xl">This page doesn&apos;t exist. It happens on stage too. Take a breath and start again from the top.</p>
        <Link href="/" className="btn mt-8 text-lg">
          Back to the home page
        </Link>
      </section>
    </PageShell>
  );
}
