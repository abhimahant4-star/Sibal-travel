import { NextResponse } from "next/server";
import { adminRoute, ApiError, assertOwner, parseBody } from "@/lib/api";
import { BOOKING_STATUS_LABELS } from "@/lib/constants";
import { quoteTrip } from "@/lib/fare-service";
import { bookingStatusSchema, bookingUpdateSchema } from "@/lib/validations";
import { Booking } from "@/models/Booking";

type P = { id: string };

/** Change status. */
export const PATCH = adminRoute<P>(async (req, { params, admin }) => {
  const { status } = await parseBody(req, bookingStatusSchema);
  const changed = await Booking.updateOne(
    { bookingId: params.id, status: { $ne: status } },
    { $set: { status, seenByAdmin: true }, $push: { statusHistory: { status, at: new Date(), by: admin.name } } },
  );
  if (!changed.matchedCount && !(await Booking.exists({ bookingId: params.id }))) throw new ApiError(404, "Booking not found");
  return NextResponse.json({ message: `Marked as ${BOOKING_STATUS_LABELS[status].toLowerCase()}` });
});

/** Edit details. The estimate is recalculated here from the current rules. */
export const PUT = adminRoute<P>(async (req, { params }) => {
  const { name, phone, email, ...input } = await parseBody(req, bookingUpdateSchema);
  if (!(await Booking.exists({ bookingId: params.id }))) throw new ApiError(404, "Booking not found");
  const { fare, distanceKm, distanceSource, vehicleName } = await quoteTrip(input, { trustDistance: true });
  const set: Record<string, unknown> = {
    ...input, customer: { name, phone, email }, fare, distanceKm, distanceSource, seenByAdmin: true,
    returnDate: input.tripType === "round_trip" ? input.returnDate : "",
    rentalHours: input.tripType === "local_rental" ? input.rentalHours : null,
  };
  // Keep the recorded name when the vehicle itself has since been removed.
  if (vehicleName || !input.vehicle) set.vehicleName = vehicleName;
  await Booking.updateOne({ bookingId: params.id }, { $set: set });
  return NextResponse.json({ message: "Booking saved" });
});

export const DELETE = adminRoute<P>(async (_req, { params, admin }) => {
  assertOwner(admin);
  const { deletedCount } = await Booking.deleteOne({ bookingId: params.id });
  if (!deletedCount) throw new ApiError(404, "Booking not found");
  return NextResponse.json({ message: "Booking deleted" });
});
