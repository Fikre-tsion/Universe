import Link from "next/link";
import T from "@/components/T";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md space-y-4 rounded-3xl border border-sand bg-white p-8 text-center shadow-xs">
      <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
        404
      </p>
      <h1 className="text-2xl font-bold text-ink">
        <T en="Page not found" am="ገጹ አልተገኘም" />
      </h1>
      <p className="text-sm text-ink-muted">
        <T
          en="This listing may have expired, been paused, or moved."
          am="ይህ ዝርዝር ጊዜው አልፎበት፣ ቆሞ ወይም ተንቀሳቅሶ ሊሆን ይችላል።"
        />
      </p>
      <div className="flex flex-wrap justify-center gap-2 pt-2 text-sm font-semibold">
        <Link
          href="/"
          className="rounded-full bg-brand px-4 py-2 text-white hover:bg-brand-hover"
        >
          <T en="Home" am="መነሻ" />
        </Link>
        <Link
          href="/opportunities"
          className="rounded-full border border-sand bg-white px-4 py-2 text-ink hover:bg-sand-soft"
        >
          <T en="Opportunities" am="እድሎች" />
        </Link>
        <Link
          href="/market"
          className="rounded-full border border-sand bg-white px-4 py-2 text-ink hover:bg-sand-soft"
        >
          <T en="Market" am="ገበያ" />
        </Link>
      </div>
    </div>
  );
}
