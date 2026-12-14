import Link from "next/link";
import {
  BadgeCheck,
  Briefcase,
  Calendar,
  ChevronRight,
  Clock,
  GraduationCap,
  MapPin,
  ShieldAlert,
  Sparkles,
  Trophy,
} from "lucide-react";
import type { Opportunity, OpportunityType } from "@/lib/types";
import { TYPE_LABELS, TYPE_LABELS_AM } from "@/lib/types";
import { deadlineLabel } from "@/lib/dates";
import Badge, { CATEGORY_TONES } from "./Badge";
import SaveButton from "./SaveButton";
import T from "./T";

const TYPE_ICONS: Record<OpportunityType, typeof Briefcase> = {
  scholarship: GraduationCap,
  internship: Briefcase,
  competition: Trophy,
  training: Sparkles,
  event: Calendar,
};

export default function OpportunityCard({
  item,
  daysLeft,
  lang = "en",
}: {
  item: Opportunity;
  daysLeft: number | null;
  lang?: "en" | "am";
}) {
  const TypeIcon = TYPE_ICONS[item.type] ?? Briefcase;
  const urgencyTone =
    daysLeft !== null && daysLeft >= 0 && daysLeft <= 7
      ? "rose"
      : daysLeft !== null && daysLeft <= 14
        ? "gold"
        : "gray";

  return (
    <article className="flex w-full flex-col gap-3 rounded-2xl border border-sand bg-white p-4 shadow-xs transition hover:border-brand/30 hover:shadow-md sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge tone={CATEGORY_TONES[item.type]}>
          <TypeIcon size={12} className="mr-1 inline" aria-hidden />
          <T en={TYPE_LABELS[item.type]} am={TYPE_LABELS_AM[item.type]} />
        </Badge>
        <Badge tone={urgencyTone}>
          <Clock size={12} className="mr-1 inline" aria-hidden />
          {deadlineLabel(item.deadline, daysLeft, lang)}
        </Badge>
      </div>

      <div className="space-y-1.5">
        <h3 className="line-clamp-2 text-base font-bold leading-snug text-ink">
          <Link href={`/opportunities/${item.id}`} className="hover:text-brand">
            {item.title}
          </Link>
        </h3>
        <p className="line-clamp-2 text-sm text-ink-muted">{item.summary}</p>
      </div>

      <ul className="space-y-1 text-xs text-ink-muted">
        <li className="flex items-center gap-2">
          {item.providerReviewed ? (
            <BadgeCheck size={14} className="shrink-0 text-brand" aria-hidden />
          ) : (
            <ShieldAlert
              size={14}
              className="shrink-0 text-ink-muted"
              aria-hidden
            />
          )}
          <span className="truncate">
            {item.provider} ·{" "}
            <T
              en={item.providerReviewed ? "Provider reviewed" : "Not yet reviewed"}
              am={item.providerReviewed ? "የተገመገመ" : "ገና ያልተገመገመ"}
            />
          </span>
        </li>
        <li className="flex items-center gap-2">
          <MapPin size={14} className="shrink-0" aria-hidden />
          <span className="truncate">
            {item.location} ({item.mode})
          </span>
        </li>
      </ul>

      <div className="mt-auto flex items-center justify-between border-t border-sand-soft pt-3">
        <Link
          href={`/opportunities/${item.id}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
        >
          <T en="View details" am="ዝርዝር ይመልከቱ" />
          <ChevronRight size={14} aria-hidden />
        </Link>
        <SaveButton id={item.id} />
      </div>
    </article>
  );
}
