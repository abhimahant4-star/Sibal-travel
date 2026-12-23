import { Search } from "lucide-react";
import Link from "next/link";
import { DestinationCard } from "@/components/shared/cards";
import { BookingCta } from "@/components/shared/cta";
import { FareTable } from "@/components/shared/fare-table";
import { Guide } from "@/components/shared/guide";
import { PageHero } from "@/components/shared/page-hero";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState } from "@/components/shared/states";
import { getDestinations, getPricingRules, getSettings, getVehicles } from "@/lib/data";
import { PATHS } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { cityOf, routesGuide } from "@/lib/seo-copy";
import { unsplash } from "@/lib/settings-defaults";

export const generateMetadata = async () => {
  const c = cityOf(await getSettings());
  return pageMetadata(`Outstation Taxi from ${c}: Routes and Fares`, `Book an outstation taxi from ${c}. Compare fares, distances and drive times for every route, with the best places to visit at each stop.`, PATHS.destinations, undefined, [`taxi from ${c}`, `outstation taxi from ${c}`, `one way taxi from ${c}`, `${c} taxi fare`]);
};
const PER_PAGE = 15;

export default async function Destinations({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const [s, all, params, vehicles, rules] = await Promise.all([getSettings(), getDestinations(), searchParams, getVehicles(), getPricingRules()]);
  const city = cityOf(s);
  const q = String(params.q ?? "").trim().slice(0, 60);
  const found = q ? all.filter((d) => `${d.name} ${d.region} ${d.summary} ${d.places.map((p) => p.name).join(" ")}`.toLowerCase().includes(q.toLowerCase())) : all;
  const pages = Math.max(1, Math.ceil(found.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number.parseInt(String(params.page)) || 1));
  return (
    <>
      <PageHero title={`Outstation taxi from ${city}`} text="Pick a route to see the fare, the drive time and the best places to visit." trail={[["Routes", PATHS.destinations]]} image={unsplash("1501785888041-af3ef285b470", 2000)}>
        <form action={PATHS.destinations} role="search" className="mt-8 flex max-w-lg gap-2 rounded-full bg-white p-1.5">
          <label htmlFor="dest-q" className="sr-only">Search routes</label>
          <input id="dest-q" name="q" type="search" defaultValue={q} placeholder="Place or region" className="min-w-0 flex-1 rounded-full px-4 text-ink placeholder:text-slate" />
          <button className="btn btn-primary shrink-0 max-sm:px-4"><Search className="size-4" aria-hidden /><span className="max-sm:sr-only">Search</span></button>
        </form>
      </PageHero>
      <section className="band">
        <div className="shell">
          {found.length ? (
            <>
              <h2 className="h2 mb-9">{q ? `Results for “${q}”` : `Where to go by taxi from ${city}`}</h2>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{found.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((d) => <div key={d._id} className="h-96"><DestinationCard destination={d} from={s.booking.baseCity} /></div>)}</div>
              <Pagination page={page} pages={pages} params={{ q }} path={PATHS.destinations} />
            </>
          ) : (
            <EmptyState title={q ? `No routes match “${q}”` : "Routes are being added"} text="We drive to many more places than we list. Tell us where you want to go.">
              {q && <Link href={PATHS.destinations} className="btn btn-outline">Show all</Link>}<Link href={PATHS.booking} className="btn btn-primary">Book any route</Link>
            </EmptyState>
          )}
        </div>
      </section>
      {!q && (
        <section className="band bg-mist">
          <div className="shell">
            <h2 className="h2">Fares for a taxi from {city}</h2>
            <p className="lede mb-9">Live one-way estimates. Open a route for every type of car.</p>
            <FareTable routes={all} vehicles={vehicles} rules={rules} settings={s} caption={`One-way fares for a taxi from ${city}`} />
          </div>
        </section>
      )}
      <Guide guide={routesGuide(s, all)} />
      <BookingCta settings={s} />
    </>
  );
}
