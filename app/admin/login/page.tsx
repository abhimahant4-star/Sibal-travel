import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { getAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Admin sign in | Sibal Travel", robots: { index: false } };

export default async function Login() {
  if (await getAdmin()) redirect("/admin/dashboard");
  const s = await getSettings();
  return (
    <main className="grid min-h-screen place-items-center bg-brand-deep px-4 py-10">
      <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-lift sm:p-9">
        <Image src={s.branding.logo} alt={s.company.name} width={220} height={90} preload className="mx-auto h-22 w-auto object-contain" />
        <h1 className="mt-6 mb-6 text-center text-2xl font-bold">Admin sign in</h1>
        <LoginForm />
      </div>
    </main>
  );
}
