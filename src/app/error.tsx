"use client";

import Link from "next/link";

export default function ErrorPage({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-md space-y-4 rounded-3xl border border-sand bg-white p-8 text-center shadow-xs">
      <h1 className="text-xl font-bold text-ink">Something went wrong</h1>
      <p className="text-sm text-ink-muted">
        Could not load this page right now. Please try again.
      </p>
      <div className="flex flex-wrap justify-center gap-2 text-sm font-semibold">
        <button
          type="button"
          onClick={reset}
          className="rounded-full bg-brand px-5 py-2 text-white hover:bg-brand-hover"
        >
          Try again
        </button>
        <Link
          href="/"
          className="rounded-full border border-sand bg-white px-5 py-2 text-ink hover:bg-sand-soft"
        >
          Back home
        </Link>
      </div>
    </div>
  );
}
