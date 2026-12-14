"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Result } from "@/components/ActionForm";
import { getVerifiedUser } from "@/lib/supabase/server";
import { normalizeText, REPORT_REASONS } from "@/lib/types";
import { isUuid } from "@/lib/url";

const REASONS = new Set<string>(REPORT_REASONS);

export async function reportListing(
  _: Result,
  form: FormData,
): Promise<Result> {
  const { supabase, user } = await getVerifiedUser();
  if (!user) redirect("/auth/sign-in");

  const targetId = String(form.get("id") ?? "").trim();
  const reason = String(form.get("reason") ?? "");
  const details = normalizeText(form.get("details"));

  if (!isUuid(targetId) || !REASONS.has(reason)) {
    return { message: "Select a valid reason and try again." };
  }
  if (details.length > 500) {
    return { message: "Details must be 500 characters or less." };
  }

  const isOpportunity = form.get("kind") === "opportunity";
  const { error } = await supabase
    .from(isOpportunity ? "opportunity_reports" : "reports")
    .insert({
      [isOpportunity ? "opportunity_id" : "listing_id"]: targetId,
      reason,
      details,
    });

  if (error?.code === "23505") {
    return { message: "You already have an open report on this." };
  }
  if (error?.message?.includes("too many open reports")) {
    return { message: "Too many open reports right now." };
  }
  if (error?.message?.includes("recently reported")) {
    return { message: "Please wait 24 hours before reporting this again." };
  }
  return error
    ? { message: "Could not send the report." }
    : { ok: true, message: "Report received. Thank you." };
}

export async function claimOffer(_: Result, form: FormData): Promise<Result> {
  const { supabase, user } = await getVerifiedUser();
  if (!user) redirect("/auth/sign-in");

  const id = String(form.get("id") ?? "").trim();
  if (!isUuid(id)) {
    return { message: "This offer cannot be claimed right now." };
  }

  const { data: code, error } = await supabase.rpc("claim_offer", {
    p_listing: id,
  });

  if (error || typeof code !== "string") {
    return { message: "This offer cannot be claimed right now." };
  }

  revalidatePath(`/market/${id}`);
  revalidatePath("/market/manage");
  return { ok: true, message: "Claimed." };
}
