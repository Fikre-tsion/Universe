import ActionForm from "@/components/ActionForm";
import { deleteAccount } from "./actions";

export default function DeleteAccount() {
  return (
    <details className="rounded-2xl border border-rose-200 bg-white p-4 text-sm">
      <summary className="cursor-pointer font-semibold text-rose-700">
        Delete my account &amp; data
      </summary>
      <ActionForm action={deleteAccount} className="mt-3 space-y-3">
        <p className="text-ink-muted">
          This permanently removes your account, profile, business, offers,
          claims, reports and saved items. It cannot be undone.
        </p>
        <label className="block font-medium text-ink">
          Type DELETE to confirm
          <input
            name="confirm"
            required
            autoComplete="off"
            className="mt-1 w-full rounded-xl border border-sand px-3 py-2 text-sm"
          />
        </label>
        <button className="rounded-full bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800 disabled:opacity-50">
          Delete everything
        </button>
      </ActionForm>
    </details>
  );
}
