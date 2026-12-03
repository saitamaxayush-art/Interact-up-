import type { ReactNode } from "react";
import { PageShell } from "@/components/shell/page-shell";

export type LegalSection = { id: string; title: string; body: ReactNode };

/**
 * Legal pages stay quiet on purpose: readable measure, a ruled index card for contents,
 * and section numbers set large in the margin so the document is easy to scan.
 */
export function LegalPage({ title, updated, intro, sections }: { title: string; updated: string; intro: ReactNode; sections: LegalSection[] }) {
  return (
    <PageShell palette="paper">
      <article className="px-4 pt-36 pb-28 sm:px-8 sm:pt-44">
        <div className="mx-auto max-w-6xl">
          <header className="border-b-[3px] border-ink pb-8">
            <h1 className="display text-[15vw] sm:text-8xl lg:text-9xl">{title}</h1>
            <p className="relative mt-6 inline-block -rotate-1 bg-[#efe3c4] px-4 py-1.5 font-semibold text-[#221a14] shadow-[0_1px_2px_rgba(0,0,0,0.15)]">Last updated: {updated}</p>
            <div className="measure mt-6 text-lg">{intro}</div>
            <p className="mt-4 text-sm">This is a starting template and should be reviewed by a lawyer before launch.</p>
          </header>
          <div className="mt-12 grid gap-12 lg:grid-cols-[280px_1fr]">
            <nav aria-label="On this page" className="lg:sticky lg:top-28 lg:self-start">
              <div className="ruled rounded-md p-5 pt-4 text-[#1b1714] shadow-[5px_6px_0_rgba(34,26,20,0.25)]">
                <p className="hand border-b-2 border-[#e3242b] pb-1 text-xl">On this page</p>
                <ol className="mt-2 text-[0.95rem] leading-8">
                  {sections.map((s, i) => (
                    <li key={s.id}>
                      <a href={`#${s.id}`} className="underline-offset-4 hover:underline">
                        {i + 1}. {s.title}
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            </nav>
            <div className="space-y-12 text-[1.05rem] leading-relaxed">
              {sections.map((s, i) => (
                <section key={s.id} id={s.id} className="grid scroll-mt-28 gap-x-6 sm:grid-cols-[4.5rem_1fr]">
                  <span aria-hidden className="display text-6xl leading-none tabular-nums opacity-80">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="measure">
                    <h2 className="display-soft text-3xl">
                      <span className="sr-only">{i + 1}. </span>
                      {s.title}
                    </h2>
                    <div className="mt-3 space-y-3 [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1">{s.body}</div>
                  </div>
                </section>
              ))}
            </div>
          </div>
        </div>
      </article>
    </PageShell>
  );
}
