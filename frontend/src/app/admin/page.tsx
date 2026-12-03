import type { Metadata } from "next";
import { Suspense } from "react";
import { PageShell } from "@/components/shell/page-shell";
import { AdminView } from "@/components/admin/admin-view";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <PageShell palette="paper">
      <section className="px-4 pt-36 pb-28 sm:px-8 sm:pt-44">
        <div className="mx-auto max-w-7xl">
          <h1 className="display mb-8 text-7xl sm:text-9xl">Backstage</h1>
          <Suspense
            fallback={
              <div className="card p-8" aria-busy="true">
                <p className="display-soft text-2xl">Checking your access</p>
              </div>
            }
          >
            <AdminView />
          </Suspense>
        </div>
      </section>
    </PageShell>
  );
}
