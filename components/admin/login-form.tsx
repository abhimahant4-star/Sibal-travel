"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Field } from "@/components/shared/field";
import { api } from "@/lib/client";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/api/admin/login", "POST", Object.fromEntries(new FormData(e.currentTarget)));
      router.replace("/admin/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in");
      setBusy(false);
    }
  }
  return (
    <form method="post" onSubmit={submit} className="space-y-5">
      <Field id="email" label="Email"><input id="email" name="email" type="email" required autoComplete="username" className="input" /></Field>
      <Field id="password" label="Password"><input id="password" name="password" type="password" required autoComplete="current-password" className="input" /></Field>
      {error && <p role="alert" className="rounded-xl bg-danger/8 px-4 py-3 font-medium text-danger">{error}</p>}
      <button className="btn btn-primary w-full" disabled={busy}>{busy && <Loader2 className="size-4 animate-spin" aria-hidden />}Sign in</button>
    </form>
  );
}
