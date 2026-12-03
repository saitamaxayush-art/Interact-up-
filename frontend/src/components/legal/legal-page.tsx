import type { ReactNode } from "react";
import { PageShell } from "@/components/shell/page-shell";

export type LegalSection = { id: string; title: string; body: ReactNode };

export function LegalPage({ title, updated, intro, sections }: { title: string; updated: string; intro: ReactNode; sections: LegalSection[] }) {
  return (
    <PageShell palette="paper">
      <article className="px-4 pt-36 pb-28 sm:px-8 sm:pt-44">
        <div className="mx-auto max-w-6xl">
          <h1 className="display text-[15vw] sm:text-8xl lg:text-9xl">{title}</h1>
          <p className="mt-4 font-semibold">Last updated: {updated}</p>
          <div className="measure mt-6 text-lg">{intro}</div>
          <div className="mt-12 grid gap-12 lg:grid-cols-[260px_1fr]">
            <nav aria-label="On this page" className="lg:sticky lg:top-28 lg:self-start">
              <p className="mb-3 text-sm font-semibold">On this page</p>
              <ol className="space-y-2 text-sm">
                {sections.map((s, i) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="underline-offset-4 hover:underline">
                      {i + 1}. {s.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
            <div className="measure space-y-10 text-[1.05rem] leading-relaxed">
              {sections.map((s, i) => (
                <section key={s.id} id={s.id} className="scroll-mt-28">
                  <h2 className="display-soft text-3xl">
                    {i + 1}. {s.title}
                  </h2>
                  <div className="mt-3 space-y-3 [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1">{s.body}</div>
                </section>
              ))}
            </div>
          </div>
        </div>
      </article>
    </PageShell>
  );
}
