import Link from "next/link";
import {
  Briefcase,
  Building2,
  ChevronRight,
  MapPin,
  ShieldCheck,
  Store,
  Users,
} from "lucide-react";
import ListingCard from "@/components/ListingCard";
import OpportunityCard from "@/components/OpportunityCard";
import T from "@/components/T";
import { daysLeft, todayEAT } from "@/lib/dates";
import { CAMPUSES } from "@/lib/market";
import { getOpportunities } from "@/lib/opportunities";
import { createClient } from "@/lib/supabase/server";

const PILLARS = [
  {
    Icon: Briefcase,
    en: "Opportunities",
    am: "እድሎች",
    text: "Scholarships, internships and events with clear deadlines.",
    amText: "ስኮላርሺፖች፣ ልምምዶች እና ዝግጅቶች ከግልጽ የመጨረሻ ቀን ጋር።",
  },
  {
    Icon: Store,
    en: "Campus market",
    am: "የካምፓስ ገበያ",
    text: "Products and services offered around campus.",
    amText: "በካምፓስ ዙሪያ የሚቀርቡ ምርቶችና አገልግሎቶች።",
  },
  {
    Icon: ShieldCheck,
    en: "Trust first",
    am: "መተማመን ቅድሚያ",
    text: "Offers are reviewed before they appear, and you can report problems.",
    amText: "ማስታወቂያዎች ከመታየታቸው በፊት ይገመገማሉ፤ ችግር ካለ ሪፖርት ማድረግ ይችላሉ።",
  },
];

const MODEL_TIERS = [
  {
    Icon: Users,
    who: "Students",
    whoAm: "ተማሪዎች",
    price: "Free",
    priceAm: "ነፃ",
    detail: "Opportunity discovery, saved deadlines, and student discount claim codes.",
  },
  {
    Icon: Store,
    who: "Campus-area SMEs",
    whoAm: "የአካባቢ ንግዶች",
    price: "Planned: ETB 600–1,000/mo",
    priceAm: "ታቅዷል፡ 600–1,000 ብር/ወር",
    detail: "Promoted placement and measurable student claim counts (pricing not yet tested).",
  },
  {
    Icon: Building2,
    who: "Employers & NGOs",
    whoAm: "ቀጣሪዎች እና ድርጅቶች",
    price: "Planned: ~ETB 2,000/mo",
    priceAm: "ታቅዷል፡ ~2,000 ብር/ወር",
    detail: "Targeted opportunity distribution across verified campus communities (not yet tested).",
  },
];

