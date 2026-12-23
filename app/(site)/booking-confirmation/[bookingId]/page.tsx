import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FareSummary } from "@/components/booking/fare-summary";
import { BrandIcon } from "@/components/shared/icons";
import { PrintButton } from "@/components/shared/print-button";
import { isBookingToken } from "@/lib/booking-token";
import { TRIP_LABELS, type BookingStatus } from "@/lib/constants";
import { getSettings } from "@/lib/data";
import { connectDB } from "@/lib/mongodb";
import type { Booking as BookingType } from "@/lib/types";
import { formatDay, formatINR, formatTime, serialize, whatsappLink } from "@/lib/utils";
import { Booking } from "@/models/Booking";

export const metadata: Metadata = { title: "Your booking request | Sibal Travel", robots: { index: false, follow: false } };

const COPY: Record<BookingStatus, [string, string]> = {
  new: ["We have your request", "It is not confirmed yet. Our team will check the details and contact you on the number you gave."],
  pending: ["We are working on your booking", "Our team is arranging your trip and will contact you to confirm."],
  confirmed: ["Your booking is confirmed", "Your trip is set. Keep this booking ID for any questions."],
  completed: ["Trip completed", "Thank you for travelling with us."],
  cancelled: ["This booking was cancelled", "If this is unexpected, please contact us."],
};

export default async function Confirmation({ params, searchParams }: { params: Promise<{ bookingId: string }>; searchParams: Promise<{ key?: string }> }) {
  const [{ bookingId }, { key }] = await Promise.all([params, searchParams]);
  if (typeof key !== "string" || !isBookingToken(bookingId, key)) notFound();
  await connectDB();
  const [doc, s] = await Promise.all([
    // Only what the customer may see: internal notes and history stay on the server.
    Booking.findOne({ bookingId }).select("-adminNotes -statusHistory -requestId -dedupeKey -seenByAdmin").lean(),
    getSettings(),
  ]);
  if (!doc) notFound();
  const b = serialize<BookingType>(doc);
  const [title, text] = COPY[b.status];
  const rows: [string, string][] = [
    ["Trip", TRIP_LABELS[b.tripType] + (b.rentalHours ? `, ${b.rentalHours} hours` : "")],
    ["Pickup", b.pickup],
    ...(b.drop ? [["Drop", b.drop] as [string, string]] : []),
    ["Date and time", `${formatDay(b.pickupDate)}, ${formatTime(b.pickupTime)}`],
    ...(b.returnDate ? [["Return", formatDay(b.returnDate)] as [string, string]] : []),
    ["Vehicle", b.vehicleName ? `${b.vehicleName} (${b.vehicleCategory})` : b.vehicleCategory],
    ["Passengers", String(b.passengers)],
    ["Name", b.customer.name], ["Mobile", b.customer.phone], ["Email", b.customer.email],
    ...(b.requirements ? [["Requirements", b.requirements] as [string, string]] : []),
  ];
  const message = `Hello ${s.company.name}, this is about my booking ${b.bookingId}: ${b.pickup}${b.drop ? ` to ${b.drop}` : ""} on ${formatDay(b.pickupDate)} at ${formatTime(b.pickupTime)}.`;

  return (
    <div className="bg-mist">
      <div className="shell max-w-5xl py-10 sm:py-14">
        <div className="rounded-3xl bg-brand p-7 text-white sm:p-10">
          <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
          <p className="mt-3 max-w-xl text-lg text-white/90">{text}</p>
          <p className="mt-7 text-white/85">Booking ID</p>
          <p className="font-display text-3xl font-bold tracking-wide select-all sm:text-4xl">{b.bookingId}</p>
        </div>
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
          <section className="card p-6">
            <h2 className="text-xl font-bold">Trip details</h2>
            <dl className="mt-4 divide-y divide-line">{rows.map(([k, v]) => <div key={k} className="grid gap-1 py-3 sm:grid-cols-[9rem_1fr]"><dt className="text-slate">{k}</dt><dd className="font-medium wrap-anywhere">{v}</dd></div>)}</dl>
          </section>
          <section className="card p-6">
            <h2 className="mb-4 text-xl font-bold">Fare</h2>
            {b.finalFare !== null && <p className="mb-5 rounded-xl bg-mint p-4"><span className="block text-sm text-slate">Final fare, set by our team</span><span className="font-display text-3xl font-bold text-brand">{formatINR(b.finalFare)}</span></p>}
            <FareSummary fare={b.fare} distanceSource={b.distanceSource} note={b.finalFare === null ? s.booking.fareNote : undefined} />
          </section>
        </div>
        <div className="no-print mt-7 flex flex-wrap items-center gap-3">
          {s.contact.whatsapp && <a href={whatsappLink(s.contact.whatsapp, message)} target="_blank" rel="noopener noreferrer" className="btn btn-primary"><BrandIcon name="whatsapp" />Message us about this booking</a>}
          <PrintButton /><Link href="/" className="btn btn-outline">Back to home</Link>
        </div>
        <p className="no-print mt-4 text-sm text-slate">Save this page&rsquo;s link to check your status later. Anyone with the link can see these details, so keep it private.</p>
      </div>
    </div>
  );
}
