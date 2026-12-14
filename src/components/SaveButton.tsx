"use client";

import { Bookmark } from "lucide-react";
import { useSaved } from "@/lib/client";
import { t, useLang } from "./T";

export default function SaveButton({ id }: { id: string }) {
  const { savedIds, error, toggle } = useSaved();
  const lang = useLang();
  const saved = savedIds.includes(id);

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={() => void toggle(id)}
        aria-pressed={saved}
        className={
          "inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition active:scale-95 " +
          (saved
            ? "border-brand bg-brand text-white"
            : "border-sand bg-white text-ink-muted hover:border-brand/40 hover:text-brand")
        }
      >
        <Bookmark
          size={13}
          fill={saved ? "currentColor" : "none"}
          aria-hidden
        />
        {t(lang, saved ? "Saved" : "Save", saved ? "ተቀምጧል" : "አስቀምጥ")}
      </button>
      {error && (
        <span role="alert" className="text-[11px] text-rose-700">
          {error}
        </span>
      )}
    </div>
  );
}
