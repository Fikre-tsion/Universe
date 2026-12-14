"use client";

export default function ReasonInput() {
  return (
    <input
      name="reason"
      required
      minLength={3}
      aria-label="Reason for decision"
      placeholder="Reason for decision (3+ chars)"
      onKeyDown={(e) => {
        if (e.key === "Enter") e.preventDefault();
      }}
      className="min-w-48 flex-1 rounded-xl border border-sand bg-white px-3 py-1.5 text-sm"
    />
  );
}
