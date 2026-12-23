import { NextResponse } from "next/server";
import { adminRoute, ApiError } from "@/lib/api";
import { readForm, storeImage } from "@/lib/image";

export const POST = adminRoute(async (req, { admin }) => {
  const file = (await readForm(req)).get("file");
  if (!(file instanceof File) || !file.size) throw new ApiError(400, "Choose an image to upload");
  return NextResponse.json({ url: await storeImage(file, admin.email) }, { status: 201 });
});
