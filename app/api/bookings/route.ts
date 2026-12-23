import { createHash, randomInt } from "node:crypto";
import { after, NextResponse } from "next/server";
import { ApiError, parseBody, publicRoute } from "@/lib/api";
import { bookingToken } from "@/lib/booking-token";
import { TRIP_LABELS } from "@/lib/constants";
import { quoteTrip } from "@/lib/fare-service";
import { emailOwner } from "@/lib/notify";
import { digits, formatDay, formatINR, formatTime, todayIST, tripInstant } from "@/lib/utils";
import { bookingSchema } from "@/lib/validations";
import { Booking } from "@/models/Booking";

// No 0/O or 1/I, so an ID can be read out over the phone.
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const newBookingId = (prefix: string) =>
  `${prefix}-${todayIST().slice(2).replaceAll("-", "")}-${Array.from({ length: 5 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("")}`;

const confirmation = (bookingId: string, status: number) =>
  NextResponse.json({ bookingId, url: `/booking-confirmation/${bookingId}?key=${bookingToken(bookingId)}` }, { status });

const isDuplicate = (e: unknown, field: string) =>
  typeof e === "object" && e !== null && (e as { code?: number }).code === 11000 &&
  field in ((e as { keyPattern?: object }).keyPattern ?? {});

export const POST = publicRoute({ name: "booking", max: 8, seconds: 900 }, async (req) => {
  const { website, expectedTotal, ...input } = await parseBody(req, bookingSchema);
  if (website) throw new ApiError(400, "We could not accept this request");

  const { fare, distanceKm, distanceSource, needsDistance, vehicleName, settings } = await quoteTrip(input);
  const rules = settings.booking;
  if (!rules.enabled) throw new ApiError(403, "Online booking is paused right now. Please contact us instead.");

  // The same form attempt sent twice: hand back the booking it already made.
  const existing = await Booking.findOne({ requestId: input.requestId }).lean();
  if (existing) return confirmation(existing.bookingId, 200);

  const startsIn = tripInstant(input.pickupDate, input.pickupTime).getTime() - Date.now();
  if (startsIn < rules.minAdvanceHours * 3_600_000)
    throw new ApiError(422, "Please choose a later pickup time", {
      errors: { pickupTime: startsIn < 0 ? "This time has already passed" : `Please book at least ${rules.minAdvanceHours} hours ahead, or call us` },
    });
  if (startsIn > rules.maxAdvanceDays * 86_400_000)
    throw new ApiError(422, "Please choose an earlier date", { errors: { pickupDate: `Bookings open ${rules.maxAdvanceDays} days ahead` } });
  if (needsDistance)
    throw new ApiError(422, "Please add the approximate distance", { errors: { distanceKm: "Enter the approximate distance" }, code: "NEEDS_DISTANCE" });
  if (fare.total !== expectedTotal)
    throw new ApiError(409, "The fare has been updated. Please review it and send your request again.", {
      code: "FARE_CHANGED", quote: { fare, distanceKm, distanceSource, needsDistance },
    });

  // The same trip from the same phone, sent again as a new attempt.
  const dedupeKey = createHash("sha256")
    .update([digits(input.phone).slice(-10), input.pickup, input.drop, input.tripType, input.pickupDate, input.pickupTime].join("|").toLowerCase())
    .digest("hex");
  if (await Booking.exists({ dedupeKey, requestId: { $ne: input.requestId }, status: { $ne: "cancelled" }, createdAt: { $gt: new Date(Date.now() - 30 * 60_000) } }))
    throw new ApiError(409, "We already have a request for this trip from this number. Our team will contact you soon.", { code: "DUPLICATE" });

  const { name, phone, email, returnDate, rentalHours, drop, ...trip } = input;
  const doc = {
    ...trip, dedupeKey, customer: { name, phone, email },
    drop,
    returnDate: input.tripType === "round_trip" ? returnDate : "",
    rentalHours: input.tripType === "local_rental" ? rentalHours : null,
    distanceKm, distanceSource, fare, vehicleName,
    statusHistory: [{ status: "new", at: new Date(), by: "Customer" }],
  };
  for (let attempt = 0; ; attempt++) {
    const bookingId = newBookingId(rules.idPrefix);
    try {
      await Booking.create({ ...doc, bookingId });
      after(() =>
        emailOwner(`New booking ${bookingId}: ${input.pickup} to ${drop || "local rental"}`, [
          `Booking ID: ${bookingId}`,
          `Customer: ${name}, ${phone}, ${email}`,
          `Trip: ${TRIP_LABELS[input.tripType]}, ${input.vehicleCategory}${vehicleName ? ` (${vehicleName})` : ""}, ${input.passengers} passenger(s)`,
          `Pickup: ${input.pickup}, ${formatDay(input.pickupDate)} at ${formatTime(input.pickupTime)}`,
          `Drop: ${drop || "Local rental"}`,
          `Estimate: ${fare.total === null ? "needs a quote" : formatINR(fare.total)}`,
          "",
          "This booking is waiting for your confirmation in the admin panel.",
        ]),
      );
      return confirmation(bookingId, 201);
    } catch (error) {
      if (isDuplicate(error, "requestId")) {
        const first = await Booking.findOne({ requestId: input.requestId }).lean();
        if (first) return confirmation(first.bookingId, 200);
      }
      if (!isDuplicate(error, "bookingId") || attempt >= 4) throw error;
    }
  }
});
