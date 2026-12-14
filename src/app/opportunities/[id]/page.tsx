import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BadgeCheck,
  CheckCircle2,
  Clock,
  GraduationCap,
  MapPin,
  ShieldAlert,
} from "lucide-react";
import ReportBox from "@/app/market/[id]/ReportBox";
import OpportunityActions from "@/components/OpportunityActions";
import T from "@/components/T";
import { formatDate, middayEAT } from "@/lib/dates";
import { getOpportunity } from "@/lib/opportunities";
import { getVerifiedUser } from "@/lib/supabase/server";
import { TYPE_LABELS, TYPE_LABELS_AM } from "@/lib/types";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const item = await getOpportunity((await params).id).catch(() => null);
  return {
    title: item
      ? `${item.title} | Universe (prototype)`
      : "Not found | Universe",
  };
}

export default async function OpportunityPage({ params }: Props) {
  const { id } = await params;
  const [item, { supabase, user }] = await Promise.all([
    getOpportunity(id),
    getVerifiedUser(),
  ]);
  if (!item) notFound();

  const isPublished = item.published !== false;
  if (!isPublished) {
    const { data: isMod } = user
      ? await supabase.rpc("is_moderator")
      : { data: false };
    if (!isMod) notFound();
  }

  return (
    <article className="max-w-2xl space-y-6">
      <Link
        href="/opportunities"
        className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline"
      >
        ← <T en="All opportunities" am="ሁሉም እድሎች" />
      </Link>

      {!isPublished && (
        <p className="rounded-2xl border border-amber-300 bg-amber-50 p-3 text-sm font-medium text-amber-900">
          Unpublished draft — visible only to moderators.
        </p>
      )}

      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
          <T en={TYPE_LABELS[item.type]} am={TYPE_LABELS_AM[item.type]} />
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
          {item.title}
        </h1>
        <p className="mt-2 leading-relaxed text-ink-muted">{item.summary}</p>
      </div>

      <dl className="divide-y divide-sand rounded-2xl border border-sand bg-white text-sm shadow-xs">
        <div className="grid gap-1 p-4 sm:grid-cols-3">
          <dt className="flex items-center gap-2 font-semibold text-ink">
            {item.providerReviewed ? (
              <BadgeCheck size={15} className="text-brand" aria-hidden />
            ) : (
              <ShieldAlert size={15} className="text-ink-muted" aria-hidden />
            )}
            Provider
          </dt>
          <dd className="text-ink-muted sm:col-span-2">
            {item.provider} ·{" "}
            {item.providerReviewed ? "Provider reviewed" : "Not yet reviewed"}
          </dd>
        </div>

        <div className="grid gap-1 p-4 sm:grid-cols-3">
          <dt className="flex items-center gap-2 font-semibold text-ink">
            <CheckCircle2 size={15} className="text-brand" aria-hidden />
            Eligibility
          </dt>
          <dd className="text-ink-muted sm:col-span-2">{item.eligibility}</dd>
        </div>

        <div className="grid gap-1 p-4 sm:grid-cols-3">
          <dt className="flex items-center gap-2 font-semibold text-ink">
            <GraduationCap size={15} className="text-brand" aria-hidden />
            Faculties
          </dt>
          <dd className="text-ink-muted sm:col-span-2">
            {item.faculties.join(", ")}
          </dd>
        </div>

        <div className="grid gap-1 p-4 sm:grid-cols-3">
          <dt className="flex items-center gap-2 font-semibold text-ink">
            <MapPin size={15} className="text-brand" aria-hidden />
            Where
          </dt>
          <dd className="text-ink-muted sm:col-span-2">
            {item.location} ({item.mode})
          </dd>
        </div>

        <div className="grid gap-1 p-4 sm:grid-cols-3">
          <dt className="flex items-center gap-2 font-semibold text-ink">
            <Clock size={15} className="text-brand" aria-hidden />
            Deadline
          </dt>
          <dd className="text-ink-muted sm:col-span-2">
            {formatDate(item.deadline)}, 11:59 pm East Africa Time
          </dd>
        </div>
      </dl>

      <OpportunityActions
        id={item.id}
        deadline={item.deadline}
        applyUrl={item.applyUrl}
        initialNow={middayEAT()}
      />

      <p className="text-xs text-ink-muted">
        Universe lists opportunities; it does not guarantee authenticity,
        selection, funding or employment.
      </p>

      {isPublished && (
        <ReportBox
          listingId={item.id}
          kind="opportunity"
          isSignedIn={Boolean(user)}
          nextPath={`/opportunities/${item.id}`}
        />
      )}
    </article>
  );
}
