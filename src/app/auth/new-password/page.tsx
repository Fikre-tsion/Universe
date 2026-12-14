import Link from "next/link";
import { getVerifiedUser } from "@/lib/supabase/server";
import NewPasswordForm from "./NewPasswordForm";

export const metadata = { title: "New password | Universe (prototype)" };

export default async function NewPasswordPage() {
  const { user } = await getVerifiedUser();

  if (!user) {
    return (
      <div className="mx-auto max-w-sm space-y-4 rounded-3xl border border-sand bg-white p-6 text-center shadow-xs">
        <h1 className="text-xl font-bold text-ink">Recovery link expired</h1>
        <p className="text-sm text-ink-muted">
          Open the link from your email in the same browser, or request a new
          password reset link.
        </p>
        <div className="flex flex-wrap justify-center gap-2 text-sm font-semibold">
          <Link
            href="/auth/forgot"
            className="rounded-full bg-brand px-4 py-2 text-white hover:bg-brand-hover"
          >
            Request reset link
          </Link>
          <Link
            href="/auth/sign-in"
            className="rounded-full border border-sand px-4 py-2 text-ink hover:bg-sand-soft"
          >
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  return <NewPasswordForm />;
}
