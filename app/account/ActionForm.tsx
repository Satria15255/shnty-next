"use client";

import { useActionState } from "react";

export default function ActionForm({
  action,
  label,
  children,
}: {
  action: (state: string, form: FormData) => Promise<string>;
  label: string;
  children: React.ReactNode;
}) {
  const [message, run, pending] = useActionState(action, "");
  return (
    <form action={run} className="panel flex flex-col gap-3">
      {children}
      {message && <p role="status" className="alert">{message}</p>}
      <button disabled={pending} className="btn">{label}</button>
    </form>
  );
}
