"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestReset } from "../actions";

export default function ForgotForm({ invalidLink }: { invalidLink: boolean }) {
  const [message, action, pending] = useActionState(requestReset, "");

  return (
    <form
      action={action}
      className="mx-auto max-w-sm space-y-4 rounded-3xl border border-sand bg-white p-6 shadow-xs sm:p-7"
    >
      <h1 className="text-2xl font-bold text-ink">Reset your password</h1>

      {invalidLink && (
        <p
          role="alert"
          className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900"
        >
          That reset link is invalid or expired. Enter your email to request a
          new one.
        </p>
      )}

      <label className="block text-sm font-medium text-ink">
        Email
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          className="mt-1 min-h-[44px] w-full rounded-xl border border-sand bg-white px-3 py-2 text-sm text-ink"
        />
      </label>
      <button
        disabled={pending}
        className="w-full rounded-full bg-brand py-2.5 text-sm font-semibold text-white transition hover:bg-brand-hover disabled:opacity-50"
      >
        {pending ? "Sending..." : "Send reset link"}
      </button>
      {message && (
        <p className="text-sm text-ink" aria-live="polite">
          {message}
        </p>
      )}
      <Link
        href="/auth/sign-in"
        className="block text-center text-xs font-semibold text-brand underline"
      >
        Back to sign in
      </Link>
    </form>
  );
}
