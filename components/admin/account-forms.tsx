"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, RequestError } from "@/lib/client";
import type { AdminUser } from "@/lib/types";
import type { FieldErrors } from "@/lib/validations";
import { Field, invalid } from "@/components/shared/field";
import { toast, toastError } from "./toast";

function useSave(url: string, method: string) {
  const router = useRouter();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  async function save(data: unknown) {
    setBusy(true);
    setErrors({});
    try { toast((await api(url, method, data)).message); router.refresh(); return true; }
    catch (e) { if (e instanceof RequestError) setErrors(e.errors); toastError(e); return false; }
    finally { setBusy(false); }
  }
  return { errors, setErrors, busy, save };
}

export function ProfileForm({ admin }: { admin: AdminUser }) {
  const { errors, busy, save } = useSave("/api/admin/profile", "PATCH");
  return (
    <form noValidate className="card p-5 sm:p-7" onSubmit={(e) => { e.preventDefault(); save(Object.fromEntries(new FormData(e.currentTarget))); }}>
      <h2 className="text-xl font-bold">Your profile</h2>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <Field id="p-name" label="Name" error={errors.name}><input id="p-name" name="name" defaultValue={admin.name} autoComplete="name" className="input" {...invalid("p-name", errors.name)} /></Field>
        <Field id="p-email" label="Sign-in email" error={errors.email}><input id="p-email" name="email" type="email" defaultValue={admin.email} autoComplete="email" className="input" {...invalid("p-email", errors.email)} /></Field>
      </div>
      <button className="btn btn-primary mt-7" disabled={busy}>Save profile</button>
    </form>
  );
}

export function PasswordForm({ email }: { email: string }) {
  const { errors, setErrors, busy, save } = useSave("/api/admin/password", "POST");
  return (
    <form noValidate method="post" className="card p-5 sm:p-7" onSubmit={async (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const { confirm, ...data } = Object.fromEntries(new FormData(form));
      if (confirm !== data.newPassword) return setErrors({ confirm: "The passwords do not match" });
      if (await save({ currentPassword: data.currentPassword, newPassword: data.newPassword })) form.reset();
    }}>
      <h2 className="text-xl font-bold">Change password</h2>
      <p className="mt-1 text-slate">This signs you out on every other device.</p>
      <input type="hidden" name="username" autoComplete="username" value={email} readOnly />
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <Field id="pw-now" label="Current password" error={errors.currentPassword} className="sm:col-span-2 sm:max-w-sm"><input id="pw-now" name="currentPassword" type="password" autoComplete="current-password" className="input" {...invalid("pw-now", errors.currentPassword)} /></Field>
        <Field id="pw-new" label="New password" error={errors.newPassword} hint="At least 10 characters, with letters and a number."><input id="pw-new" name="newPassword" type="password" autoComplete="new-password" className="input" {...invalid("pw-new", errors.newPassword)} /></Field>
        <Field id="pw-2" label="New password again" error={errors.confirm}><input id="pw-2" name="confirm" type="password" autoComplete="new-password" className="input" {...invalid("pw-2", errors.confirm)} /></Field>
      </div>
      <button className="btn btn-primary mt-7" disabled={busy}>Change password</button>
    </form>
  );
}
