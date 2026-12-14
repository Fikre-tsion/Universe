import Link from "next/link";
import { ChevronRight, MapPin, Megaphone } from "lucide-react";
import { formatPrice } from "@/lib/market";
import SafeImage from "./SafeImage";
import T from "./T";

export type ListingSummary = {
  id: string;
  title: string;
  category: string;
  price_etb: number | null;
  location_label: string;
  student_discount: number | null;
  promoted: boolean;
  image_url?: string | null;
};

export default function ListingCard({ item }: { item: ListingSummary }) {
  return (
    <Link
      href={`/market/${item.id}`}
      className="flex h-full flex-col overflow-hidden rounded-2xl border border-sand bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-md active:scale-[0.99]"
    >
      <span className="relative block aspect-[16/10] w-full overflow-hidden bg-sand-soft">
        <SafeImage src={item.image_url} category={item.category} />
        {item.student_discount !== null && (
          <span className="absolute top-2.5 left-2.5 rounded-full bg-brand px-2.5 py-0.5 text-[11px] font-bold text-white shadow-xs">
            -{item.student_discount}% <T en="Student" am="ተማሪ" />
          </span>
        )}
        {item.promoted && (
          <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full border border-gold/40 bg-gold-tint/95 px-2 py-0.5 text-[11px] font-semibold text-gold-ink">
            <Megaphone size={11} aria-hidden />
            <T en="Promoted" am="ተመራጭ" />
          </span>
        )}
      </span>
      <span className="flex flex-1 flex-col gap-1.5 p-4 text-sm">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
          {item.category}
        </span>
        <span className="line-clamp-2 font-bold leading-snug text-ink">
          {item.title}
        </span>
        <span className="text-lg font-extrabold tracking-tight text-brand tabular-nums">
          {formatPrice(item.price_etb)}
        </span>
        <span className="mt-auto flex items-center justify-between border-t border-sand-soft pt-2.5 text-xs text-ink-muted">
          <span className="flex items-center gap-1 truncate">
            <MapPin size={13} className="shrink-0" aria-hidden />{" "}
            {item.location_label}
          </span>
          <ChevronRight size={14} className="shrink-0 text-ink-muted" aria-hidden />
        </span>
      </span>
    </Link>
  );
}
