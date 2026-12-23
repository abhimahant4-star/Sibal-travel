import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../lib/mongodb";
import { newPassword, profileSchema } from "../lib/validations";
import { Admin } from "../models/Admin";

/**
 * Creates an admin, or resets the password of an existing one, from ADMIN_EMAIL,
 * ADMIN_PASSWORD, ADMIN_NAME and ADMIN_ROLE. There is no public registration page.
 */
async function main() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME = "Admin", ADMIN_ROLE = "owner" } = process.env;
  const profile = profileSchema.safeParse({ email: ADMIN_EMAIL ?? "", name: ADMIN_NAME });
  if (!profile.success) throw new Error("Set ADMIN_EMAIL to a valid email address.");
  const password = newPassword.safeParse(ADMIN_PASSWORD ?? "");
  if (!password.success) throw new Error(`ADMIN_PASSWORD: ${password.error.issues[0].message}`);
  if (ADMIN_ROLE !== "owner" && ADMIN_ROLE !== "manager") throw new Error("ADMIN_ROLE must be owner or manager.");

  await connectDB();
  const { email, name } = profile.data;
  const existed = await Admin.exists({ email });
  await Admin.updateOne(
    { email },
    { $set: { passwordHash: await bcrypt.hash(password.data, 12), isActive: true, role: ADMIN_ROLE }, $setOnInsert: { name }, $inc: { sessionVersion: 1 } },
    { upsert: true },
  );
  console.log(existed ? `Password reset for ${email}` : `Created ${ADMIN_ROLE} ${email}`);
  await mongoose.disconnect();
}
main().catch((e) => { console.error(e.message ?? e); process.exit(1); });
