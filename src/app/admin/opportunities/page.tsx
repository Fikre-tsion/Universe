import Link from "next/link";
import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";
import ActionForm, { type Result } from "@/components/ActionForm";
import Badge from "@/components/Badge";
import { getVerifiedUser } from "@/lib/supabase/server";
import { isUuid } from "@/lib/url";
import ReasonInput from "../ReasonInput";

export const metadata = { title: "Opportunity queue | Universe (prototype)" };

async function moderateOpportunity(
  _: Result,
  form: FormData,
): Promise<Result> {
  "use server";
  const { supabase, user } = await getVerifiedUser();
  if (!user) return { message: "Sign in required." };

  const id = String(form.get("id") ?? "").trim();
  const action = String(form.get("action") ?? "");
  const reason = String(form.get("reason") ?? "").trim();

  if (!isUuid(id)) return { message: "Invalid opportunity." };
  if (reason.length < 3) {
    return { message: "Enter a reason (at least 3 characters)." };
  }

  if (action === "review_ok" || action === "review_clear") {
    const { error } = await supabase.rpc("set_opportunity_reviewed", {
      p_id: id,
      p_reviewed: action === "review_ok",
      p_reason: reason,
    });
    if (error) return { message: "Could not update reviewed flag." };
  } else {
    const { error } = await supabase.rpc("moderate_opportunity", {
      p_id: id,
      p_action: action,
      p_reason: reason,
    });
    if (error) return { message: "Could not save. Try again." };
  }

  revalidatePath("/");
  revalidatePath("/opportunities");
  revalidatePath(`/opportunities/${id}`);
  revalidatePath("/admin/opportunities");
  return { ok: true, message: "Done." };
}

const button =
  "rounded-full border border-sand bg-white px-3.5 py-1.5 text-xs font-semibold text-ink hover:bg-sand-soft disabled:opacity-50";

const OPP_SELECT =
  "id, title, provider, provider_reviewed, summary, deadline, apply_url, published, opportunity_reports(reason, details, status)";

export default async function AdminOpportunitiesPage() {
  const { supabase, user } = await getVerifiedUser();
  if (!user) notFound();

  const { data: isModerator } = await supabase.rpc("is_moderator");
  if (!isModerator) notFound();

  const openRes = await supabase
    .from("opportunity_reports")
    .select("opportunity_id")
    .eq("status", "open")
    .limit(100);

  const openIds = [
    ...new Set(
      (openRes.data ?? [])
        .map((r) => r.opportunity_id)
        .filter((id) => isUuid(id)),
    ),
  ];

  const [unpublishedRes, reportedRes] = await Promise.all([
    supabase
      .from("opportunities")
      .select(OPP_SELECT)
      .eq("published", false)
      .order("created_at", { ascending: false })
      .limit(100),
    openIds.length
      ? supabase.from("opportunities").select(OPP_SELECT).in("id", openIds)
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (openRes.error || unpublishedRes.error || reportedRes.error) {
    return <p>Could not load the queue.</p>;
  }

  const byId = new Map<
    string,
    NonNullable<typeof unpublishedRes.data>[number]
  >();
  for (const row of [
    ...(unpublishedRes.data ?? []),
    ...(reportedRes.data ?? []),
  ]) {
    byId.set(row.id, row);
  }
  const queue = [...byId.values()];

  return (
    <div className="max-w-2xl space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-ink">Opportunity queue</h1>
        <Link href="/admin" className="text-sm font-semibold text-brand underline">
          Market queue
        </Link>
      </div>
      {queue.length === 0 && (
        <p className="text-sm text-ink-muted">Nothing to review.</p>
      )}

      {queue.map((o) => {
        const reports = o.opportunity_reports.filter(
          (r) => r.status === "open",
        );
        return (
          <section
            key={o.id}
            className="space-y-2 rounded-2xl border border-sand bg-white p-4 text-sm shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-bold text-ink">{o.title}</p>
              <div className="flex gap-1.5">
                {o.provider_reviewed && <Badge tone="brand">Reviewed</Badge>}
                <Badge tone={o.published ? "rose" : "amber"}>
                  {o.published ? "Reported" : "Unpublished"}
                </Badge>
              </div>
            </div>
            <p className="text-xs text-ink-muted">
              {o.provider} · {o.deadline}
            </p>
            <p className="text-ink">{o.summary}</p>
            <p className="break-all text-xs text-ink-muted">{o.apply_url}</p>
            {reports.map((r, i) => (
              <p key={i} className="text-xs font-medium text-rose-700">
                Report: {r.reason}. {r.details}
              </p>
            ))}
            <ActionForm
              action={moderateOpportunity}
              className="flex flex-wrap gap-2 pt-1"
            >
              <input type="hidden" name="id" value={o.id} />
              <ReasonInput />
              {!o.published && (
                <button name="action" value="publish" className={button}>
                  Publish
                </button>
              )}
              {o.published && (
                <>
                  <button name="action" value="hide" className={button}>
                    Hide
                  </button>
                  <button name="action" value="dismiss" className={button}>
                    Dismiss report
                  </button>
                </>
              )}
              <button
                name="action"
                value={o.provider_reviewed ? "review_clear" : "review_ok"}
                className={button}
              >
                {o.provider_reviewed ? "Clear reviewed" : "Mark reviewed"}
              </button>
            </ActionForm>
          </section>
        );
      })}
    </div>
  );
}
