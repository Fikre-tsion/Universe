import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus, TicketCheck } from "lucide-react";
import ActionForm from "@/components/ActionForm";
import Badge from "@/components/Badge";
import { CAMPUSES, CATEGORIES } from "@/lib/market";
import { getVerifiedUser } from "@/lib/supabase/server";
import {
  changeListing,
  createBusiness,
  redeemCode,
  saveListing,
  updateBusiness,
} from "./actions";

export const metadata = { title: "Seller Hub | Universe (prototype)" };

const field =
  "mt-1 w-full rounded-xl border border-sand bg-white px-3 py-2 text-sm text-ink";
const button =
  "rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-hover disabled:opacity-50";

type Listing = {
  id: string;
  title: string;
  category: string;
  description: string;
  price_etb: number | null;
  location_label: string;
  student_discount: number | null;
  campus: string | null;
  image_url: string | null;
};

function Fields({ l }: { l?: Listing }) {
  return (
    <>
      {l && <input type="hidden" name="id" value={l.id} />}
      <label className="block text-xs font-semibold text-ink">
        Title
        <input
          name="title"
          required
          minLength={3}
          maxLength={100}
          defaultValue={l?.title ?? ""}
          placeholder="e.g. Shiro lunch box"
          className={field}
        />
      </label>
      <label className="block text-xs font-semibold text-ink">
        Category
        <select
          name="category"
          defaultValue={l?.category}
          className={field}
        >
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label className="block text-xs font-semibold text-ink">
        Description
        <textarea
          name="description"
          required
          minLength={10}
          maxLength={1000}
          rows={3}
          defaultValue={l?.description}
          placeholder="Describe item condition, portion, or service details"
          className={field}
        />
      </label>
      <label className="block text-xs font-semibold text-ink">
        Campus
        <select
          name="campus"
          defaultValue={l?.campus ?? ""}
          className={field}
        >
          <option value="">No specific campus</option>
          {CAMPUSES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label className="block text-xs font-semibold text-ink">
        Area or gate
        <input
          name="location"
          required
          minLength={2}
          maxLength={80}
          defaultValue={l?.location_label ?? ""}
          placeholder="e.g. 6 Kilo Main Gate"
          className={field}
        />
      </label>
      <label className="block text-xs font-semibold text-ink">
        Price in ETB (optional)
        <input
          name="price"
          type="number"
          min={0}
          step="0.01"
          defaultValue={l?.price_etb ?? ""}
          placeholder="Leave blank for Contact for price"
          className={field}
        />
      </label>
      <label className="block text-xs font-semibold text-ink">
        Student discount % (optional)
        <input
          name="discount"
          type="number"
          min={1}
          max={90}
          defaultValue={l?.student_discount ?? ""}
          placeholder="1 to 90"
          className={field}
        />
      </label>
      <label className="block text-xs font-semibold text-ink">
        Image link, https:// (optional)
        <input
          name="image_url"
          type="url"
          maxLength={500}
          defaultValue={l?.image_url ?? ""}
          placeholder="https://..."
          className={field}
        />
      </label>
    </>
  );
}

export default async function ManagePage() {
  const { supabase, user } = await getVerifiedUser();
  if (!user) redirect("/auth/sign-in?next=%2Fmarket%2Fmanage");

  const [businessRes, listingsRes, countsRes] = await Promise.all([
    supabase
      .from("businesses")
      .select("name, contact")
      .eq("owner_id", user.id)
      .maybeSingle(),
    supabase
      .from("listings")
      .select(
        "id, title, category, description, price_etb, location_label, student_discount, campus, image_url, paused, approved, blocked",
      )
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false }),
    supabase.rpc("my_listing_redemption_counts"),
  ]);

  if (businessRes.error || listingsRes.error) {
    return (
      <p className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
        Could not load your seller dashboard. Please refresh.
      </p>
    );
  }

  const business = businessRes.data;
  const listings = listingsRes.data ?? [];
  const stats: Record<string, { claims: number; redeemed: number }> = {};
  for (const c of (countsRes.data ?? []) as {
    listing_id: string;
    claims: number;
    redeemed: number;
  }[]) {
    stats[c.listing_id] = {
      claims: Number(c.claims),
      redeemed: Number(c.redeemed),
    };
  }

  if (!business) {
    return (
      <div className="max-w-md space-y-4">
        <Link
          href="/market"
          className="text-sm font-semibold text-brand hover:underline"
        >
          ← Back to Market
        </Link>
        <ActionForm
          action={createBusiness}
          className="space-y-3 rounded-2xl border border-sand bg-white p-5 shadow-xs"
        >
          <h1 className="text-2xl font-bold text-ink">Create your business</h1>
          <label className="block text-xs font-semibold text-ink">
            Business name
            <input
              name="name"
              required
              minLength={2}
              maxLength={80}
              placeholder="e.g. Selam Stationery"
              className={field}
            />
          </label>
          <label className="block text-xs font-semibold text-ink">
            Public contact
            <input
              name="contact"
              required
              minLength={3}
              maxLength={100}
              placeholder="Phone, email, or @telegram"
              className={field}
            />
          </label>
          <label className="flex gap-2 text-sm text-ink-muted">
            <input name="consent" type="checkbox" required /> Show this contact
            publicly on offers.
          </label>
          <button className={button}>Create business</button>
        </ActionForm>
      </div>
    );
  }

  return (
    <div className="max-w-lg space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <Link
            href="/market"
            className="text-xs font-semibold text-brand hover:underline"
          >
            ← Back to Market
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-ink">{business.name}</h1>
          <p className="text-xs text-ink-muted">Contact: {business.contact}</p>
        </div>
      </div>

      <details className="rounded-2xl border border-sand bg-white p-4 text-sm shadow-xs">
        <summary className="cursor-pointer font-semibold text-ink">
          Edit business details
        </summary>
        <ActionForm action={updateBusiness} className="mt-3 space-y-3">
          <label className="block text-xs font-semibold text-ink">
            Business name
            <input
              name="name"
              required
              minLength={2}
              maxLength={80}
              defaultValue={business.name}
              className={field}
            />
          </label>
          <label className="block text-xs font-semibold text-ink">
            Public contact
            <input
              name="contact"
              required
              minLength={3}
              maxLength={100}
              defaultValue={business.contact}
              className={field}
            />
          </label>
          <button className={button}>Save business</button>
        </ActionForm>
      </details>

      <section className="space-y-3 rounded-2xl border border-sand bg-white p-4 text-sm shadow-xs">
        <h2 className="flex items-center gap-1.5 font-bold text-ink">
          <TicketCheck size={16} className="text-brand" aria-hidden />
          Verify student claim code
        </h2>
        <ActionForm
          action={redeemCode}
          resetOnOk
          className="flex flex-wrap gap-2"
        >
          <input
            name="code"
            required
            aria-label="Student claim code"
            placeholder="e.g. UNI-4K-XXXX"
            className="min-w-44 flex-1 rounded-xl border border-sand bg-white px-3 py-2 font-mono text-sm uppercase"
          />
          <button className={button}>Mark redeemed</button>
        </ActionForm>
      </section>

      <details
        open={!listings.length}
        className="rounded-2xl border border-sand bg-white p-4 shadow-xs"
      >
        <summary className="flex cursor-pointer items-center gap-1.5 font-bold text-brand">
          <Plus size={17} aria-hidden />
          Post a new offer
        </summary>
        <ActionForm action={saveListing} resetOnOk className="mt-4 space-y-3">
          <Fields />
          <button className={button}>Submit for review</button>
          <p className="text-xs text-ink-muted">
            Planned paid plan: promoted placement, ETB 600–1,000/month (price
            not yet tested).
          </p>
        </ActionForm>
      </details>

      {listings.map((l) => {
        const s = stats[l.id] ?? { claims: 0, redeemed: 0 };
        return (
          <section
            key={l.id}
            className="space-y-3 rounded-2xl border border-sand bg-white p-4 text-sm shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-bold text-ink">{l.title}</p>
              <Badge
                tone={
                  l.blocked
                    ? "rose"
                    : l.paused
                      ? "gray"
                      : l.approved
                        ? "brand"
                        : "gold"
                }
              >
                {l.blocked
                  ? "Hidden"
                  : l.paused
                    ? "Paused"
                    : l.approved
                      ? "Live"
                      : "Pending review"}
              </Badge>
            </div>

            <p className="text-xs text-ink-muted">
              {l.student_discount !== null
                ? `${s.claims} student claims · ${s.redeemed} redeemed`
                : "No student discount set, so students cannot claim this offer."}
            </p>

            {!l.blocked && (
              <details>
                <summary className="cursor-pointer font-medium text-brand">
                  Edit
                </summary>
                <p className="mt-2 text-xs text-amber-800">
                  Saving changes returns this offer to Pending review until a
                  moderator approves it.
                </p>
                <ActionForm action={saveListing} className="mt-3 space-y-3">
                  <Fields l={l} />
                  <button className={button}>Save changes</button>
                </ActionForm>
              </details>
            )}

            {!l.blocked && (
              <ActionForm
                action={changeListing}
                className="flex flex-wrap items-center gap-3 border-t border-sand-soft pt-3"
              >
                <input type="hidden" name="id" value={l.id} />
                <button
                  name="intent"
                  value={l.paused ? "resume" : "pause"}
                  className="font-medium text-brand underline disabled:opacity-50"
                >
                  {l.paused ? "Resume" : "Pause"}
                </button>
                <label className="ml-auto flex items-center gap-1.5 text-xs text-ink-muted">
                  <input type="checkbox" name="confirm" /> Confirm
                </label>
                <button
                  name="intent"
                  value="delete"
                  className="font-medium text-rose-700 underline disabled:opacity-50"
                >
                  Delete
                </button>
              </ActionForm>
            )}
          </section>
        );
      })}
    </div>
  );
}
