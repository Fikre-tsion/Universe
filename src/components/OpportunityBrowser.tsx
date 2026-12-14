"use client";

import { useState } from "react";
import { Bookmark, Search, X } from "lucide-react";
import {
  FACULTIES,
  TYPE_LABELS,
  TYPE_LABELS_AM,
  type Faculty,
  type Opportunity,
  type OpportunityType,
} from "@/lib/types";
import { useNow, useSaved } from "@/lib/client";
import { daysLeft } from "@/lib/dates";
import OpportunityCard from "./OpportunityCard";
import { t, useLang } from "./T";

export default function OpportunityBrowser({
  items,
  initialNow,
}: {
  items: Opportunity[];
  initialNow: number | null;
}) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<OpportunityType | "all">("all");
  const [faculty, setFaculty] = useState<Faculty>("All faculties");
  const [savedOnly, setSavedOnly] = useState(false);
  const now = useNow(initialNow);
  const { savedIds } = useSaved();
  const lang = useLang();
  const q = query.trim().toLowerCase();

  const hasFilters =
    q !== "" ||
    type !== "all" ||
    faculty !== "All faculties" ||
    savedOnly;

  function clearAll() {
    setQuery("");
    setType("all");
    setFaculty("All faculties");
    setSavedOnly(false);
  }

  const results = items
    .filter((o) =>
      savedOnly ? savedIds.includes(o.id) : daysLeft(o.deadline, now) !== -1,
    )
    .filter((o) => type === "all" || o.type === type)
    .filter(
      (o) =>
        faculty === "All faculties" ||
        o.faculties.includes("All faculties") ||
        o.faculties.includes(faculty),
    )
    .filter((o) =>
      [o.title, o.provider, o.summary, o.eligibility]
        .join(" ")
        .toLowerCase()
        .includes(q),
    )
    .sort((a, b) => a.deadline.localeCompare(b.deadline));

  const savedCount = items.filter((o) => savedIds.includes(o.id)).length;

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search
          size={16}
          className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-muted"
          aria-hidden
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label={t(lang, "Search opportunities", "እድሎችን ይፈልጉ")}
          placeholder={t(
            lang,
            "Search scholarships, internships, providers...",
            "ስኮላርሺፕ፣ ልምምድ ወይም አቅራቢ ይፈልጉ...",
          )}
          className="min-h-[44px] w-full rounded-xl border border-sand bg-white pr-10 pl-10 text-sm text-ink placeholder:text-ink-muted"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label={t(lang, "Clear search", "ፍለጋ አጽዳ")}
            className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-ink-muted hover:bg-sand-soft hover:text-ink"
          >
            <X size={15} aria-hidden />
          </button>
        )}
      </div>

      <div
        role="group"
        aria-label={t(lang, "Filter by type", "በአይነት አጣራ")}
        className="no-scrollbar flex gap-2 overflow-x-auto pb-1"
      >
        <button
          type="button"
          onClick={() => setType("all")}
          aria-pressed={type === "all"}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
            type === "all"
              ? "bg-brand text-white"
              : "border border-sand bg-white text-ink-muted hover:text-ink"
          }`}
        >
          {t(lang, "All types", "ሁሉም")}
        </button>
        {(Object.keys(TYPE_LABELS) as OpportunityType[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setType(key)}
            aria-pressed={type === key}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              type === key
                ? "bg-brand text-white"
                : "border border-sand bg-white text-ink-muted hover:text-ink"
            }`}
          >
            {t(lang, TYPE_LABELS[key], TYPE_LABELS_AM[key])}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSavedOnly((v) => !v)}
          aria-pressed={savedOnly}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
            savedOnly
              ? "border-brand bg-brand text-white"
              : "border-sand bg-white text-ink-muted hover:text-ink"
          }`}
        >
          <Bookmark
            size={13}
            fill={savedOnly ? "currentColor" : "none"}
            aria-hidden
          />
          {t(lang, `Saved (${savedCount})`, `የተቀመጡ (${savedCount})`)}
        </button>

        <select
          value={faculty}
          onChange={(e) => setFaculty(e.target.value as Faculty)}
          aria-label={t(lang, "Faculty", "ፋኩልቲ")}
          className="rounded-full border border-sand bg-white px-3.5 py-1.5 text-xs font-semibold text-ink"
        >
          {FACULTIES.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>

        {hasFilters && (
          <button
            type="button"
            onClick={clearAll}
            className="text-xs font-semibold text-brand underline"
          >
            {t(lang, "Clear filters", "ማጣሪያ አጽዳ")}
          </button>
        )}
      </div>

      <p className="text-xs font-medium text-ink-muted" aria-live="polite">
        {t(
          lang,
          `${results.length} ${results.length === 1 ? "opportunity" : "opportunities"}, nearest deadline first`,
          `${results.length} እድሎች (ቀናቸው ቅርብ የሆኑት መጀመሪያ)`,
        )}
      </p>

      {results.length === 0 ? (
        <div className="space-y-3 rounded-2xl border border-dashed border-sand bg-white p-8 text-center text-sm text-ink-muted">
          <p>
            {t(
              lang,
              "Nothing matches your current filters.",
              "ከተመረጡት ማጣሪያዎች ጋር የሚመሳሰል የለም።",
            )}
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={clearAll}
              className="rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover"
            >
              {t(lang, "Clear all filters", "ሁሉንም ማጣሪያዎች አጽዳ")}
            </button>
          )}
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {results.map((o) => (
            <li key={o.id} className="flex">
              <OpportunityCard
                item={o}
                daysLeft={daysLeft(o.deadline, now)}
                lang={lang}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