export default async function HomePage() {
  const today = todayEAT();
  const todayMidday = new Date(`${today}T12:00:00+03:00`).getTime();
  const supabase = await createClient();

  const [oppsResult, offersResult] = await Promise.allSettled([
    getOpportunities({ limit: 3, activeOnOrAfter: today }),
    supabase
      .from("listings")
      .select(
        "id, title, category, price_etb, location_label, student_discount, promoted, image_url",
      )
      .eq("approved", true)
      .eq("paused", false)
      .order("promoted", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(3),
  ]);

  const opportunities =
    oppsResult.status === "fulfilled" ? oppsResult.value : null;
  const offers =
    offersResult.status === "fulfilled" && !offersResult.value.error
      ? offersResult.value.data
      : null;

  return (
    <div className="space-y-8">
      <section className="space-y-4 rounded-3xl bg-brand p-6 text-white shadow-sm sm:p-10">
        <p className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-gold-tint">
          <MapPin size={12} aria-hidden />
          <T
            en="Proposed AAU Pilot · 4 Kilo · 5 Kilo · 6 Kilo · FBE"
            am="የአዲስ አበባ ዩኒቨርሲቲ ሙከራ · 4 ኪሎ · 5 ኪሎ · 6 ኪሎ · FBE"
          />
        </p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          <T
            en="Your world beyond the classroom."
            am="ከመማሪያ ክፍል ባሻገር ያለው ዓለምዎ።"
          />
        </h1>
        <p className="max-w-2xl text-sm text-white/85">
          <T
            en="One structured home for verified-deadline opportunities and moderated campus offers—built to replace chaotic Telegram channels."
            am="የተደራጁ እድሎችና የተገመገሙ የካምፓስ አቅርቦቶች በአንድ ቦታ።"
          />
        </p>
        <div className="flex flex-wrap gap-3 pt-1 text-sm font-semibold">
          <Link
            href="/opportunities"
            className="rounded-full bg-gold px-5 py-2.5 text-ink transition hover:brightness-95 active:scale-95"
          >
            <T en="Browse opportunities" am="እድሎችን ይመልከቱ" />
          </Link>
          <Link
            href="/market"
            className="rounded-full border border-white/60 px-5 py-2.5 text-white transition hover:bg-white/10 active:scale-95"
          >
            <T en="Visit the market" am="ወደ ገበያው ይሂዱ" />
          </Link>
        </div>
        <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
          <span className="text-white/75">
            <T en="Jump to campus:" am="ካምፓስ ይምረጡ፡" />
          </span>
          {CAMPUSES.map((c) => (
            <Link
              key={c}
              href={{ pathname: "/market", query: { campus: c } }}
              className="rounded-full bg-white/15 px-3 py-1 font-medium text-white transition hover:bg-white/25"
            >
              {c}
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-ink">
            <T en="Closing soonest" am="ቀናቸው ሊያልቅ የተቃረቡ" />
          </h2>
          <Link
            href="/opportunities"
            className="inline-flex items-center gap-0.5 text-xs font-semibold text-brand hover:underline"
          >
            <T en="See all" am="ሁሉንም ይመልከቱ" />
            <ChevronRight size={14} aria-hidden />
          </Link>
        </div>
        {opportunities === null ? (
          <p className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            Could not load opportunities right now. Please refresh.
          </p>
        ) : !opportunities.length ? (
          <p className="rounded-2xl border border-dashed border-sand bg-white p-6 text-sm text-ink-muted">
            No open opportunities yet.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            {opportunities.map((o) => (
              <OpportunityCard
                key={o.id}
                item={o}
                daysLeft={daysLeft(o.deadline, todayMidday)}
              />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-ink">
            <T en="New in the market" am="በገበያው አዳዲስ" />
          </h2>
          <Link
            href="/market"
            className="inline-flex items-center gap-0.5 text-xs font-semibold text-brand hover:underline"
          >
            <T en="Explore market" am="ገበያውን ይጎብኙ" />
            <ChevronRight size={14} aria-hidden />
          </Link>
        </div>
        {offers === null ? (
          <p className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            Could not load market offers right now. Please refresh.
          </p>
        ) : !offers.length ? (
          <p className="rounded-2xl border border-dashed border-sand bg-white p-6 text-sm text-ink-muted">
            No offers yet.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            {offers.map((l) => (
              <ListingCard key={l.id} item={l} />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-bold text-ink">
            <T
              en="Built for students & local businesses"
              am="ለተማሪዎችና ለአካባቢ ንግዶች የተዘጋጀ"
            />
          </h2>
          <p className="text-xs text-ink-muted">
            <T
              en="Proposed Freemium B2B2C model — pricing hypotheses are unvalidated and free during the prototype."
              am="የታቀደ የንግድ ሞዴል — ዋጋዎች ገና ያልተፈተኑ ሲሆን በሙከራው ወቅት ነፃ ነው።"
            />
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {MODEL_TIERS.map(({ Icon, who, whoAm, price, priceAm, detail }) => (
            <div
              key={who}
              className="rounded-2xl border border-sand bg-white p-4 shadow-xs"
            >
              <Icon size={18} className="text-brand" aria-hidden />
              <p className="mt-2 font-bold text-ink">
                <T en={who} am={whoAm} />
              </p>
              <p className="text-xs font-semibold text-brand">
                <T en={price} am={priceAm} />
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                {detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      <ul className="grid gap-3 sm:grid-cols-3">
        {PILLARS.map(({ Icon, en, am, text, amText }) => (
          <li
            key={en}
            className="rounded-2xl border border-sand bg-white p-4 shadow-xs"
          >
            <Icon size={18} className="text-brand" aria-hidden />
            <p className="mt-2 font-bold text-ink">
              <T en={en} am={am} />
            </p>
            <p className="mt-1 text-sm text-ink-muted">
              <T en={text} am={amText} />
            </p>
          </li>
        ))}
      </ul>

      <p className="flex items-center gap-2 rounded-2xl border border-gold/30 bg-gold-tint p-3.5 text-xs text-gold-ink">
        <ShieldCheck size={16} className="shrink-0" aria-hidden />
        <T
          en="Independent student prototype for the proposed AAU pilot (4 Kilo · 5 Kilo · 6 Kilo · FBE). Not officially affiliated with or endorsed by Addis Ababa University."
          am="ለታቀደው የአዲስ አበባ ዩኒቨርሲቲ ሙከራ የተዘጋጀ ፕሮቶታይፕ። ከአዲስ አበባ ዩኒቨርሲቲ ጋር ይፋዊ ግንኙነት የለውም።"
        />
      </p>
    </div>
  );
}
