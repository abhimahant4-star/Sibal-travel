import { NextResponse } from "next/server";
import { adminRoute } from "@/lib/api";
import { endSession } from "@/lib/auth";

export const POST = adminRoute(async () => {
  await endSession();
  return NextResponse.json({ message: "Signed out" });
});
