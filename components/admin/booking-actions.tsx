"use client";

import { Loader2, Pencil } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, RequestError } from "@/lib/client";
import { BOOKING_STATUS_LABELS, BOOKING_STATUSES, TRIP_LABELS, TRIP_TYPES, VEHICLE_CATEGORIES, type BookingStatus } from "@/lib/constants";
import type { Booking } from "@/lib/types";
import type { FieldErrors } from "@/lib/validations";
import { Dialog } from "./dialog";
import { FormFields, type FieldDef, type Values } from "./form-fields";
import type { Option } from "./resource-configs";
import { toast, toastError } from "./toast";

/** Clears the "new" marker once the page is really opened (not just prefetched). */
export function MarkSeen({ bookingId }: { bookingId: string }) {
  useEffect(() => { api("/api/admin/notifications", "POST", { bookingId }).catch(() => {}); }, [bookingId]);
  return null;
}

export function StatusSelect({ bookingId, status }: { bookingId: string; status: BookingStatus }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <select aria-label={`Status of ${bookingId}`} value={status} disabled={busy} className="input w-auto min-w-40 font-semibold" onChange={async (e) => {
      setBusy(true);
      try { toast((await api(`/api/admin/bookings/${bookingId}`, "PATCH", { status: e.target.value })).message); router.refresh(); }
      catch (err) { toastError(err); } finally { setBusy(false); }
    }}>
      {BOOKING_STATUSES.map((s) => <option key={s} value={s}>{BOOKING_STATUS_LABELS[s]}</option>)}
    </select>
  );
}

const outstation = (v: Values) => v.tripType !== "local_rental";
export function EditBooking({ booking: b, vehicles }: { booking: Booking; vehicles: (Option & { category: string })[] }) {
  const router = useRouter();
  const [values, setValues] = useState<Values | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);

  const fields: FieldDef[] = [
    { name: "name", label: "Customer name", full: true }, { name: "phone", label: "Mobile", type: "tel" }, { name: "email", label: "Email", type: "email" },
    { name: "tripType", label: "Trip type", type: "select", options: TRIP_TYPES.map((t) => ({ value: t, label: TRIP_LABELS[t] })), full: true },
    { name: "pickup", label: "Pickup", full: true }, { name: "drop", label: "Drop", full: true, optional: values?.tripType === "local_rental" },
    { name: "pickupDate", label: "Pickup date", type: "date" }, { name: "pickupTime", label: "Pickup time", type: "time" },
    { name: "returnDate", label: "Return date", type: "date", showIf: (v) => v.tripType === "round_trip" },
    { name: "rentalHours", label: "Rental hours", type: "number", showIf: (v) => !outstation(v) },
    { name: "distanceKm", label: "One-way distance (km)", type: "number", showIf: outstation, hint: "The fare uses the distance you enter here." },
    { name: "vehicleCategory", label: "Vehicle category", type: "select", options: VEHICLE_CATEGORIES },
    { name: "vehicle", label: "Assigned vehicle", type: "select", nullable: true, options: [{ value: "", label: "Not assigned" }, ...vehicles.filter((x) => x.category === values?.vehicleCategory)] },
    { name: "passengers", label: "Passengers", type: "number" },
    { name: "waitingHours", label: "Waiting hours to bill", type: "number" },
    { name: "finalFare", label: "Final fare (₹)", type: "number", optional: true, hint: "Replaces the estimate for the customer and in revenue." },
    { name: "requirements", label: "Customer requirements", type: "textarea", optional: true },
    { name: "adminNotes", label: "Internal notes", type: "textarea", optional: true, hint: "Never shown to the customer." },
  ];
  const open = () => {
    setErrors({});
    setValues({
      ...b.customer, tripType: b.tripType, pickup: b.pickup, drop: b.drop, pickupDate: b.pickupDate, pickupTime: b.pickupTime, returnDate: b.returnDate,
      rentalHours: b.rentalHours, distanceKm: b.distanceKm, vehicleCategory: b.vehicleCategory, vehicle: b.vehicle, passengers: b.passengers,
      waitingHours: b.waitingHours, finalFare: b.finalFare, requirements: b.requirements, adminNotes: b.adminNotes,
    });
  };
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const data = { ...values, waitingHours: values?.waitingHours ?? 0, returnDate: values?.tripType === "round_trip" ? values.returnDate : "" };
      toast((await api(`/api/admin/bookings/${b.bookingId}`, "PUT", data)).message);
      setValues(null);
      router.refresh();
    } catch (error) {
      if (error instanceof RequestError) setErrors(error.errors);
      toastError(error);
    } finally { setBusy(false); }
  }
  return (
    <>
      <button type="button" className="btn btn-outline btn-sm" onClick={open}><Pencil className="size-4" aria-hidden />Edit</button>
      {values && (
        <Dialog wide title={`Edit ${b.bookingId}`} onClose={() => setValues(null)}>
          <form onSubmit={save} noValidate>
            <p className="mb-5 rounded-xl bg-mint px-4 py-3 text-brand">Saving recalculates the estimate from today&rsquo;s pricing rules.</p>
            <FormFields fields={fields} values={values} errors={errors} onChange={(k, v) => setValues((s) => ({ ...s, [k]: v, ...(k === "vehicleCategory" && { vehicle: null }) }))} />
            <div className="mt-7 flex justify-end gap-3"><button type="button" className="btn btn-outline" onClick={() => setValues(null)}>Cancel</button>
              <button className="btn btn-primary" disabled={busy}>{busy && <Loader2 className="size-4 animate-spin" aria-hidden />}Save booking</button></div>
          </form>
        </Dialog>
      )}
    </>
  );
}
