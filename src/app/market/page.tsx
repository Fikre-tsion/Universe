import Link from "next/link";
import { MapPin, Percent, Plus } from "lucide-react";
import ListingCard from "@/components/ListingCard";
import T from "@/components/T";
import { CAMPUSES, CATEGORIES } from "@/lib/market";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Market | Universe (prototype)" };

type Props = {
  searchParams: Promise<{
    q?: string;
    category?: string;
    campus?: string;
    discount?: string;
  }>;
};

const field =
  "min-h-[42px] rounded-xl border border-sand bg-white px-3 py-2 text-sm text-ink";

function buildQuery(params: {
  q?: string;
  category?: string;
  campus?: string;
  discount?: string;
}) {
  const out: Record<string, string> = {};
  if (params.q) out.q = params.q;
  if (params.category) out.category = params.category;
  if (params.campus) out.campus = params.campus;
  if (params.discount === "1") out.discount = "1";
  return out;
}

export default async function MarketPage({ searchParams }: Props) {
  const raw = await searchParams;
  const q = (raw.q ?? "").trim().slice(0, 100);
  const category = CATEGORIES.includes(raw.category ?? "")
    ? raw.category!
    : "";
  const campus = CAMPUSES.includes(raw.campus ?? "") ? raw.campus! : "";
  const discountOnly = raw.discount === "1";

  const supabase = await createClient();

  let query = supabase
    .from("listings")
    .select(
      "id, title, category, price_etb, location_label, student_discount, promoted, image_url",
    )
    .eq("approved", true)
    .eq("paused", false)
    .order("promoted", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(50);

  if (q) query = query.ilike("title", `%${q.replace(/[\\%_]/g, "\\$&")}%`);
  if (category) query = query.eq("category", category);
  if (campus) query = query.eq("campus", campus);
  if (discountOnly) query = query.not("student_discount", "is", null);

  const { data, error } = await query;
  const hasFilters = Boolean(q || category || campus || discountOnly);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            <T en="Campus Market" am="የካምፓስ ገበያ" />
          </h1>
          <p className="text-sm text-ink-muted">
            <T
              en="Moderated offers around AAU gates with optional student discounts."
              am="በካምፓስ ዙሪያ የተገመገሙ አቅርቦቶችና የተማሪ ቅናሾች።"
            />
          </p>
        </div>
        <Link
          href="/market/manage"
          className="inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-hover active:scale-95"
        >
          <Plus size={15} aria-hidden />
          <T en="Sell / Post offer" am="ይሽጡ / ያስተዋውቁ" />
        </Link>
      </div>

      <nav
        aria-label="Campus"
        className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 text-xs font-semibold"
      >
        {["", ...CAMPUSES].map((c) => {
          const active = campus === c;
          return (
            <Link
              key={c || "all"}
              href={{
                pathname: "/market",
                query: buildQuery({
                  q,
                  category,
                  campus: c,
                  discount: discountOnly ? "1" : "",
                }),
              }}
              aria-current={active ? "page" : undefined}
              className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-4 py-1.5 transition ${
                active
                  ? "border-brand bg-brand text-white"
                  : "border-sand bg-white text-ink-muted hover:text-ink"
              }`}
            >
              {c === "" && <MapPin size={12} aria-hidden />}
              {c || "All campuses"}
            </Link>
          );
        })}

        <Link
          href={{
            pathname: "/market",
            query: buildQuery({
              q,
              category,
              campus,
              discount: discountOnly ? "" : "1",
            }),
          }}
          aria-pressed={discountOnly}
          className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-4 py-1.5 transition ${
            discountOnly
              ? "border-brand bg-brand-tint text-brand"
              : "border-sand bg-white text-ink-muted hover:text-ink"
          }`}
        >
          <Percent size={12} aria-hidden />
          <T en="Student discounts" am="የተማሪ ቅናሽ" />
        </Link>
      </nav>

      <form
        key={`${q}:${category}:${campus}:${discountOnly}`}
        className="flex flex-wrap items-center gap-2 rounded-2xl border border-sand bg-white p-2.5 shadow-xs"
      >
        {campus && <input type="hidden" name="campus" value={campus} />}
        {discountOnly && <input type="hidden" name="discount" value="1" />}
        <input
          name="q"
          type="search"
          defaultValue={q}
          maxLength={100}
          aria-label="Search titles"
          placeholder="Search food, books, repairs..."
          className={`${field} min-w-44 flex-1`}
        />
        <select
          name="category"
          defaultValue={category}
          aria-label="Category"
          className={field}
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <button className="min-h-[42px] rounded-xl bg-brand px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-hover active:scale-95">
          <T en="Search" am="ፈልግ" />
        </button>
        {hasFilters && (
          <Link
            href="/market"
            className="px-2 text-xs font-semibold text-brand underline"
          >
            <T en="Reset" am="አጽዳ" />
          </Link>
        )}
      </form>

      {!error && (
        <p className="text-xs font-medium text-ink-muted" aria-live="polite">
          {data.length} {data.length === 1 ? "offer" : "offers"} shown
        </p>
      )}

      {error ? (
        <p className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          Could not load the market. Please refresh.
        </p>
      ) : data.length === 0 ? (
        <div className="space-y-3 rounded-2xl border border-dashed border-sand bg-white p-8 text-center text-sm text-ink-muted">
          <p>No offers found for these filters.</p>
          {hasFilters && (
            <Link
              href="/market"
              className="inline-block rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover"
            >
              Reset filters
            </Link>
          )}
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((l) => (
            <li key={l.id}>
              <ListingCard item={l} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
