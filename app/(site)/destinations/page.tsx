import { Search } from "lucide-react";
import Link from "next/link";
import { DestinationCard } from "@/components/shared/cards";
import { BookingCta } from "@/components/shared/cta";
import { PageHero } from "@/components/shared/page-hero";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState } from "@/components/shared/states";
import { getDestinations, getSettings } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { unsplash } from "@/lib/settings-defaults";

export const generateMetadata = () => getSettings().then(({ booking: { baseCity: c } }) => pageMetadata(c ? `Taxi Routes from ${c}` : "Taxi Routes", `Outstation taxi routes${c ? ` from ${c}` : ""}, with fares, drive times and the best places to visit.`, "/destinations"));
const PER_PAGE = 15;

export default async function Destinations({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const [s, all, params] = await Promise.all([getSettings(), getDestinations(), searchParams]);
  const q = String(params.q ?? "").trim().slice(0, 60);
  const found = q ? all.filter((d) => `${d.name} ${d.region} ${d.summary} ${d.places.map((p) => p.name).join(" ")}`.toLowerCase().includes(q.toLowerCase())) : all;
  const pages = Math.max(1, Math.ceil(found.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number.parseInt(String(params.page)) || 1));
  return (
    <>
      <PageHero title={`Taxi routes${s.booking.baseCity && ` from ${s.booking.baseCity}`}`} text="Pick a route to see the fare, the drive time and the best places to visit." image={unsplash("1501785888041-af3ef285b470", 2000)}>
        <form action="/destinations" role="search" className="mt-8 flex max-w-lg gap-2 rounded-full bg-white p-1.5">
          <label htmlFor="dest-q" className="sr-only">Search routes</label>
          <input id="dest-q" name="q" type="search" defaultValue={q} placeholder="Search by place or region" className="min-w-0 flex-1 rounded-full px-4 text-ink placeholder:text-slate" />
          <button className="btn btn-primary"><Search className="size-4" aria-hidden />Search</button>
        </form>
      </PageHero>
      <section className="band">
        <div className="shell">
          {found.length ? (
            <>
              <h2 className="sr-only">{q ? `Results for ${q}` : "All routes"}</h2>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{found.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((d) => <div key={d._id} className="h-96"><DestinationCard destination={d} from={s.booking.baseCity} /></div>)}</div>
              <Pagination page={page} pages={pages} params={{ q }} path="/destinations" />
            </>
          ) : (
            <EmptyState title={q ? `No routes match “${q}”` : "Routes are being added"} text="We drive to many more places than we list. Tell us where you want to go.">
              {q && <Link href="/destinations" className="btn btn-outline">Show all</Link>}<Link href="/booking" className="btn btn-primary">Book any route</Link>
            </EmptyState>
          )}
        </div>
      </section>
      <BookingCta settings={s} />
    </>
  );
}
