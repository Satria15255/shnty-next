"use client";

import { useActionState, useState } from "react";
import { payOrder } from "@/app/checkout/actions";

export default function PayForm({ id }: { id: string }) {
  const [message, action, pending] = useActionState(payOrder, "");
  const [provider, setProvider] = useState("Visa");

  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="provider" value={provider} />
      <p className="text-lg font-semibold">Payment Method</p>
      <div className="grid grid-cols-2 gap-2">
        {["Visa", "Mastercard"].map((p) => (
          <button key={p} type="button" aria-label={p} aria-pressed={p === provider} onClick={() => setProvider(p)} className={`flex h-16 cursor-pointer items-center justify-center rounded-md border bg-white transition ${p === provider ? "border-black ring-2 ring-black" : "border-gray-300 hover:border-black"}`}>
            <img src={`/logo/${p.toLowerCase()}.svg`} alt="" className="h-8 w-20 object-contain" />
          </button>
        ))}
      </div>
      <p className="alert">This is a simulated payment. Use made-up details, never a real card.</p>
      {/* Tanpa atribut name: data kartu tidak pernah dikirim ke server */}
      <input placeholder="Card Name" aria-label="Card Name" required autoComplete="off" className="input" />
      <input placeholder="Card Number" aria-label="Card Number" required inputMode="numeric" maxLength={19} autoComplete="off" className="input" />
      <div className="grid grid-cols-3 gap-2">
        <input placeholder="MM" aria-label="Expired Month" required maxLength={2} autoComplete="off" className="input" />
        <input placeholder="YY" aria-label="Expired Year" required maxLength={2} autoComplete="off" className="input" />
        <input placeholder="CVV" aria-label="CVV" type="password" required maxLength={4} autoComplete="off" className="input" />
      </div>
      {message && <p role="alert" className="alert">{message}</p>}
      <button disabled={pending} className="btn">{pending ? "Processing..." : "Pay Now"}</button>
    </form>
  );
}
