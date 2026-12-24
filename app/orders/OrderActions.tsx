"use client";

import { useActionState } from "react";
import { changeOrder } from "./actions";

export default function OrderActions({ id, status }: { id: string; status: string }) {
  const [message, action, pending] = useActionState(changeOrder, "");
  const canCancel = status === "Pending" || status === "Processing";
  if (!canCancel && status !== "Delivered") return null;

  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (canCancel && !confirm("Batalkan pesanan ini?")) e.preventDefault();
      }}
      className="mt-2"
    >
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="intent" value={canCancel ? "cancel" : "confirm"} />
      <button disabled={pending} className="btn-outline">
        {canCancel ? "Batalkan" : "Pesanan diterima"}
      </button>
      {message && <p role="alert" className="alert">{message}</p>}
    </form>
  );
}
