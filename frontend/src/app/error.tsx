"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";

/** If something on a page breaks, say so plainly and offer a way back instead of a blank screen. */
export default function PageError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <main data-palette="home" className="flex min-h-svh flex-col items-center justify-center px-4 text-center">
      <h1 className="display text-[18vw] sm:text-9xl">Lost the thread.</h1>
      <p className="mt-4 max-w-md text-xl">Something on this page stopped working. Try it again, or start from the home page.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" className="btn" onClick={() => retry()}>
          Try again
        </button>
        {/* A full page load, so whatever broke starts fresh. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="btn btn-ghost">
          Back to the home page
        </a>
      </div>
    </main>
  );
}
