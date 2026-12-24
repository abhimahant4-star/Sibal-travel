import Link from "next/link";
import { routePath } from "@/lib/paths";
import { routeFares } from "@/lib/route-fares";
import type { Destination, PricingRule, SiteSettings, Vehicle } from "@/lib/types";
import { cn, formatINR } from "@/lib/utils";

/** One-way fares from the live pricing rules. Phones show the first two vehicle types; the route page has the rest. */
export function FareTable({ routes, vehicles, rules, settings: s, caption }: { routes: Destination[]; vehicles: Vehicle[]; rules: PricingRule[]; settings: SiteSettings; caption: string }) {
  const rows = routes.flatMap((d) => {
    const fares = d.distanceKm ? routeFares(d, vehicles, rules, s) : [];
    return fares.length ? [{ d, fares }] : [];
  });
  if (!rows.length) return null;
  const has = (c: string) => rows.some((r) => r.fares.some((f) => f.category === c));
  const columns = ["Sedan", "SUV", "Hatchback", "MUV"].filter(has);
  if (!columns.length) return null;
  const hide = (i: number) => cn(i > 1 && "max-md:hidden");
  return (
    <div>
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
        <table className="w-full text-left">
          <caption className="sr-only">{caption}</caption>
          <thead className="bg-linear-to-r from-brand-deep to-brand text-white">
            <tr>
              <th scope="col" className="px-4 py-3.5 font-semibold sm:px-6">Route</th>
              <th scope="col" className="px-4 py-3.5 font-semibold max-lg:hidden">Drive time</th>
              {columns.map((c, i) => <th key={c} scope="col" className={cn("px-3 py-3.5 text-right font-semibold sm:px-6", hide(i))}>{c}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map(({ d, fares }) => (
              <tr key={d._id} className="relative transition-colors even:bg-mist hover:bg-mint">
                <th scope="row" className="px-4 py-3.5 font-semibold sm:px-6">
                  <Link href={routePath(d.slug)} className="after:absolute after:inset-0 hover:text-brand">{s.booking.baseCity && <span className="max-sm:hidden">{s.booking.baseCity} to </span>}{d.name}</Link>
                  <span className="block text-sm font-normal text-slate">{d.distanceKm} km<span className="lg:hidden">{d.travelTime && `, ${d.travelTime}`}</span></span>
                </th>
                <td className="px-4 py-3.5 text-slate max-lg:hidden">{d.travelTime}</td>
                {columns.map((c, i) => {
                  const f = fares.find((x) => x.category === c);
                  return <td key={c} className={cn("px-3 py-3.5 text-right font-display font-bold text-brand tabular-nums sm:px-6", hide(i))}>{f ? formatINR(f.total) : "On request"}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-slate">One-way fares for a daytime pickup. {s.booking.fareNote}</p>
    </div>
  );
}
