import { redirect } from "next/navigation";
import { LogOut } from "lucide-react";
import { getVerifiedUser } from "@/lib/supabase/server";
import { signOut } from "../auth/actions";
import DeleteAccount from "./DeleteAccount";
import IdentityCard from "./IdentityCard";
import ProfileForm from "./ProfileForm";

export const metadata = { title: "Account | Universe (prototype)" };

export default async function ProfilePage() {
  const { supabase, user } = await getVerifiedUser();
  if (!user) redirect("/auth/sign-in?next=%2Fprofile");

  const { data, error } = await supabase
    .from("profiles")
    .select("display_name, faculty, bio")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    return (
      <p className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
        Could not load your profile. Please refresh.
      </p>
    );
  }

  const label = data?.display_name || user.email || "Universe member";
  const initial = label.trim().charAt(0).toUpperCase() || "U";

  return (
    <div className="max-w-lg space-y-6">
      <div className="flex items-center gap-3.5 rounded-2xl border border-sand bg-white p-4 shadow-xs">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand text-lg font-bold text-gold ring-2 ring-gold/40">
          {initial}
        </span>
        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold text-ink">{label}</h1>
          <p className="truncate text-xs text-ink-muted">
            {data?.faculty
              ? `${data.faculty} · Private profile`
              : "Private profile (visible only to you)"}
          </p>
        </div>
      </div>

      <IdentityCard userId={user.id} />

      <ProfileForm
        initial={{
          display_name: data?.display_name ?? "",
          faculty: data?.faculty ?? "",
          bio: data?.bio ?? "",
        }}
      />

      <form action={signOut}>
        <button className="inline-flex items-center gap-2 rounded-full border border-sand bg-white px-4 py-2 text-sm font-medium text-ink transition hover:bg-sand-soft">
          <LogOut size={15} aria-hidden />
          Sign out
        </button>
      </form>

      <DeleteAccount />
    </div>
  );
}
