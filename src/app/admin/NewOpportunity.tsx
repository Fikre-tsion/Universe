import { revalidatePath } from "next/cache";
import ActionForm, { type Result } from "@/components/ActionForm";
import { todayEAT } from "@/lib/dates";
import { getVerifiedUser } from "@/lib/supabase/server";
import {
  FACULTIES,
  normalizeText,
  TYPE_LABELS,
  type OpportunityType,
} from "@/lib/types";
import { safeHttpsUrl } from "@/lib/url";

const field =
  "mt-1 w-full rounded-xl border border-sand bg-white px-3 py-2 text-sm text-ink";

const MODES = ["onsite", "online", "hybrid"];

async function publish(_: Result, form: FormData): Promise<Result> {
  "use server";
  const { supabase, user } = await getVerifiedUser();
  if (!user) return { message: "Sign in required." };

  const title = normalizeText(form.get("title"));
  const provider = normalizeText(form.get("provider"));
  const summary = normalizeText(form.get("summary"));
  const eligibility = normalizeText(form.get("eligibility"));
  const location = normalizeText(form.get("location"));
  const deadline = String(form.get("deadline") ?? "").trim();
  const type = String(form.get("type") ?? "");
  const mode = String(form.get("mode") ?? "");
  const faculty = String(form.get("faculty") ?? "All faculties");
  const applyUrl = safeHttpsUrl(String(form.get("apply_url") ?? ""), 500);
  const providerReviewed = form.get("provider_reviewed") === "on";

  if (title.length < 3 || title.length > 150) {
    return { message: "Title must be 3–150 characters." };
  }
  if (!provider || !summary || !eligibility || !location) {
    return { message: "Fill in all required text fields." };
  }
  if (!(type in TYPE_LABELS) || !MODES.includes(mode)) {
    return { message: "Select a valid type and mode." };
  }
  if (!FACULTIES.includes(faculty as (typeof FACULTIES)[number])) {
    return { message: "Select a valid faculty." };
  }
  if (!applyUrl) {
    return { message: "Apply URL must be a valid public https:// link." };
  }
  if (!deadline || deadline < todayEAT()) {
    return { message: "Deadline is missing or in the past." };
  }

  const { error } = await supabase.from("opportunities").insert({
    title,
    type,
    provider,
    provider_reviewed: providerReviewed,
    summary,
    eligibility,
    deadline,
    mode,
    location,
    faculties: [faculty],
    apply_url: applyUrl,
    published: true,
  });

  if (error) return { message: "Could not publish. Check permissions/fields." };
  revalidatePath("/");
  revalidatePath("/opportunities");
  revalidatePath("/admin/opportunities");
  return { ok: true, message: "Published." };
}

export default function NewOpportunity() {
  return (
    <details className="rounded-2xl border border-sand bg-white p-4 shadow-xs">
      <summary className="cursor-pointer font-bold text-brand">
        New opportunity
      </summary>
      <ActionForm action={publish} resetOnOk className="mt-3 space-y-3">
        <label className="block text-xs font-semibold text-ink">
          Title
          <input
            name="title"
            required
            minLength={3}
            maxLength={150}
            placeholder="e.g. Undergraduate Summer Research"
            className={field}
          />
        </label>
        <label className="block text-xs font-semibold text-ink">
          Provider
          <input
            name="provider"
            required
            placeholder="Organization or club name"
            className={field}
          />
        </label>
        <label className="block text-xs font-semibold text-ink">
          Summary
          <input
            name="summary"
            required
            placeholder="1–2 sentence overview"
            className={field}
          />
        </label>
        <label className="block text-xs font-semibold text-ink">
          Eligibility
          <input
            name="eligibility"
            required
            placeholder="e.g. Year 2+ Computing students"
            className={field}
          />
        </label>
        <label className="block text-xs font-semibold text-ink">
          Location
          <input
            name="location"
            required
            placeholder="e.g. Online or 4 Kilo Hall"
            className={field}
          />
        </label>
        <label className="block text-xs font-semibold text-ink">
          Application link (https://)
          <input
            name="apply_url"
            type="url"
            required
            placeholder="https://..."
            className={field}
          />
        </label>
        <label className="block text-xs font-semibold text-ink">
          Deadline (EAT)
          <input name="deadline" type="date" required className={field} />
        </label>
        <label className="block text-xs font-semibold text-ink">
          Type
          <select name="type" className={field}>
            {(Object.keys(TYPE_LABELS) as OpportunityType[]).map((v) => (
              <option key={v} value={v}>
                {TYPE_LABELS[v]}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-xs font-semibold text-ink">
          Faculty
          <select
            name="faculty"
            defaultValue="All faculties"
            className={field}
          >
            {FACULTIES.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-xs font-semibold text-ink">
          Mode
          <select name="mode" className={field}>
            {MODES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-xs text-ink-muted">
          <input name="provider_reviewed" type="checkbox" /> Mark as provider
          reviewed
        </label>
        <button className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white hover:bg-brand-hover disabled:opacity-50">
          Publish
        </button>
      </ActionForm>
    </details>
  );
}
