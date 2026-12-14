import Link from "next/link";
import T from "./T";

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-sand bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-xs text-ink-muted">
        <p>
          <T
            en="Universe is a prototype with sample data. Not affiliated with Addis Ababa University."
            am="ዩኒቨርስ የሙከራ ፕሮቶታይፕ ነው። ከአዲስ አበባ ዩኒቨርሲቲ ጋር ግንኙነት የለውም።"
          />
        </p>
        <Link href="/privacy" className="font-semibold text-brand underline">
          <T en="Privacy notice" am="የግላዊነት ማስታወቂያ" />
        </Link>
      </div>
    </footer>
  );
}
