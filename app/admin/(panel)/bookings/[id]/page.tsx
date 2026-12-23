import { ArrowLeft, Mail, Phone } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EditBooking, MarkSeen, StatusSelect } from "@/components/admin/booking-actions";
import { DeleteButton } from "@/components/admin/dialog";
import { FareSummary } from "@/components/booking/fare-summary";
import { BrandIcon } from "@/components/shared/icons";
import { requireAdminPage } from "@/lib/auth";
import { BOOKING_STATUS_LABELS, TRIP_LABELS } from "@/lib/constants";
import { readSettings } from "@/lib/data";
import type { Booking as BookingType, Vehicle as VehicleType } from "@/lib/types";
import { formatDateTime, formatDay, formatINR, formatTime, serialize, whatsappLink } from "@/lib/utils";
import { Booking } from "@/models/Booking";
import { Vehicle } from "@/models/Vehicle";

const SOURCES = { destination: "saved destination", google: "Google Maps", customer: "customer's estimate, please check", admin: "set by admin", none: "" };

export default async function BookingDetail({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminPage();
  const { id } = await params;
  const [doc, s, vehicleDocs] = await Promise.all([Booking.findOne({ bookingId: id }).lean(), readSettings(), Vehicle.find().sort({ name: 1 }).lean()]);
  if (!doc) notFound();
  const b = serialize<BookingType>(doc);
  const vehicles = serialize<VehicleType[]>(vehicleDocs).map((v) => ({ value: v._id, label: v.name, category: v.category }));
  const fare = b.finalFare ?? b.fare.total;
  const message = `Hello ${b.customer.name}, this is ${s.company.name} about your booking ${b.bookingId}: ${b.pickup}${b.drop ? ` to ${b.drop}` : ""} on ${formatDay(b.pickupDate)} at ${formatTime(b.pickupTime)}.${fare === null ? "" : ` Fare: ${formatINR(fare)}.`}`;
  const trip: [string, React.ReactNode][] = [
    ["Trip type", TRIP_LABELS[b.tripType] + (b.rentalHours ? `, ${b.rentalHours} hours` : "")], ["Pickup", b.pickup], ["Drop", b.drop || "Same as pickup"],
    ["Date and time", `${formatDay(b.pickupDate)}, ${formatTime(b.pickupTime)}`], ...(b.returnDate ? [["Return", formatDay(b.returnDate)] as [string, string]] : []),
    ["Vehicle", b.vehicleName ? `${b.vehicleName} (${b.vehicleCategory})` : `Any ${b.vehicleCategory}`], ["Passengers", b.passengers],
    ...(b.distanceKm ? [["One-way distance", `${b.distanceKm} km (${SOURCES[b.distanceSource]})`] as [string, string]] : []),
    ["Requirements", b.requirements || "None"],
  ];
  return (
    <>
      <MarkSeen bookingId={b.bookingId} />
      <Link href="/admin/bookings" className="tap inline-flex items-center gap-2 font-semibold text-brand hover:underline"><ArrowLeft className="size-4" aria-hidden />Bookings</Link>
      <div className="mt-3 mb-6 flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-2xl font-bold sm:text-3xl">{b.bookingId}</h1><p className="mt-1 text-slate">Requested {formatDateTime(b.createdAt)}</p></div>
        <div className="flex flex-wrap items-center gap-2"><StatusSelect bookingId={b.bookingId} status={b.status} /><EditBooking booking={b} vehicles={vehicles} />
          {admin.role === "owner" && <DeleteButton url={`/api/admin/bookings/${b.bookingId}`} name={`Booking ${b.bookingId}`} after="/admin/bookings" />}</div>
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <section className="card p-5 sm:p-6"><h2 className="text-lg font-bold">Customer</h2>
            <p className="mt-3 text-xl font-semibold">{b.customer.name}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a className="btn btn-outline btn-sm" href={`tel:${b.customer.phone.replace(/[^\d+]/g, "")}`}><Phone className="size-4" aria-hidden />{b.customer.phone}</a>
              <a className="btn btn-outline btn-sm" target="_blank" rel="noopener noreferrer" href={whatsappLink(b.customer.phone, message)}><BrandIcon name="whatsapp" className="size-4" />WhatsApp</a>
              <a className="btn btn-outline btn-sm max-w-full wrap-anywhere" href={`mailto:${b.customer.email}`}><Mail className="size-4" aria-hidden />{b.customer.email}</a>
            </div>
            <p className="mt-3 text-sm text-slate">WhatsApp opens with a message ready. You choose when to send it.</p>
          </section>
          <section className="card p-5 sm:p-6"><h2 className="text-lg font-bold">Trip</h2><dl className="mt-3 divide-y divide-line">{trip.map(([k, v]) => <div key={k} className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr]"><dt className="text-slate">{k}</dt><dd className="font-medium whitespace-pre-line wrap-anywhere">{v}</dd></div>)}</dl></section>
        </div>
        <div className="space-y-6">
          <section className="card p-5 sm:p-6"><h2 className="mb-4 text-lg font-bold">Fare</h2>
            {b.finalFare !== null && <p className="mb-5 rounded-xl bg-mint p-4"><span className="block text-sm text-slate">Final fare</span><span className="font-display text-3xl font-bold text-brand">{formatINR(b.finalFare)}</span></p>}
            {fare === null ? <p>No pricing rule covers this trip. Edit the booking to set a final fare.</p> : <FareSummary fare={b.fare} />}
          </section>
          <section className="card p-5 sm:p-6"><h2 className="text-lg font-bold">Internal notes</h2><p className="mt-2 leading-relaxed whitespace-pre-line text-slate">{b.adminNotes || "No notes. Use Edit to add one."}</p></section>
          <section className="card p-5 sm:p-6"><h2 className="text-lg font-bold">Status history</h2><ol className="mt-3 space-y-3 border-l-2 border-dashed border-leaf/60 pl-4">{b.statusHistory.map((h, i) => <li key={i}><p className="font-semibold">{BOOKING_STATUS_LABELS[h.status]}</p><p className="text-sm text-slate">{h.by}, {formatDateTime(h.at)}</p></li>)}</ol></section>
        </div>
      </div>
    </>
  );
}
