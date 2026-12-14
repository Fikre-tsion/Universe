import Link from "next/link";
import { notFound } from "next/navigation";
import ActionForm from "@/components/ActionForm";
import Badge from "@/components/Badge";
import SafeImage from "@/components/SafeImage";
import { formatPrice } from "@/lib/market";
import { getVerifiedUser } from "@/lib/supabase/server";
import { isUuid } from "@/lib/url";
import { moderate } from "./actions";
import NewOpportunity from "./NewOpportunity";
import ReasonInput from "./ReasonInput";

export const metadata = { title: "Moderation queue | Universe (prototype)" };

const button =
  "rounded-full border border-sand bg-white px-3.5 py-1.5 text-xs font-semibold text-ink hover:bg-sand-soft disabled:opacity-50";

const LISTING_SELECT =
  "id, version, title, category, description, price_etb, location_label, student_discount, campus, image_url, approved, blocked, promoted, businesses(name, contact)";

export default async function AdminPage() {
  const { supabase, user } = await getVerifiedUser();
  if (!user) notFound();

  const { data: isModerator } = await supabase.rpc("is_moderator");
  if (!isModerator) notFound();

  const openRes = await supabase
    .from("reports")
    .select("listing_id, reason, details")
    .eq("status", "open")
    .order("created_at")
    .limit(100);

  const open = openRes.data ?? [];
  const openIds = [
    ...new Set(open.map((r) => r.listing_id).filter((id) => isUuid(id))),
  ];

  const [pendingRes, reportedRes, hiddenRes] = await Promise.all([
    supabase
      .from("listings")
      .select(LISTING_SELECT)
      .eq("approved", false)
      .eq("blocked", false)
      .order("created_at")
      .limit(100),
    openIds.length
      ? supabase
          .from("listings")
          .select(LISTING_SELECT)
          .in("id", openIds)
          .eq("blocked", false)
      : Promise.resolve({ data: [], error: null }),
    supabase
      .from("listings")
      .select(LISTING_SELECT)
      .eq("blocked", true)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  const loadError =
    openRes.error || pendingRes.error || reportedRes.error || hiddenRes.error;

  const byId = new Map<string, NonNullable<typeof pendingRes.data>[number]>();
  for (const row of [...(pendingRes.data ?? []), ...(reportedRes.data ?? [])]) {
    byId.set(row.id, row);
  }
  const activeQueue = [...byId.values()];
  const hidden = hiddenRes.data ?? [];

  function renderListingCard(
    l: NonNullable<typeof pendingRes.data>[number],
  ) {
    const reports = open.filter((r) => r.listing_id === l.id);
    const business = l.businesses as unknown as {
      name: string;
      contact: string;
    } | null;

    return (
      <section
        key={l.id}
        className="space-y-3 rounded-2xl border border-sand bg-white p-4 text-sm shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-bold text-ink">{l.title}</p>
          <div className="flex gap-1.5">
            {l.promoted && <Badge tone="gold">Promoted</Badge>}
            <Badge tone={l.blocked ? "rose" : l.approved ? "brand" : "amber"}>
              {l.blocked ? "Hidden" : l.approved ? "Reported" : "Pending"}
            </Badge>
          </div>
        </div>

        {l.image_url && (
          <div className="h-36 w-56 overflow-hidden rounded-xl border border-sand bg-sand-soft">
            <SafeImage src={l.image_url} category={l.category} />
          </div>
        )}

        <p className="text-xs text-ink-muted">
          {l.category} · {formatPrice(l.price_etb)} · {l.location_label}
          {l.campus ? ` (${l.campus})` : ""}
        </p>
        {l.student_discount !== null && (
          <p className="text-xs font-semibold text-brand">
            Student discount: {l.student_discount}%
          </p>
        )}
        <p className="whitespace-pre-line text-ink">{l.description}</p>
        <p className="text-xs text-ink-muted">
          {business?.name} · {business?.contact}
        </p>
        {reports.map((r, i) => (
          <p key={i} className="text-xs font-medium text-rose-700">
            Report: {r.reason}. {r.details}
          </p>
        ))}

        <ActionForm action={moderate} className="flex flex-wrap gap-2 pt-1">
          <input type="hidden" name="id" value={l.id} />
          <input type="hidden" name="version" value={l.version} />
          <ReasonInput />
          <button name="action" value="approve" className={button}>
            {l.blocked ? "Restore" : "Approve"}
          </button>
          {!l.blocked && (
            <button name="action" value="hide" className={button}>
              Hide
            </button>
          )}
          {reports.length > 0 && (
            <button name="action" value="dismiss" className={button}>
              Dismiss report
            </button>
          )}
          {!l.blocked && (
            <button
              name="action"
              value={l.promoted ? "unpromote" : "promote"}
              className={button}
            >
              {l.promoted ? "Remove promoted" : "Mark promoted"}
            </button>
          )}
        </ActionForm>
      </section>
    );
  }

  return (
    <div className="max-w-2xl space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-ink">Moderation queue</h1>
        <Link
          href="/admin/opportunities"
          className="text-sm font-semibold text-brand underline"
        >
          Opportunity queue
        </Link>
      </div>

      <NewOpportunity />

      {loadError && (
        <p className="rounded-2xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
          Could not load part of the queue.
        </p>
      )}
      {!loadError && activeQueue.length === 0 && (
        <p className="text-sm text-ink-muted">
          No pending or reported offers to review.
        </p>
      )}

      {activeQueue.map(renderListingCard)}

      {hidden.length > 0 && (
        <details className="space-y-3 pt-4">
          <summary className="cursor-pointer text-sm font-semibold text-ink-muted">
            Recently hidden offers ({hidden.length})
          </summary>
          <div className="space-y-3 pt-2">{hidden.map(renderListingCard)}</div>
        </details>
      )}
    </div>
  );
}
