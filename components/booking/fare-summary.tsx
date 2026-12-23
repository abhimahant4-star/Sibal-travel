import type { DistanceSource, Fare } from "@/lib/types";
import { formatINR } from "@/lib/utils";

const SOURCE_NOTE: Partial<Record<DistanceSource, string>> = {
  customer: "Based on the distance you entered. We will check it before confirming.",
  google: "Distance is the driving route from Google Maps.",
};

export function FareSummary({ fare, distanceSource, note }: { fare: Fare; distanceSource?: DistanceSource; note?: string }) {
  const notes = [...fare.notes, ...(distanceSource && fare.total !== null && SOURCE_NOTE[distanceSource] ? [SOURCE_NOTE[distanceSource]] : []), ...(note ? [note] : [])];
  return (
    <div>
      {fare.total === null ? (
        <p className="font-display text-2xl font-bold">Price on request</p>
      ) : (
        <dl className="space-y-3">
          {fare.items.map((i, n) => (
            <div key={n} className="flex justify-between gap-4">
              <dt>{i.label}{i.detail && <span className="block text-sm text-slate">{i.detail}</span>}</dt>
              <dd className="font-medium tabular-nums">{formatINR(i.amount)}</dd>
            </div>
          ))}
          <div className="flex items-baseline justify-between gap-4 border-t border-line pt-4">
            <dt className="font-semibold">Estimated fare</dt>
            <dd className="font-display text-3xl font-bold text-brand tabular-nums">{formatINR(fare.total)}</dd>
          </div>
        </dl>
      )}
      {notes.length > 0 && <ul className="mt-4 space-y-1.5 text-sm leading-relaxed text-slate">{notes.map((n) => <li key={n}>{n}</li>)}</ul>}
    </div>
  );
}
