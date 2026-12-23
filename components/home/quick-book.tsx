"use client";

import { ArrowRight } from "lucide-react";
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
    <form onSubmit={submit} className="@container min-w-0 rounded-3xl bg-white p-4 text-ink shadow-lift sm:p-6" aria-labelledby="quick-title">
      <h2 id="quick-title" className="mb-4 text-xl font-bold sm:text-2xl">Get your fare</h2>
      <fieldset>
        <legend className="sr-only">Trip type</legend>
        <div className="flex rounded-full bg-mist p-1">
          {TRIP_TYPES.map((t) => (
            <label key={t} className={cn("flex min-h-11 flex-auto cursor-pointer items-center justify-center rounded-full px-1 text-sm font-semibold whitespace-nowrap transition-colors sm:px-4 has-focus-visible:outline-3 has-focus-visible:outline-leaf", trip === t ? "bg-brand text-white" : "text-slate hover:text-brand")}>
              <input type="radio" name="trip" value={t} checked={trip === t} onChange={() => setTrip(t)} className="sr-only" />{TRIP_LABELS[t]}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-4 grid gap-3.5 *:min-w-0 @sm:grid-cols-2">
        <div><label className="label" htmlFor="q-pickup">Pickup</label><input id="q-pickup" name="pickup" required maxLength={200} defaultValue={from} placeholder="Area, city" className="input" /></div>
        {trip === "local_rental" ? (
          <div><label className="label" htmlFor="q-hours">Hours needed</label>
            <select id="q-hours" name="hours" defaultValue="8" className="input">{[2, 4, 6, 8, 10, 12].map((h) => <option key={h} value={h}>{h} hours</option>)}</select></div>
        ) : (
          <div><label className="label" htmlFor="q-drop">Drop</label><input id="q-drop" name="drop" required maxLength={200} list="q-places" placeholder="Where to?" className="input" />
            <datalist id="q-places">{places.map((p) => <option key={p} value={p} />)}</datalist></div>
        )}
        <div><label className="label" htmlFor="q-date">Pickup date</label><input id="q-date" name="date" type="date" required min={today} value={date} onChange={(e) => setDate(e.target.value)} className="input" /></div>
        <div><label className="label" htmlFor="q-time">Time</label><input id="q-time" name="time" type="time" required className="input" /></div>
        {trip === "round_trip" ? (
          <div className="@sm:col-span-2"><label className="label" htmlFor="q-return">Return date</label><input id="q-return" name="return" type="date" required min={date || today} className="input" /></div>
        ) : (
          <div className="@sm:col-span-2"><label className="label" htmlFor="q-cat">Vehicle</label>
            <select id="q-cat" name="category" className="input"><option value="">Any</option>{categories.map((c) => <option key={c}>{c}</option>)}</select></div>
        )}
        <button className="btn btn-primary mt-1 min-h-13 text-lg @sm:col-span-2">See fare<ArrowRight className="size-4" aria-hidden /></button>
      </div>
    </form>
  );
}
