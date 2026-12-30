"use client";

import AuthShell from "@/components/AuthShell";
import Link from "next/link";
import { useActionState } from "react";
import { register } from "@/app/auth-actions";

export default function RegisterPage() {
  const [message, action, pending] = useActionState(register, "");

  return (
    <AuthShell image="/homeSection/discover2.webp">
    <form action={action} className="flex w-full max-w-sm flex-col gap-3">
      <h1 className="font-moda text-4xl">Get Started Now!</h1>
      <p className="mb-4 text-sm text-gray-500">Create an account to start shopping.</p>
      <input name="name" placeholder="Name" required className="input" />
      <input name="email" type="email" placeholder="Email" required className="input" />
      <input name="password" type="password" placeholder="Password" required minLength={6} className="input" />
      {message && <p role="alert" className="alert">{message}</p>}
      <button disabled={pending} className="btn">
        {pending ? "Processing..." : "Register"}
      </button>
      <p className="text-center text-sm">
        Already have an account? <Link href="/login" className="underline">Login</Link>
      </p>
    </form>
    </AuthShell>
  );
}
