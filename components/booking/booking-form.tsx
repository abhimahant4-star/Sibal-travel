"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import type { z } from "zod";
import { Field, invalid } from "@/components/shared/field";
import { Photo } from "@/components/shared/photo";
import { api, RequestError } from "@/lib/client";
import { TRIP_LABELS, TRIP_TYPES, type TripType, type VehicleCategory } from "@/lib/constants";
import type { DistanceSource, Fare } from "@/lib/types";
import { cn } from "@/lib/utils";
import { bookingSchema, estimateSchema } from "@/lib/validations";
import { FareSummary } from "./fare-summary";

export type CategoryOption = { category: VehicleCategory; image: string; seats: number; example: string };
export type BookingPrefill = Partial<{
  tripType: TripType; pickup: string; drop: string; pickupDate: string; pickupTime: string; returnDate: string; rentalHours: number;
  vehicleCategory: VehicleCategory; vehicle: string;
}>;
type Quote = { fare: Fare; distanceKm: number | null; distanceSource: DistanceSource; needsDistance: boolean };
type Input = z.input<typeof bookingSchema>;
type Output = z.output<typeof bookingSchema>;

function uuid() {
  if (crypto.randomUUID) return crypto.randomUUID();
  // randomUUID needs HTTPS; this keeps the form usable over plain http on a local network.
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 15) | 64;
  b[8] = (b[8] & 63) | 128;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
const PLACEHOLDER_ID = "00000000-0000-4000-8000-000000000000";
const toNumber = (v: unknown) => (v === "" || v === null || v === undefined ? null : Number(v));

