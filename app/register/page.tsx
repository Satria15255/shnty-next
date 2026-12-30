"use client";

import AuthShell from "@/components/AuthShell";
import Link from "next/link";
import { useActionState } from "react";
import { register } from "@/app/auth-actions";

export default function RegisterPage() {
  const [message, action, pending] = useActionState(register, "");

  return (
    <AuthShell
      image="/homeSection/discover2.webp"
      className="h-screen flex flex-col justify-around"
    >
      <form
        action={action}
        className="flex w-full items-center max-w-sm flex-col gap-3"
      >
        <h1 className="font-moda text-4xl">Get Started Now!</h1>
        <p className="mb-4 text-sm text-gray-500">
          Buat akun untuk mulai belanja.
        </p>
        <input name="name" placeholder="Nama" required className="input" />
        <input
          name="email"
          type="email"
          placeholder="Email"
          required
          className="input"
        />
        <input
          name="password"
          type="password"
          placeholder="Password"
          required
          minLength={6}
          className="input"
        />
        {message && (
          <p role="alert" className="alert">
            {message}
          </p>
        )}
        <button disabled={pending} className="btn w-full">
          {pending ? "Memproses..." : "Register"}
        </button>
        <p className="text-center text-sm">
          Sudah punya akun?{" "}
          <Link href="/login" className="underline">
            Login
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
