"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient, getVerifiedUser } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/url";

export type AuthState = {
  ok?: boolean;
  message: string;
  email: string;
  consent: boolean;
};

const PRIVACY_VERSION = "2026-12-14";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function getBaseUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "http";
  if (!host) throw new Error("Missing host header");
  return `${proto}://${host}`;
}

export async function authenticate(
  _prev: AuthState,
  form: FormData,
): Promise<AuthState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const consent = form.get("consent") === "on";
  const next = safeNextPath(String(form.get("next") ?? ""), "/profile");

  if (!EMAIL_RE.test(email)) {
    return { email, consent, message: "Enter a valid email address." };
  }
  if (password.trim().length < 8 || password.length > 72) {
    return {
      email,
      consent,
      message: "Password must be 8–72 non-blank characters.",
    };
  }

  const supabase = await createClient();

  if (form.get("intent") === "signup") {
    if (!consent) {
      return {
        email,
        consent,
        message: "Tick the privacy box to create an account.",
      };
    }

    const baseUrl = await getBaseUrl();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${baseUrl}/auth/callback?next=${encodeURIComponent(next)}`,
        data: { privacy_notice_accepted: PRIVACY_VERSION },
      },
    });
    if (error) {
      return {
        email,
        consent,
        message: "Could not create the account. Try later.",
      };
    }
    if (!data.session) {
      return {
        ok: true,
        email,
        consent,
        message: "Check your email to confirm your account.",
      };
    }
  } else {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      return {
        email,
        consent,
        message: "Wrong email or password, or email not confirmed.",
      };
    }
  }

  redirect(next);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function requestReset(
  _prev: string,
  form: FormData,
): Promise<string> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!EMAIL_RE.test(email)) {
    return "Enter a valid email address.";
  }

  const baseUrl = await getBaseUrl();
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${baseUrl}/auth/recovery`,
  });
  // Same answer either way, so nobody can test which emails have accounts.
  return "If that account exists, a reset link has been sent.";
}

export async function updatePassword(
  _prev: string,
  form: FormData,
): Promise<string> {
  const { supabase, user } = await getVerifiedUser();
  if (!user) return "Your recovery link has expired. Request a new one.";

  const password = String(form.get("password") ?? "");
  const confirm = String(form.get("confirm") ?? "");
  if (password.trim().length < 8 || password.length > 72) {
    return "Use 8–72 non-blank characters.";
  }
  if (password !== confirm) {
    return "Passwords do not match.";
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    return "Could not change it. Use a new password or request a new link.";
  }

  await supabase.auth.signOut({ scope: "others" });
  redirect("/profile");
}