export function BookingForm({ options, places, today, prefill, vehicleName, fareNote }: {
  options: CategoryOption[]; places: string[]; today: string; prefill: BookingPrefill; vehicleName?: string; fareNote: string;
}) {
  const router = useRouter();
  const [quote, setQuote] = useState<{ key: string; data?: Quote; error?: string } | null>(null);
  const [formError, setFormError] = useState("");
  const [sent, setSent] = useState(false);
  // One id per booking attempt. Retries reuse it, so the server can recognise them.
  const requestId = useRef("");

  const { register, handleSubmit, control, setValue, setError, formState: { errors, isSubmitting } } = useForm<Input, unknown, Output>({
    resolver: zodResolver(bookingSchema),
    mode: "onTouched",
    defaultValues: {
      name: "", phone: "", email: "", pickup: "", drop: "", tripType: "one_way", pickupDate: "", pickupTime: "", returnDate: "",
      vehicleCategory: options[0]?.category, vehicle: "", passengers: 1, rentalHours: 8, distanceKm: null, requirements: "",
      requestId: PLACEHOLDER_ID, expectedTotal: null, website: "", ...prefill,
    },
  });

  const [tripType, pickup, drop, pickupDate, pickupTime, returnDate, vehicleCategory, vehicle, rentalHours, distanceKm] = useWatch({
    control, name: ["tripType", "pickup", "drop", "pickupDate", "pickupTime", "returnDate", "vehicleCategory", "vehicle", "rentalHours", "distanceKm"],
  });
  const local = tripType === "local_rental";

  // Everything the fare depends on, as one string: when it changes, the old quote is stale.
  const trip = estimateSchema.safeParse({
    tripType, pickup, drop, pickupDate, pickupTime, returnDate: tripType === "round_trip" ? returnDate : "", vehicleCategory, vehicle,
    rentalHours: local ? rentalHours : null, distanceKm: local ? null : distanceKm,
  });
  const key = trip.success ? JSON.stringify(trip.data) : "";
  const current = quote?.key === key ? quote : null;
  const loading = Boolean(key) && !current;

  useEffect(() => {
    if (!key) return;
    const abort = new AbortController();
    const timer = setTimeout(async () => {
      try {
        setQuote({ key, data: await api<Quote>("/api/fare-estimate", "POST", JSON.parse(key), abort.signal) });
      } catch (error) {
        if (!abort.signal.aborted) setQuote({ key, error: error instanceof RequestError ? error.message : "Could not work out the fare." });
      }
    }, 450);
    return () => { clearTimeout(timer); abort.abort(); };
  }, [key]);

  const lastQuote = quote?.data;
  const askDistance = !local && Boolean(lastQuote?.needsDistance || lastQuote?.distanceSource === "customer" || distanceKm);

  async function submit(values: Output) {
    if (!current?.data || current.data.needsDistance) return;
    setFormError("");
    requestId.current ||= uuid();
    try {
      const { url } = await api<{ url: string }>("/api/bookings", "POST", { ...values, requestId: requestId.current, expectedTotal: current.data.fare.total });
      setSent(true);
      router.push(url);
    } catch (error) {
      if (!(error instanceof RequestError)) return setFormError("Something went wrong. Please try again.");
      if (error.body.code === "FARE_CHANGED") setQuote({ key, data: error.body.quote as Quote });
      const fields = Object.entries(error.errors);
      fields.forEach(([name, message], i) => setError(name as keyof Input, { message }, { shouldFocus: i === 0 }));
      setFormError(error.message);
    }
  }

  const props = (name: keyof Input) => ({ id: name, ...invalid(name, errors[name]?.message) });
  const err = (name: keyof Input) => errors[name]?.message;

  return (
    <form onSubmit={(e) => handleSubmit(submit, () => setFormError("Please check the highlighted fields"))(e)} noValidate className="grid items-start gap-5 sm:gap-8 lg:grid-cols-[1.75fr_1fr]">
      <div className="min-w-0 space-y-5 sm:space-y-8">
        <section className="card border-t-4 border-t-leaf p-5 sm:p-7">
          <h2 className="text-xl font-bold">Your trip</h2>
          <fieldset className="mt-5">
            <legend className="sr-only">Trip type</legend>
            <div className="grid grid-cols-3 gap-1 rounded-2xl bg-mint p-1">
              {TRIP_TYPES.map((t) => (
                <label key={t} className={cn("flex min-h-11 cursor-pointer items-center justify-center rounded-xl px-2 py-1.5 text-center text-sm font-semibold transition-colors has-focus-visible:outline-3 has-focus-visible:outline-leaf sm:text-base", tripType === t ? "bg-brand text-white" : "text-slate hover:text-brand")}>
                  <input type="radio" value={t} {...register("tripType")} className="sr-only" />{TRIP_LABELS[t]}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="relative mt-6 space-y-5 pl-9">
            {!local && <span aria-hidden className="absolute top-12 bottom-8 left-[0.6rem] border-l-3 border-dashed border-leaf/60" />}
            <Field id="pickup" label="Pickup location" error={err("pickup")} className="relative">
              <span aria-hidden className="absolute top-10 -left-9 size-5.5 rounded-full border-5 border-leaf bg-white" />
              <input {...register("pickup")} {...props("pickup")} className="input" placeholder="Address or area, city" autoComplete="street-address" maxLength={200} />
            </Field>
            <Field id="drop" label="Drop location" optional={local} error={err("drop")} className="relative">
              <span aria-hidden className={cn("absolute top-10 -left-9 size-5.5 rounded-full border-5 bg-white", local ? "border-line" : "border-brand")} />
              <input {...register("drop")} {...props("drop")} className="input" placeholder={local ? "Same as pickup" : "Address or city"} list="places" autoComplete="off" maxLength={200} />
              <datalist id="places">{places.map((p) => <option key={p} value={p} />)}</datalist>
            </Field>
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <Field id="pickupDate" label="Pickup date" error={err("pickupDate")}><input type="date" min={today} {...register("pickupDate")} {...props("pickupDate")} className="input" /></Field>
            <Field id="pickupTime" label="Pickup time" error={err("pickupTime")}><input type="time" {...register("pickupTime")} {...props("pickupTime")} className="input" /></Field>
            {tripType === "round_trip" && <Field id="returnDate" label="Return date" error={err("returnDate")}><input type="date" min={pickupDate || today} {...register("returnDate")} {...props("returnDate")} className="input" /></Field>}
            {local && (
              <Field id="rentalHours" label="Hours needed" error={err("rentalHours")}>
                <select {...register("rentalHours", { setValueAs: toNumber })} {...props("rentalHours")} className="input">{Array.from({ length: 24 }, (_, i) => <option key={i} value={i + 1}>{i + 1} hour{i ? "s" : ""}</option>)}</select>
              </Field>
            )}
            {askDistance && (
              <Field id="distanceKm" label="Approximate one-way distance (km)" error={err("distanceKm")} hint="We do not have this route saved. A rough figure is fine.">
                <input type="number" inputMode="numeric" min={1} max={5000} {...register("distanceKm", { setValueAs: toNumber })} {...props("distanceKm")} className="input" />
              </Field>
            )}
          </div>
        </section>

        <section className="card border-t-4 border-t-leaf p-5 sm:p-7">
          <h2 className="text-xl font-bold">Vehicle</h2>
          {vehicle && vehicleName && (
            <p className="mt-3 flex flex-wrap items-center gap-x-3 rounded-xl bg-mint px-4 py-2.5 text-brand">
              <span>You chose <strong>{vehicleName}</strong></span>
              <button type="button" className="tap font-semibold underline" onClick={() => setValue("vehicle", "")}>Any {vehicleCategory} is fine</button>
            </p>
          )}
          <fieldset className="mt-4">
            <legend className="sr-only">Vehicle category</legend>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {options.map((o) => (
                <label key={o.category} className={cn("cursor-pointer overflow-hidden rounded-xl border-2 transition-colors has-focus-visible:outline-3 has-focus-visible:outline-leaf", vehicleCategory === o.category ? "border-brand bg-mint" : "border-line hover:border-leaf")}>
                  <input type="radio" value={o.category} {...register("vehicleCategory", { onChange: () => setValue("vehicle", "") })} className="sr-only" />
                  <span className="relative block aspect-16/9"><Photo src={o.image} alt="" sizes="(min-width:1024px) 20vw, 45vw" /></span>
                  <span className="block px-3 py-2.5">
                    <span className="block font-semibold">{o.category}</span>
                    <span className="flex items-center gap-1.5 text-sm text-slate"><Users className="size-4" aria-hidden />Up to {o.seats}</span>
                  </span>
                </label>
              ))}
            </div>
            {err("vehicleCategory") && <p className="error">{err("vehicleCategory")}</p>}
          </fieldset>
          <Field id="passengers" label="Number of passengers" error={err("passengers")} className="mt-5 sm:max-w-56">
            <input type="number" inputMode="numeric" min={1} max={60} {...register("passengers", { setValueAs: toNumber })} {...props("passengers")} className="input" />
          </Field>
        </section>

        <section className="card border-t-4 border-t-leaf p-5 sm:p-7">
          <h2 className="text-xl font-bold">Your details</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <Field id="name" label="Full name" error={err("name")} className="sm:col-span-2"><input {...register("name")} {...props("name")} className="input" autoComplete="name" maxLength={80} /></Field>
            <Field id="phone" label="Mobile number" error={err("phone")} hint="We call or message this number to confirm."><input type="tel" {...register("phone")} {...props("phone")} className="input" autoComplete="tel" maxLength={20} /></Field>
            <Field id="email" label="Email address" error={err("email")}><input type="email" {...register("email")} {...props("email")} className="input" autoComplete="email" maxLength={120} /></Field>
            <Field id="requirements" label="Additional requirements" optional error={err("requirements")} className="sm:col-span-2">
              <textarea rows={3} {...register("requirements")} {...props("requirements")} className="input" maxLength={1000} placeholder="Child seat, extra stops, flight number" />
            </Field>
          </div>
          <div className="absolute -left-[9999px]" aria-hidden><label>Website<input {...register("website")} tabIndex={-1} autoComplete="off" /></label></div>
        </section>
      </div>

      <aside className="card border-t-4 border-t-leaf p-5 sm:p-7 lg:sticky lg:top-26" aria-label="Fare estimate">
        <h2 className="text-xl font-bold">Fare estimate</h2>
        <div className="mt-5 min-h-28" aria-live="polite" aria-busy={loading}>
          {!key ? <p className="leading-relaxed text-slate">Fill in your trip and the fare will appear here, part by part.</p>
            : loading ? <p className="flex items-center gap-2 text-slate"><Loader2 className="size-5 animate-spin" aria-hidden />Working out your fare</p>
            : current?.error ? <p className="font-medium text-danger">{current.error}</p>
            : current?.data?.needsDistance ? <p className="leading-relaxed">Add the approximate distance to see your fare.</p>
            : current?.data ? <FareSummary fare={current.data.fare} distanceSource={current.data.distanceSource} note={fareNote} /> : null}
        </div>
        {formError && <p role="alert" className="mt-5 rounded-xl bg-danger/8 px-4 py-3 font-medium text-danger">{formError}</p>}
        <button className="btn btn-primary mt-6 w-full" disabled={isSubmitting || sent || (Boolean(key) && (!current?.data || current.data.needsDistance))}>
          {(isSubmitting || sent) && <Loader2 className="size-4 animate-spin" aria-hidden />}{isSubmitting || sent ? "Sending request" : "Request booking"}
        </button>
        <p className="mt-3 text-center text-sm text-slate">Nothing to pay now. Your booking is confirmed once our team approves it.</p>
      </aside>
    </form>
  );
}
