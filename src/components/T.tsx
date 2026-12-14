"use client";

import { useEffect, useSyncExternalStore } from "react";

export type Lang = "en" | "am";
const EVENT = "universe:lang";

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

function read(): Lang {
  try {
    return localStorage.getItem(EVENT) === "am" ? "am" : "en";
  } catch {
    return "en";
  }
}

export const useLang = () =>
  useSyncExternalStore<Lang>(subscribe, read, () => "en");

export function setLang(lang: Lang) {
  try {
    localStorage.setItem(EVENT, lang);
    window.dispatchEvent(new Event(EVENT));
  } catch {
    // Ignore blocked storage.
  }
}

export function t(lang: Lang, en: string, am: string) {
  return lang === "am" ? am : en;
}

export default function T({ en, am }: { en: string; am: string }) {
  const lang = useLang();
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  return <span lang={lang}>{lang === "am" ? am : en}</span>;
}
