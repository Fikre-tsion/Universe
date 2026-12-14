"use client";

import Link from "next/link";
import { Flag } from "lucide-react";
import ActionForm from "@/components/ActionForm";
import { REPORT_REASONS } from "@/lib/types";
import { reportListing } from "./actions";

const field =
  "w-full rounded-xl border border-sand bg-white px-3 py-2 text-sm text-ink";

export default function ReportBox({
  listingId,
  kind = "listing",
  isSignedIn = false,
  nextPath = "/market",
}: {
  listingId: string;
  kind?: "listing" | "opportunity";
  isSignedIn?: boolean;
  nextPath?: string;
}) {
  const label =
    kind === "opportunity" ? "Report this opportunity" : "Report this offer";

  if (!isSignedIn) {
    return (
      <p className="text-xs text-ink-muted">
        Spot a scam or wrong info?{" "}
        <Link
          href={`/auth/sign-in?next=${encodeURIComponent(nextPath)}`}
          className="font-semibold text-brand underline"
        >
          Sign in to {label.toLowerCase()}
        </Link>
        .
      </p>
    );
  }

  return (
    <details className="text-sm">
      <summary className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-sand bg-white px-3.5 py-1.5 text-xs font-medium text-ink-muted transition hover:text-rose-700">
        <Flag size={13} aria-hidden />
        {label}
      </summary>
      <ActionForm
        action={reportListing}
        resetOnOk
        className="mt-3 space-y-3 rounded-2xl border border-sand bg-white p-4"
      >
        <input type="hidden" name="id" value={listingId} />
        <input type="hidden" name="kind" value={kind} />
        <select name="reason" aria-label="Reason" className={field}>
          {REPORT_REASONS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
        <textarea
          name="details"
          maxLength={500}
          rows={3}
          aria-label="Details"
          placeholder="Details (optional)"
          className={field}
        />
        <button className="rounded-full border border-rose-700 px-4 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50">
          Send report
        </button>
      </ActionForm>
    </details>
  );
}
