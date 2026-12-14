"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Result } from "@/components/ActionForm";
import { CAMPUSES, CATEGORIES } from "@/lib/market";
import { getVerifiedUser } from "@/lib/supabase/server";
import { normalizeText } from "@/lib/types";
import { isUuid, safeHttpsUrl } from "@/lib/url";

async function signedIn() {
  const { supabase, user } = await getVerifiedUser();
  if (!user) redirect("/auth/sign-in?next=%2Fmarket%2Fmanage");
  return { supabase, userId: user.id };
}

function revalidateMarket(id?: string) {
  revalidatePath("/");
  revalidatePath("/market");
  revalidatePath("/market/manage");
  revalidatePath("/admin");
  if (id) revalidatePath(`/market/${id}`);
}

const done = (error: unknown, message: string, id?: string): Result => {
  if (error) {
    const msg =
      error instanceof Error
        ? error.message
        : typeof error === "object" &&
            error !== null &&
            "message" in error &&
            typeof (error as { message: unknown }).message === "string"
          ? (error as { message: string }).message
          : "";
    if (msg.includes("listing quota exceeded")) {
      return { message: "Listing limit reached. Wait or remove older items." };
    }
    return { message: "Could not save. Check the fields and try again." };
  }
  revalidateMarket(id);
  return { ok: true, message };
};

export async function createBusiness(_: Result, form: FormData) {
  const { supabase } = await signedIn();
  if (form.get("consent") !== "on") return { message: "Consent is required." };

  const name = normalizeText(form.get("name"));
  const contact = normalizeText(form.get("contact"));
  if (name.length < 2 || name.length > 80) {
    return { message: "Business name must be 2–80 characters." };
  }
  if (contact.length < 3 || contact.length > 100) {
    return { message: "Contact must be 3–100 characters." };
  }

  const { error } = await supabase
    .from("businesses")
    .insert({ name, contact });
  return done(error, "Business created.");
}

export async function updateBusiness(_: Result, form: FormData) {
  const { supabase, userId } = await signedIn();
  const name = normalizeText(form.get("name"));
  const contact = normalizeText(form.get("contact"));
  if (name.length < 2 || name.length > 80) {
    return { message: "Business name must be 2–80 characters." };
  }
  if (contact.length < 3 || contact.length > 100) {
    return { message: "Contact must be 3–100 characters." };
  }

  const { data, error } = await supabase
    .from("businesses")
    .update({ name, contact })
    .eq("owner_id", userId)
    .select("id");
  return done(error || !data?.length, "Business details updated.");
}

export async function saveListing(_: Result, form: FormData): Promise<Result> {
  const { supabase, userId } = await signedIn();
  const id = String(form.get("id") ?? "").trim();
  const title = normalizeText(form.get("title"));
  const category = String(form.get("category") ?? "");
  const description = normalizeText(form.get("description"));
  const location = normalizeText(form.get("location"));
  const campusRaw = String(form.get("campus") ?? "");
  const price = String(form.get("price") ?? "").trim();
  const discount = String(form.get("discount") ?? "").trim();
  const imageRaw = String(form.get("image_url") ?? "").trim();

  if (id && !isUuid(id)) return { message: "Invalid listing." };
  if (title.length < 3 || title.length > 100) {
    return { message: "Title must be 3–100 characters." };
  }
  if (!CATEGORIES.includes(category)) {
    return { message: "Select a valid category." };
  }
  if (description.length < 10 || description.length > 1000) {
    return { message: "Description must be 10–1000 characters." };
  }
  if (campusRaw && !CAMPUSES.includes(campusRaw)) {
    return { message: "Select a valid campus." };
  }
  if (location.length < 2 || location.length > 80) {
    return { message: "Area or gate must be 2–80 characters." };
  }
  if (price && !/^\d{1,9}(\.\d{1,2})?$/.test(price)) {
    return { message: "Price: a positive number, up to 2 decimals." };
  }
  if (discount && !/^([1-9]|[1-8]\d|90)$/.test(discount)) {
    return { message: "Discount: a whole number from 1 to 90." };
  }

  let safeImage: string | null = null;
  if (imageRaw) {
    safeImage = safeHttpsUrl(imageRaw, 500);
    if (!safeImage) {
      return {
        message: "Image link must be a valid public https:// URL (max 500 chars).",
      };
    }
  }

  const values = {
    title,
    category,
    description,
    location_label: location,
    campus: campusRaw || null,
    price_etb: price ? Number(price) : null,
    student_discount: discount ? Number(discount) : null,
    image_url: safeImage,
  };

  if (id) {
    const { data, error } = await supabase
      .from("listings")
      .update(values)
      .eq("id", id)
      .select("id");
    return done(
      error || !data?.length,
      "Saved. Changes are reviewed before going live.",
      id,
    );
  }

  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("owner_id", userId)
    .maybeSingle();
  if (!business) return { message: "Create your business first." };

  const { error } = await supabase
    .from("listings")
    .insert({ ...values, business_id: business.id });
  return done(error, "Submitted for review.");
}

export async function changeListing(_: Result, form: FormData): Promise<Result> {
  const { supabase } = await signedIn();
  const id = String(form.get("id") ?? "").trim();
  const intent = form.get("intent");

  if (!isUuid(id)) return { message: "Invalid listing." };

  if (intent === "delete") {
    if (form.get("confirm") !== "on") {
      return { message: "Tick the box to confirm." };
    }
    const { data, error } = await supabase
      .from("listings")
      .delete()
      .eq("id", id)
      .select("id");
    if (!error && !data?.length) {
      return { message: "Hidden or reported offers can't be deleted." };
    }
    return done(error, "Deleted.", id);
  }

  if (intent !== "pause" && intent !== "resume") {
    return { message: "Invalid action." };
  }

  const { data, error } = await supabase
    .from("listings")
    .update({ paused: intent === "pause" })
    .eq("id", id)
    .select("id");
  return done(error || !data?.length, "Updated.", id);
}

export async function redeemCode(_: Result, form: FormData): Promise<Result> {
  const { supabase } = await signedIn();
  const code = String(form.get("code") ?? "").trim().toUpperCase();
  if (!code) return { message: "Enter a student claim code." };

  const { data, error } = await supabase.rpc("redeem_offer_code", {
    p_code: code,
  });

  if (error || !Array.isArray(data) || !data.length) {
    return { message: "Code not found for your offers." };
  }

  const row = data[0] as { listing_title: string; already_redeemed: boolean };
  revalidatePath("/market/manage");
  return row.already_redeemed
    ? { message: `Already redeemed earlier for "${row.listing_title}".` }
    : { ok: true, message: `Verified and redeemed for "${row.listing_title}".` };
}
