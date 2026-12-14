const TONES = {
  gray: "bg-sand-soft text-ink-muted",
  brand: "bg-brand-tint text-brand",
  gold: "border border-gold/35 bg-gold-tint text-gold-ink",
  green: "bg-emerald-100 text-emerald-800",
  amber: "bg-amber-100 text-amber-900",
  blue: "bg-sky-100 text-sky-800",
  violet: "bg-violet-100 text-violet-800",
  rose: "bg-rose-100 text-rose-800",
};

export type Tone = keyof typeof TONES;

export const CATEGORY_TONES: Record<string, Tone> = {
  Food: "rose",
  "Books & Supplies": "blue",
  Electronics: "violet",
  Services: "brand",
  Other: "gray",
  scholarship: "brand",
  internship: "blue",
  competition: "violet",
  training: "gold",
  event: "rose",
};

export default function Badge({
  tone = "gray",
  className = "",
  children,
}: {
  tone?: Tone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${TONES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
