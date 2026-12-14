"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Result } from "@/components/ActionForm";
import { getVerifiedUser } from "@/lib/supabase/server";
import { normalizeText, PROFILE_FACULTIES } from "@/lib/types";

export type ProfileValues = {
  display_name: string;
  faculty: string;
  bio: string;
};

export type ProfileState = { ok?: boolean; message: string; values: ProfileValues };

export async function saveProfile(
  _prev: ProfileState,
  form: FormData,
): Promise<ProfileState> {
  const values = {
    display_name: normalizeText(form.get("display_name")),
    faculty: String(form.get("faculty") ?? ""),
    bio: normalizeText(form.get("bio")),
  };

  const { supabase, user } = await getVerifiedUser();
  if (!user) redirect("/auth/sign-in?next=%2Fprofile");

  if (
    !values.display_name ||
    values.display_name.length > 60 ||
    values.bio.length > 300
  ) {
    return { values, message: "Name: 1–60 characters. Bio: up to 300." };
  }
  if (
    values.faculty &&
    !PROFILE_FACULTIES.includes(
      values.faculty as (typeof PROFILE_FACULTIES)[number],
    )
  ) {
    return { values, message: "Select a valid faculty." };
  }

  const { error } = await supabase.from("profiles").upsert({
    id: user.id,
    ...values,
    faculty: values.faculty || null,
    updated_at: new Date().toISOString(),
  });

  if (error) return { values, message: "Could not save." };
  revalidatePath("/profile");
  return { ok: true, values, message: "Profile saved." };
}

export async function deleteAccount(
  _: Result,
  form: FormData,
): Promise<Result> {
  if (String(form.get("confirm") ?? "").trim() !== "DELETE") {
    return { message: "Type DELETE to confirm." };
  }

  const { supabase, user } = await getVerifiedUser();
  if (!user) redirect("/auth/sign-in");

  const { error } = await supabase.rpc("delete_my_account");
  if (error) {
    return { message: "Could not delete the account. Try again later." };
  }

  await supabase.auth.signOut({ scope: "local" });
  redirect("/");
}
