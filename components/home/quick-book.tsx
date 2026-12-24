"use client";

import { ArrowRight, CalendarDays, CarFront, Clock, Flag, MapPin } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { TRIP_LABELS, TRIP_TYPES, type TripType } from "@/lib/constants";
import { PATHS } from "@/lib/paths";
import { cn } from "@/lib/utils";

/** Starts a booking: carries what was typed to the full form, where the fare is worked out. */
export function QuickBook({ today, categories, places, from }: { today: string; categories: string[]; places: string[]; from: string }) {
  const router = useRouter();
  const [trip, setTrip] = useState<TripType>("one_way");
  const [date, setDate] = useState("");

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = new URLSearchParams({ trip });
    for (const [k, v] of new FormData(e.currentTarget)) if (typeof v === "string" && v && k !== "trip") q.set(k, v);
    router.push(`${PATHS.booking}?${q}`);
  }

  return (
    <form onSubmit={submit} className="@container min-w-0 overflow-hidden rounded-3xl bg-white text-ink shadow-lift ring-1 ring-white/30" aria-labelledby="quick-title">
      <div className="bg-linear-to-r from-brand-deep to-brand p-4 text-white sm:px-6 sm:py-5">
        <h2 id="quick-title" className="mb-4 text-xl font-bold sm:text-2xl">Get your fare</h2>
        <fieldset>
          <legend className="sr-only">Trip type</legend>
          <div className="flex rounded-full bg-black/25 p-1">
            {TRIP_TYPES.map((t) => (
              <label key={t} className={cn("flex min-h-11 flex-auto cursor-pointer items-center justify-center rounded-full px-1 text-sm font-semibold whitespace-nowrap transition-colors sm:px-4 has-focus-visible:outline-3 has-focus-visible:outline-leaf", trip === t ? "bg-glow text-brand-deep" : "text-white hover:text-glow")}>
                <input type="radio" name="trip" value={t} checked={trip === t} onChange={() => setTrip(t)} className="sr-only" />{TRIP_LABELS[t]}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <div className="grid p-4 sm:p-6 gap-3.5 *:min-w-0 @sm:grid-cols-2 [&_label]:flex [&_label]:items-center [&_label]:gap-1.5 [&_label>svg]:size-4 [&_label>svg]:text-leaf">
        <div><label className="label" htmlFor="q-pickup"><MapPin aria-hidden />Pickup</label><input id="q-pickup" name="pickup" required maxLength={200} defaultValue={from} placeholder="Area, city" className="input" /></div>
        {trip === "local_rental" ? (
          <div><label className="label" htmlFor="q-hours"><Clock aria-hidden />Hours needed</label>
            <select id="q-hours" name="hours" defaultValue="8" className="input">{[2, 4, 6, 8, 10, 12].map((h) => <option key={h} value={h}>{h} hours</option>)}</select></div>
        ) : (
          <div><label className="label" htmlFor="q-drop"><Flag aria-hidden />Drop</label><input id="q-drop" name="drop" required maxLength={200} list="q-places" placeholder="Where to?" className="input" />
            <datalist id="q-places">{places.map((p) => <option key={p} value={p} />)}</datalist></div>
        )}
        <div><label className="label" htmlFor="q-date"><CalendarDays aria-hidden />Pickup date</label><input id="q-date" name="date" type="date" required min={today} value={date} onChange={(e) => setDate(e.target.value)} className="input" /></div>
        <div><label className="label" htmlFor="q-time"><Clock aria-hidden />Time</label><input id="q-time" name="time" type="time" required className="input" /></div>
        {trip === "round_trip" ? (
          <div className="@sm:col-span-2"><label className="label" htmlFor="q-return"><CalendarDays aria-hidden />Return date</label><input id="q-return" name="return" type="date" required min={date || today} className="input" /></div>
        ) : (
          <div className="@sm:col-span-2"><label className="label" htmlFor="q-cat"><CarFront aria-hidden />Vehicle</label>
            <select id="q-cat" name="category" className="input"><option value="">Any</option>{categories.map((c) => <option key={c}>{c}</option>)}</select></div>
        )}
        <button className="btn btn-glow mt-1 min-h-13 text-lg @sm:col-span-2">See fare<ArrowRight className="size-5" aria-hidden /></button>
      </div>
    </form>
  );
}
