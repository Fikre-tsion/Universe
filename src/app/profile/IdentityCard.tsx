import Link from "next/link";
import { revalidatePath } from "next/cache";
import { ChevronRight, ShieldCheck, Store } from "lucide-react";
import ActionForm, { type Result } from "@/components/ActionForm";
import Badge from "@/components/Badge";
import { getVerifiedUser } from "@/lib/supabase/server";

async function addAffiliation(_: Result, form: FormData): Promise<Result> {
  "use server";
  const { supabase, user } = await getVerifiedUser();
  if (!user) return { message: "Please sign in again." };

  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!email) return { message: "Enter your @aau.edu.et email." };

  const { error } = await supabase
    .from("institutional_affiliations")
    .insert({ email });

  if (error) {
    if (error.code === "23505") {
      return { message: "An affiliation is already added to this account." };
    }
    return { message: "Enter a valid @aau.edu.et email address." };
  }
  revalidatePath("/profile");
  return { ok: true, message: "Affiliation added." };
}

async function removeAffiliation(): Promise<Result> {
  "use server";
  const { supabase, user } = await getVerifiedUser();
  if (!user) return { message: "Please sign in again." };

  const { error } = await supabase
    .from("institutional_affiliations")
    .delete()
    .eq("user_id", user.id);

  if (error) return { message: "Could not remove affiliation." };
  revalidatePath("/profile");
  return { ok: true, message: "Affiliation removed." };
}

const STATUS: Record<string, string> = {
  pending: "Declared (manual confirmation only in this prototype)",
  verified: "Affiliation confirmed",
  expired: "Expired. Your personal account stays.",
};

export default async function IdentityCard({ userId }: { userId: string }) {
  const { supabase } = await getVerifiedUser();
  const [affiliation, business, moderator] = await Promise.all([
    supabase
      .from("institutional_affiliations")
      .select("email, status")
      .eq("user_id", userId)
      .maybeSingle(),
    supabase
      .from("businesses")
      .select("name")
      .eq("owner_id", userId)
      .maybeSingle(),
    supabase.rpc("is_moderator"),
  ]);
  const a = affiliation.data;

  return (
    <section className="space-y-4 rounded-2xl border border-sand bg-white p-5 text-sm shadow-xs">
      <div className="space-y-2">
        <h2 className="font-bold text-ink">One account, multiple roles</h2>
        <div className="flex flex-wrap gap-2">
          <Badge>Member</Badge>
          {a?.status === "verified" && <Badge tone="brand">AAU affiliate</Badge>}
          {business.data && <Badge tone="gold">Business owner</Badge>}
          {moderator.data && <Badge tone="violet">Moderator</Badge>}
        </div>
      </div>

      {a ? (
        <div className="space-y-1.5 rounded-xl bg-cream p-3">
          <p className="font-medium text-ink">AAU email: {a.email}</p>
          <p className="text-xs text-ink-muted">{STATUS[a.status]}</p>
          <ActionForm action={removeAffiliation}>
            <button className="text-xs font-semibold text-rose-700 underline disabled:opacity-50">
              Remove affiliation
            </button>
          </ActionForm>
        </div>
      ) : (
        <ActionForm action={addAffiliation} className="space-y-2">
          <label className="block text-xs font-semibold text-ink">
            Add AAU email affiliation (optional)
            <div className="mt-1 flex flex-wrap gap-2">
              <input
                name="email"
                type="email"
                required
                aria-label="AAU email"
                placeholder="name@aau.edu.et"
                className="min-w-48 flex-1 rounded-xl border border-sand bg-white px-3 py-2 text-sm"
              />
              <button className="rounded-full border border-sand bg-white px-4 py-2 text-xs font-semibold text-ink hover:bg-sand-soft disabled:opacity-50">
                Add affiliation
              </button>
            </div>
          </label>
        </ActionForm>
      )}

      <div className="grid gap-2 border-t border-sand-soft pt-3 sm:grid-cols-2">
        <Link
          href="/market/manage"
          className="flex items-center justify-between rounded-xl bg-brand-tint px-3.5 py-2.5 text-xs font-semibold text-brand transition hover:brightness-95"
        >
          <span className="flex items-center gap-2">
            <Store size={15} aria-hidden />
            {business.data ? `Seller Hub (${business.data.name})` : "Sell on campus"}
          </span>
          <ChevronRight size={14} aria-hidden />
        </Link>

        {moderator.data && (
          <Link
            href="/admin"
            className="flex items-center justify-between rounded-xl bg-violet-100 px-3.5 py-2.5 text-xs font-semibold text-violet-900 transition hover:brightness-95"
          >
            <span className="flex items-center gap-2">
              <ShieldCheck size={15} aria-hidden />
              Moderation queue
            </span>
            <ChevronRight size={14} aria-hidden />
          </Link>
        )}
      </div>

      <p className="text-xs text-ink-muted">
        An affiliation does not prove current enrollment.
      </p>
    </section>
  );
}
