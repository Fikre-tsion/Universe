"use client";

import { useActionState } from "react";
import { PROFILE_FACULTIES } from "@/lib/types";
import { saveProfile, type ProfileValues } from "./actions";

const field =
  "mt-1 min-h-[44px] w-full rounded-xl border border-sand bg-white px-3 py-2 text-sm text-ink";

export default function ProfileForm({ initial }: { initial: ProfileValues }) {
  const [state, action, pending] = useActionState(saveProfile, {
    message: "",
    values: initial,
  });
  const v = state.values;

  return (
    <form
      key={JSON.stringify(v)}
      action={action}
      className="space-y-4 rounded-2xl border border-sand bg-white p-5 shadow-xs"
    >
      <h2 className="font-bold text-ink">Profile details</h2>
      <label className="block text-sm font-medium text-ink">
        Display name
        <input
          name="display_name"
          required
          maxLength={60}
          defaultValue={v.display_name}
          className={field}
        />
      </label>
      <label className="block text-sm font-medium text-ink">
        Faculty (optional)
        <select name="faculty" defaultValue={v.faculty} className={field}>
          <option value="">Prefer not to say</option>
          {PROFILE_FACULTIES.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm font-medium text-ink">
        Short bio (optional)
        <textarea
          name="bio"
          maxLength={300}
          rows={3}
          defaultValue={v.bio}
          className={field}
        />
      </label>
      <button
        disabled={pending}
        className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-hover disabled:opacity-50"
      >
        {pending ? "Saving..." : "Save profile"}
      </button>
      {state.message && (
        <p
          className={`text-sm font-medium ${
            state.ok ? "text-emerald-700" : "text-rose-700"
          }`}
          aria-live="polite"
        >
          {state.message}
        </p>
      )}
    </form>
  );
}
