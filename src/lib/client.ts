"use client";

import { createBrowserClient } from "@supabase/ssr";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";

const KEY = "universe.saved";
const EMPTY: string[] = [];
let ids = EMPTY;
let userId: string | null = null;
let saveError = "";
let version = 0;
let loadedPath: string | null = null;
let ready: Promise<void> | null = null;
let authSubscribed = false;
let browserDb: ReturnType<typeof createBrowserClient> | null = null;
const listeners = new Set<() => void>();

function db() {
  if (!browserDb) {
    browserDb = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    );
  }
  return browserDb;
}

function notify() {
  listeners.forEach((l) => l());
}

function setIds(next: string[]) {
  ids = next;
  notify();
}

function readLocal(): string[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v)
      ? v.filter((x): x is string => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}

async function load() {
  const started = version;
  const { data } = await db().auth.getUser();
  userId = data.user?.id ?? null;
  if (!userId) {
    setIds(readLocal());
    return;
  }
  const { data: rows, error } = await db()
    .from("saved_opportunities")
    .select("opportunity_id");
  if (!error && started === version) {
    setIds(rows.map((r: { opportunity_id: string }) => String(r.opportunity_id)));
  }
}

function ensureAuthListener() {
  if (authSubscribed) return;
  authSubscribed = true;
  db().auth.onAuthStateChange(() => {
    version++;
    saveError = "";
    ready = load();
  });
}

function ensureLoaded(path: string) {
  ensureAuthListener();
  if (loadedPath !== path || !ready) {
    loadedPath = path;
    ready = load();
  }
  return ready;
}

async function toggle(id: string) {
  await (ready ??= load());
  version++;
  saveError = "";
  const had = ids.includes(id);
  setIds(had ? ids.filter((x) => x !== id) : [...ids, id]);

  if (!userId) {
    try {
      localStorage.setItem(KEY, JSON.stringify(ids));
    } catch {
      saveError = "Browser storage is blocked.";
      notify();
    }
    return;
  }

  const table = db().from("saved_opportunities");
  const { error } = had
    ? await table.delete().eq("opportunity_id", id)
    : await table.insert({ opportunity_id: id });

  if (error && error.code !== "23505") {
    saveError = "Could not update saved item. Try again.";
    setIds(had ? [...ids, id] : ids.filter((x) => x !== id));
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function useSaved() {
  const path = usePathname();
  useEffect(() => {
    void ensureLoaded(path);
  }, [path]);
  const savedIds = useSyncExternalStore(subscribe, () => ids, () => EMPTY);
  const error = useSyncExternalStore(subscribe, () => saveError, () => "");
  return { savedIds, error, toggle };
}

const noSubscribe = () => () => {};
const getMinute = () => Math.floor(Date.now() / 60000) * 60000;
export function useNow(initialNow: number | null = null): number | null {
  return useSyncExternalStore(noSubscribe, getMinute, () => initialNow);
}
