"use client";

import Link from "next/link";
import { startTransition, useActionState, useState } from "react";
import { authenticate, type AuthState } from "../actions";

const field =
  "mt-1 min-h-[44px] w-full rounded-xl border border-sand bg-white px-3 py-2 text-sm text-ink";

export default function SignInForm({
  nextPath,
  invalidLink,
}: {
  nextPath: string;
  invalidLink: boolean;
}) {
  const [state, dispatch, pending] = useActionState<AuthState, FormData>(
    authenticate,
    { message: "", email: "", consent: false },
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [consent, setConsent] = useState(false);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const submitter = (e.nativeEvent as SubmitEvent).submitter;
        const data = new FormData(e.currentTarget, submitter);
        startTransition(() => dispatch(data));
      }}
      className="mx-auto max-w-sm space-y-4 rounded-3xl border border-sand bg-white p-6 shadow-xs sm:p-7"
    >
      <input type="hidden" name="next" value={nextPath} />
      <h1 className="text-2xl font-bold text-ink">Sign in or create account</h1>

      {invalidLink && (
        <p
          role="alert"
          className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900"
        >
          That confirmation link is invalid or expired. Sign in or request a new
          account link.
        </p>
      )}

      <label className="block text-sm font-medium text-ink">
        Email
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={field}
        />
      </label>

      <label className="block text-sm font-medium text-ink">
        Password (8+ characters)
        <input
          name="password"
          type="password"
          required
          minLength={8}
          maxLength={72}
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={field}
        />
      </label>

      <button
        name="intent"
        value="signin"
        disabled={pending}
        className="w-full rounded-full bg-brand py-2.5 text-sm font-semibold text-white transition hover:bg-brand-hover disabled:opacity-50"
      >
        {pending ? "Please wait..." : "Sign in"}
      </button>

      <div className="space-y-3 rounded-2xl border border-sand bg-cream p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-ink-muted">
          New here?
        </p>
        <label className="flex gap-2 text-xs leading-relaxed text-ink-muted">
          <input
            name="consent"
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5"
          />
          <span>
            I have read the{" "}
            <Link
              href="/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brand underline"
            >
              privacy notice
            </Link>{" "}
            and agree to Universe storing my data. Needed only to create an
            account.
          </span>
        </label>
        <button
          name="intent"
          value="signup"
          disabled={pending}
          className="w-full rounded-full border border-sand bg-white py-2 text-sm font-semibold text-ink transition hover:bg-sand-soft disabled:opacity-50"
        >
          Create account
        </button>
      </div>

      {state.message && (
        <p
          role="status"
          aria-live="polite"
          className={`text-sm font-medium ${
            state.ok ? "text-emerald-700" : "text-rose-700"
          }`}
        >
          {state.message}
        </p>
      )}

      <Link
        href="/auth/forgot"
        className="block text-center text-xs font-semibold text-brand underline"
      >
        Forgot your password?
      </Link>
    </form>
  );
}
