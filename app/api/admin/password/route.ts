import { NextResponse } from "next/server";
import { adminRoute, ApiError, parseBody } from "@/lib/api";
import { checkCredentials, hashPassword, startSession } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { passwordSchema } from "@/lib/validations";

export const POST = adminRoute(async (req, { admin }) => {
  if (!(await rateLimit("password", admin._id, 10, 900))) throw new ApiError(429, "Too many attempts. Please try again in 15 minutes.");
  const { currentPassword, newPassword } = await parseBody(req, passwordSchema);
  const doc = await checkCredentials(admin.email, currentPassword);
  if (!doc) throw new ApiError(422, "Your current password is incorrect", { errors: { currentPassword: "Incorrect password" } });
  doc.passwordHash = await hashPassword(newPassword);
  doc.sessionVersion += 1;
  await doc.save();
  await startSession(admin._id, doc.sessionVersion);
  return NextResponse.json({ message: "Password changed. Other devices have been signed out." });
});
