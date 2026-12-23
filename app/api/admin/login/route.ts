import { NextResponse } from "next/server";
import { ApiError, parseBody, publicRoute } from "@/lib/api";
import { checkCredentials, startSession } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validations";

export const POST = publicRoute({ name: "login", max: 10, seconds: 900 }, async (req) => {
  const { email, password } = await parseBody(req, loginSchema);
  // A second limit per account slows guessing spread across many addresses.
  if (!(await rateLimit("login-account", email, 20, 900))) throw new ApiError(429, "Too many attempts. Please try again in 15 minutes.");
  const admin = await checkCredentials(email, password);
  if (!admin) throw new ApiError(401, "Email or password is incorrect");
  admin.lastLoginAt = new Date();
  await admin.save();
  await startSession(String(admin._id), admin.sessionVersion);
  return NextResponse.json({ message: "Signed in" });
});
