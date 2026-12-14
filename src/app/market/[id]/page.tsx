import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ExternalLink,
  MapPin,
  Megaphone,
  ShieldAlert,
  Ticket,
} from "lucide-react";
import ActionForm from "@/components/ActionForm";
import Badge, { CATEGORY_TONES } from "@/components/Badge";
import SafeImage from "@/components/SafeImage";
import T from "@/components/T";
import { formatPrice } from "@/lib/market";
import { getVerifiedUser } from "@/lib/supabase/server";
import { contactHref, isUuid } from "@/lib/url";
import { claimOffer } from "./actions";
import ReportBox from "./ReportBox";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  if (!isUuid(id)) return { title: "Not found | Universe" };
  const { supabase } = await getVerifiedUser();
  const { data } = await supabase
    .from("listings")
    .select("title")
    .eq("id", id)
    .maybeSingle();
  return {
    title: data
      ? `${data.title} | Universe (prototype)`
      : "Not found | Universe",
  };
}

export default async function ListingPage({ params }: Props) {
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const { supabase, user } = await getVerifiedUser();
  const { data: item, error } = await supabase
    .from("listings")
    .select(
      "title, category, description, price_etb, location_label, campus, student_discount, promoted, image_url, approved, paused, blocked, owner_id, businesses(name, contact)",
    )
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error("Could not load offer");
  if (!item) notFound();

  const isLive = item.approved && !item.paused && !item.blocked;
  const userId = user?.id ?? null;

  let code: string | null = null;
  if (isLive && userId && item.student_discount !== null) {
    const { data } = await supabase
      .from("offer_redemptions")
      .select("code")
      .eq("listing_id", id)
      .maybeSingle();
    code = data?.code ?? null;
  }

  const business = item.businesses as unknown as {
    name: string;
    contact: string;
  } | null;
  const href = business ? contactHref(business.contact) : null;

  return (
    <article className="max-w-2xl space-y-5">
      <Link
        href="/market"
        className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline"
      >
        ← <T en="Market" am="ገበያ" />
      </Link>

      {!isLive && (
        <p className="rounded-2xl border border-amber-300 bg-amber-50 p-3 text-sm font-medium text-amber-900">
          {item.blocked
            ? "This offer is hidden by moderation."
            : item.paused
              ? "This offer is paused by the seller."
              : "This offer is pending moderation review."}
        </p>
      )}

      {item.image_url && (
        <div className="aspect-[16/9] overflow-hidden rounded-2xl border border-sand bg-sand-soft">
          <SafeImage src={item.image_url} category={item.category} />
        </div>
      )}

      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={CATEGORY_TONES[item.category]}>{item.category}</Badge>
          {item.promoted && (
            <Badge tone="gold">
              <Megaphone size={11} className="mr-1 inline" aria-hidden />
              Promoted
            </Badge>
          )}
          {item.student_discount !== null && (
            <Badge tone="brand">
              {item.student_discount}% student discount
            </Badge>
          )}
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          {item.title}
        </h1>
        <p className="text-xl font-extrabold text-brand tabular-nums">
          {formatPrice(item.price_etb)}
        </p>
        <p className="flex items-center gap-1.5 text-sm text-ink-muted">
          <MapPin size={14} aria-hidden />
          <span>
            {item.location_label}
            {item.campus ? ` (${item.campus})` : ""}
          </span>
        </p>
      </div>

      <p className="whitespace-pre-line leading-relaxed text-ink">
        {item.description}
      </p>

      {isLive && item.student_discount !== null && (
        <section className="space-y-3 rounded-2xl border-2 border-dashed border-brand/40 bg-brand-tint p-5 text-sm">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 font-bold text-brand">
              <Ticket size={17} aria-hidden />
              <T
                en={`Student offer: ${item.student_discount}% off`}
                am={`የተማሪ ቅናሽ፡ ${item.student_discount}%`}
              />
            </p>
            <span className="rounded-full bg-gold px-2.5 py-0.5 text-xs font-bold text-ink">
              -{item.student_discount}%
            </span>
          </div>
          {code ? (
            <>
              <p
                aria-label="Your code"
                className="inline-block rounded-xl bg-white px-4 py-2.5 font-mono text-2xl font-extrabold tracking-[0.18em] text-brand shadow-xs"
              >
                {code}
              </p>
              <p className="text-xs text-ink-muted">
                Show this code to the seller. The seller sets and honours the
                discount; Universe does not guarantee it.
              </p>
            </>
          ) : userId && userId === item.owner_id ? (
            <p className="text-ink-muted">
              This is your own offer, so you cannot claim it.
            </p>
          ) : userId ? (
            <ActionForm action={claimOffer} className="space-y-2">
              <input type="hidden" name="id" value={id} />
              <button className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-hover active:scale-95 disabled:opacity-50">
                <T en="Claim student offer" am="የተማሪ ቅናሽ ይውሰዱ" />
              </button>
            </ActionForm>
          ) : (
            <p>
              <Link
                href={`/auth/sign-in?next=${encodeURIComponent(`/market/${id}`)}`}
                className="font-semibold text-brand underline"
              >
                Sign in
              </Link>{" "}
              to claim this offer.
            </p>
          )}
        </section>
      )}

      <div className="space-y-2 rounded-2xl border border-sand bg-white p-4 text-sm shadow-xs">
        <p className="font-bold text-ink">{business?.name}</p>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-ink-muted">Contact: {business?.contact}</span>
          {href && (
            <a
              href={href}
              target={href.startsWith("https://") ? "_blank" : undefined}
              rel={
                href.startsWith("https://") ? "noopener noreferrer" : undefined
              }
              className="inline-flex items-center gap-1 rounded-full bg-brand-tint px-3 py-1 text-xs font-semibold text-brand hover:underline"
            >
              Contact seller
              <ExternalLink size={12} aria-hidden />
            </a>
          )}
        </div>
        <p className="text-xs text-ink-muted">
          Offers are reviewed before publishing, but Universe has not verified
          this business and does not guarantee products or transactions.
        </p>
      </div>

      <aside className="flex gap-2.5 rounded-2xl border border-gold/30 bg-gold-tint p-4 text-sm text-gold-ink">
        <ShieldAlert size={18} className="mt-0.5 shrink-0" aria-hidden />
        <div>
          <p className="font-bold">Stay safe</p>
          <p>
            Meet in public campus areas, such as the 4, 5 or 6 Kilo gates.
            Inspect before paying.
          </p>
        </div>
      </aside>

      {isLive && (
        <ReportBox
          listingId={id}
          isSignedIn={Boolean(userId)}
          nextPath={`/market/${id}`}
        />
      )}
    </article>
  );
}
