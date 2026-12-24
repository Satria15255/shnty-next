"use client";

import { useActionState } from "react";
import { payOrder } from "@/app/checkout/actions";

export default function PayForm({ id }: { id: string }) {
  const [message, action, pending] = useActionState(payOrder, "");

  return (
    <form action={action} className="mt-4 flex gap-2">
      <input type="hidden" name="id" value={id} />
      <select name="provider" aria-label="Provider" className="input">
        <option>Visa</option>
        <option>Mastercard</option>
      </select>
      <button disabled={pending} className="btn">Bayar</button>
      {message && <p role="alert" className="alert">{message}</p>}
    </form>
  );
}
