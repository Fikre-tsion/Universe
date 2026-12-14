"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";

export type Result = { ok?: boolean; message: string };

export default function ActionForm({
  action,
  children,
  className,
  resetOnOk,
}: {
  action: (prev: Result, form: FormData) => Promise<Result>;
  children: React.ReactNode;
  className?: string;
  resetOnOk?: boolean;
}) {
  const [state, dispatch, pending] = useActionState(action, { message: "" });
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok && resetOnOk) ref.current?.reset();
  }, [state, resetOnOk]);

  return (
    <form
      ref={ref}
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const submitter = (e.nativeEvent as SubmitEvent).submitter;
        const data = new FormData(e.currentTarget, submitter);
        startTransition(() => dispatch(data));
      }}
    >
      <fieldset disabled={pending} className="contents">
        {children}
      </fieldset>
      <p
        role="status"
        className={
          "w-full text-sm empty:hidden " +
          (state.ok ? "text-emerald-700" : "text-red-700")
        }
      >
        {state.message}
      </p>
    </form>
  );
}
