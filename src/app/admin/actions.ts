"use server";

import { revalidatePath } from "next/cache";
import type { Result } from "@/components/ActionForm";
import { getVerifiedUser } from "@/lib/supabase/server";
import { isUuid } from "@/lib/url";

export async function moderate(_: Result, form: FormData): Promise<Result> {
  const { user, supabase } = await getVerifiedUser();
  if (!user) return { message: "Sign in required." };

  const id = String(form.get("id") ?? "").trim();
  const reason = String(form.get("reason") ?? "").trim();
  const action = String(form.get("action") ?? "");

  if (!isUuid(id)) return { message: "Invalid listing." };
  if (reason.length < 3) {
    return { message: "Enter a reason (at least 3 characters)." };
  }

  if (action === "promote" || action === "unpromote") {
    const { error } = await supabase.rpc("set_listing_promoted", {
      p_listing: id,
      p_promoted: action === "promote",
      p_reason: reason,
    });
    if (error) return { message: "Could not update promoted flag." };
  } else {
    const { error } = await supabase.rpc("moderate", {
      p_listing: id,
      p_version: Number(form.get("version")),
      p_action: action,
      p_reason: reason,
    });
    if (error) {
      return { message: "Failed. Add a reason, or the offer may have changed." };
    }
  }

  revalidatePath("/");
  revalidatePath("/market");
  revalidatePath(`/market/${id}`);
  revalidatePath("/market/manage");
  revalidatePath("/admin");
  return { ok: true, message: "Done." };
}
