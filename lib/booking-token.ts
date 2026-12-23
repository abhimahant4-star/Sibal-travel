import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { authSecret } from "./session";

/** Unguessable key for a confirmation page. Knowing a booking ID alone is not enough to see it. */
export const bookingToken = (bookingId: string) =>
  createHmac("sha256", authSecret()).update(`booking:${bookingId}`).digest("base64url");

export function isBookingToken(bookingId: string, token: string) {
  const a = Buffer.from(bookingToken(bookingId));
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}
