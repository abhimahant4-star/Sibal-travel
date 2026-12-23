import "server-only";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { Admin } from "@/models/Admin";
import type { AdminRole } from "./constants";
import { connectDB } from "./mongodb";
import { SESSION_COOKIE, SESSION_SECONDS, signSession, verifySession } from "./session";
import type { AdminUser } from "./types";

export const hashPassword = (password: string) => bcrypt.hash(password, 12);

// Compared against when the email is unknown, so both cases take the same time.
const DUMMY_HASH = bcrypt.hashSync("no-such-account", 12);

export async function checkCredentials(email: string, password: string) {
  await connectDB();
  const admin = await Admin.findOne({ email }).select("+passwordHash");
  const ok = await bcrypt.compare(password, admin?.passwordHash ?? DUMMY_HASH);
  return ok && admin?.isActive ? admin : null;
}

export async function startSession(id: string, version: number) {
  const token = await signSession(id, version);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export const endSession = async () => (await cookies()).delete(SESSION_COOKIE);

/** The signed-in admin, re-checked against the database once per request. */
export const getAdmin = cache(async (): Promise<AdminUser | null> => {
  const session = await verifySession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!session) return null;
  await connectDB();
  const admin = await Admin.findById(session.id).lean();
  if (!admin || !admin.isActive || admin.sessionVersion !== session.version) return null;
  return { _id: String(admin._id), name: admin.name, email: admin.email, role: admin.role };
});

/** Call at the top of every admin page. Layout checks alone do not cover client-side navigation. */
export async function requireAdminPage(role?: AdminRole) {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  if (role === "owner" && admin.role !== "owner") redirect("/admin/dashboard");
  return admin;
}
