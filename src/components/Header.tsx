"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase, Compass, House, Store, User } from "lucide-react";
import T, { setLang, useLang } from "./T";

const LINKS = [
  { href: "/", en: "Home", am: "መነሻ", Icon: House },
  { href: "/opportunities", en: "Opportunities", am: "እድሎች", Icon: Briefcase },
  { href: "/market", en: "Market", am: "ገበያ", Icon: Store },
  { href: "/profile", en: "Account", am: "መለያ", Icon: User },
];

export default function Header() {
  const path = usePathname();
  const lang = useLang();
  const active = (href: string) =>
    href === "/" ? path === "/" : path.startsWith(href);

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-sand bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-bold tracking-tight text-brand"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand text-gold">
              <Compass size={16} strokeWidth={2.2} aria-hidden />
            </span>
            <span>Universe</span>
            <span className="hidden rounded-full bg-gold-tint px-2 py-0.5 text-[10px] font-semibold text-gold-ink sm:inline-block">
              AAU Pilot
            </span>
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-1.5 text-sm sm:flex">
            {LINKS.map(({ href, en, am, Icon }) => {
              const isActive = active(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 transition ${
                    isActive
                      ? "bg-brand-tint font-semibold text-brand"
                      : "text-ink-muted hover:bg-sand-soft hover:text-ink"
                  }`}
                >
                  <Icon size={16} strokeWidth={isActive ? 2.2 : 1.8} aria-hidden />
                  <T en={en} am={am} />
                </Link>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setLang(lang === "en" ? "am" : "en")}
            aria-label="Switch language"
            aria-pressed={lang === "am"}
            className="flex items-center gap-0.5 rounded-full border border-sand bg-sand-soft p-0.5 text-[11px] font-semibold transition active:scale-95"
          >
            <span
              className={`rounded-full px-2 py-0.5 ${
                lang === "en" ? "bg-brand text-white" : "text-ink-muted"
              }`}
            >
              EN
            </span>
            <span
              className={`rounded-full px-2 py-0.5 ${
                lang === "am" ? "bg-brand text-white" : "text-ink-muted"
              }`}
            >
              አማ
            </span>
          </button>
        </div>
      </header>

      <nav
        aria-label="Mobile"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-sand bg-white pb-[env(safe-area-inset-bottom)] sm:hidden"
      >
        {LINKS.map(({ href, en, am, Icon }) => {
          const isActive = active(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={`flex min-h-[54px] flex-col items-center justify-center gap-0.5 py-1.5 text-[11px] transition active:scale-95 ${
                isActive ? "font-semibold text-brand" : "text-ink-muted"
              }`}
            >
              <span
                className={`rounded-full px-3.5 py-1 ${
                  isActive ? "bg-brand-tint" : ""
                }`}
              >
                <Icon
                  size={19}
                  strokeWidth={isActive ? 2.3 : 1.75}
                  aria-hidden
                />
              </span>
              <T en={en} am={am} />
            </Link>
          );
        })}
      </nav>
    </>
  );
}
