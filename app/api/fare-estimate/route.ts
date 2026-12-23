import { NextResponse } from "next/server";
import { parseBody, publicRoute } from "@/lib/api";
import { quoteTrip } from "@/lib/fare-service";
import { estimateSchema } from "@/lib/validations";

export const POST = publicRoute({ name: "estimate", max: 60, seconds: 600 }, async (req) => {
  const input = await parseBody(req, estimateSchema);
  const { fare, distanceKm, distanceSource, needsDistance } = await quoteTrip(input);
  return NextResponse.json({ fare, distanceKm, distanceSource, needsDistance });
});
