"use client";

import Link from "next/link";
import { useActionState } from "react";
import { register } from "@/app/auth-actions";

export default function RegisterPage() {
  const [message, action, pending] = useActionState(register, "");

  return (
    <form action={action} className="panel mx-auto mt-10 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3">
      <h1 className="title">Register</h1>
      <input name="name" placeholder="Nama" required className="input" />
      <input name="email" type="email" placeholder="Email" required className="input" />
      <input name="password" type="password" placeholder="Password" required minLength={6} className="input" />
      {message && <p role="alert" className="alert">{message}</p>}
      <button disabled={pending} className="btn">
        {pending ? "Memproses..." : "Register"}
      </button>
      <p className="text-center text-sm">
        Sudah punya akun? <Link href="/login" className="underline">Login</Link>
      </p>
    </form>
  );
}
