"use client";

import { useState } from "react";
import { Check, ExternalLink, Share2 } from "lucide-react";
import { useNow } from "@/lib/client";
import { daysLeft, deadlineLabel } from "@/lib/dates";
import SaveButton from "./SaveButton";
import { t, useLang } from "./T";

export default function OpportunityActions({
  id,
  deadline,
  applyUrl,
  initialNow = null,
}: {
  id: string;
  deadline: string;
  applyUrl: string;
  initialNow?: number | null;
}) {
  const days = daysLeft(deadline, useNow(initialNow));
  const lang = useLang();
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);

  async function shareLink() {
    const url = window.location.href;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: document.title, url });
        return;
      } catch {
        // Fallback to clipboard copy if user cancelled or share unsupported.
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setMessage(t(lang, "Link copied.", "ሊንኩ ተቀድቷል።"));
    } catch {
      setMessage(
        t(
          lang,
          "Could not copy. Copy the address from your browser.",
          "መቅዳት አልተቻለም። ከአሳሽዎ አድራሻውን ይቅዱ።",
        ),
      );
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-ink">
        {deadlineLabel(deadline, days, lang)}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        {days !== -1 && (
          <a
            href={applyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-hover active:scale-95"
          >
            <span>
              {t(lang, "Go to provider site", "ወደ አቅራቢው ድረ-ገጽ ይሂዱ")}
            </span>
            <ExternalLink size={15} aria-hidden />
          </a>
        )}
        <SaveButton id={id} />
        <button
          type="button"
          onClick={() => void shareLink()}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-sand bg-white px-3.5 py-1.5 text-xs font-semibold text-ink transition hover:bg-sand-soft active:scale-95"
        >
          {copied ? (
            <Check size={14} className="text-brand" aria-hidden />
          ) : (
            <Share2 size={14} aria-hidden />
          )}
          {t(lang, copied ? "Copied" : "Share / Copy", copied ? "ተቀድቷል" : "አጋራ / ቅዳ")}
        </button>
      </div>
      {message && (
        <p className="text-xs text-ink-muted" aria-live="polite">
          {message}
        </p>
      )}
    </div>
  );
}
