import { NextResponse } from "next/server";
import { adminRoute, ApiError, parseBody } from "@/lib/api";
import { profileSchema } from "@/lib/validations";
import { Admin } from "@/models/Admin";

export const PATCH = adminRoute(async (req, { admin }) => {
  const input = await parseBody(req, profileSchema);
  if (await Admin.exists({ email: input.email, _id: { $ne: admin._id } }))
    throw new ApiError(422, "That email is already in use", { errors: { email: "Already in use" } });
  await Admin.updateOne({ _id: admin._id }, { $set: input });
  return NextResponse.json({ message: "Profile saved" });
});
