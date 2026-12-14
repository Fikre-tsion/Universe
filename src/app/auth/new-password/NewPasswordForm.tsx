"use client";

import Link from "next/link";
import { useActionState } from "react";
import { updatePassword } from "../actions";

const field =
  "mt-1 min-h-[44px] w-full rounded-xl border border-sand bg-white px-3 py-2 text-sm text-ink";

export default function NewPasswordForm() {
  const [message, action, pending] = useActionState(updatePassword, "");

  return (
    <form
      action={action}
      className="mx-auto max-w-sm space-y-4 rounded-3xl border border-sand bg-white p-6 shadow-xs sm:p-7"
    >
      <h1 className="text-2xl font-bold text-ink">Choose a new password</h1>
      <label className="block text-sm font-medium text-ink">
        New password (8+ characters)
        <input
          name="password"
          type="password"
          required
          minLength={8}
          maxLength={72}
          autoComplete="new-password"
          className={field}
        />
      </label>
      <label className="block text-sm font-medium text-ink">
        Confirm new password
        <input
          name="confirm"
          type="password"
          required
          minLength={8}
          maxLength={72}
          autoComplete="new-password"
          className={field}
        />
      </label>
      <button
        disabled={pending}
        className="w-full rounded-full bg-brand py-2.5 text-sm font-semibold text-white transition hover:bg-brand-hover disabled:opacity-50"
      >
        {pending ? "Saving..." : "Save password"}
      </button>
      {message && (
        <p className="text-sm font-medium text-rose-700" aria-live="polite">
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
