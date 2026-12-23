import { NextResponse } from "next/server";
import { z } from "zod";
import { adminRoute, parseBody } from "@/lib/api";
import { Booking } from "@/models/Booking";
import { Lead } from "@/models/Lead";
import { Testimonial } from "@/models/Testimonial";

/** Polled by the admin header. "Unseen" means nobody has opened or changed it yet. Reviews count until someone approves or edits them. */
async function counts() {
  const [bookings, leads, reviews] = await Promise.all([Booking.countDocuments({ seenByAdmin: false }), Lead.countDocuments({ seenByAdmin: false }), Testimonial.countDocuments({ isPending: true })]);
  return NextResponse.json({ bookings, leads, reviews });
}
export const GET = adminRoute(counts);

const body = z.union([z.object({ bookingId: z.string().max(40) }), z.object({ leadId: z.string().regex(/^[a-f\d]{24}$/i) }), z.object({ all: z.literal(true) })]);

/** Mark one item, or everything, as seen. */
export const POST = adminRoute(async (req) => {
  const input = await parseBody(req, body);
  const seen = { $set: { seenByAdmin: true } };
  if ("bookingId" in input) await Booking.updateOne({ bookingId: input.bookingId }, seen);
  else if ("leadId" in input) await Lead.updateOne({ _id: input.leadId }, seen);
  else await Promise.all([Booking.updateMany({ seenByAdmin: false }, seen), Lead.updateMany({ seenByAdmin: false }, seen)]);
  return counts();
});
