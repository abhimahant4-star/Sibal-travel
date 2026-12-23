import { ArrowLeft, CalendarDays, Clock, Route } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DestinationCard } from "@/components/shared/cards";
import { ContactActions } from "@/components/shared/contact-actions";
import { PageHero } from "@/components/shared/page-hero";
import { Photo } from "@/components/shared/photo";
import { VEHICLE_CATEGORIES } from "@/lib/constants";
import { getDestinations, getPricingRules, getSettings, getVehicles } from "@/lib/data";
import { computeFare } from "@/lib/pricing";
import { pageMetadata } from "@/lib/seo";
import { formatINR, photoSource, routeName, todayIST } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };
const find = async (slug: string) => (await getDestinations()).find((d) => d.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [d, s] = await Promise.all([find((await params).slug), getSettings()]);
  if (!d) return {};
  const see = d.places.slice(0, 3).map((p) => p.name).join(", ");
  return pageMetadata(`${routeName(s.booking.baseCity, d.name)} Taxi`, `${d.summary}${see ? ` Places to visit: ${see}.` : ""}`, `/destinations/${d.slug}`, d.image);
}

export default async function RoutePage({ params }: Props) {
  const { slug } = await params;
  const [d, all, s, vehicles, rules] = await Promise.all([find(slug), getDestinations(), getSettings(), getVehicles(), getPricingRules()]);
  if (!d) notFound();
  const base = s.booking.baseCity;
  const route = routeName(base, d.name);
  const others = all.filter((x) => x._id !== d._id).slice(0, 3);
  const message = `Hello ${s.company.name}, I would like to book a taxi${base ? ` from ${base}` : ""} to ${d.name}.\nDate: \nPickup time: \nPassengers: `;
  const bookUrl = (category?: string) => `/booking?drop=${encodeURIComponent(d.name)}${category ? `&category=${encodeURIComponent(category)}` : ""}`;

  // Worked out from the live pricing rules, for a daytime pickup in the base city.
  const fares = VEHICLE_CATEGORIES.flatMap((category) => {
    const own = vehicles.filter((v) => v.isAvailable && v.category === category);
    if (!own.length) return [];
    const { total } = computeFare(
      { tripType: "one_way", vehicleCategory: category, pickup: base, destinationId: d._id, distanceKm: d.distanceKm, pickupDate: todayIST(), pickupTime: "12:00" },
      rules, s.booking,
    );
    return total ? [{ category, total, seats: Math.max(...own.map((v) => v.passengers)) }] : [];
  });
  const facts = [
    { Icon: Route, label: "Distance", value: d.distanceKm ? `About ${d.distanceKm} km` : "" },
    { Icon: Clock, label: "Drive time", value: d.travelTime },
    { Icon: CalendarDays, label: "Best time to go", value: d.bestTime },
  ].filter((f) => f.value);
  const credits = [{ name: d.name, image: d.image, credit: d.imageCredit }, ...d.places].filter((p) => p.credit);

  return (
    <>
      <PageHero title={`${route} taxi`} text={d.summary} image={d.image}>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href={bookUrl()} className="btn btn-light">Book online</Link>
          <ContactActions settings={s} message={message} className="btn-ghost-light max-md:hidden" />
        </div>
      </PageHero>

      <section className="band">
        <div className="shell grid gap-10 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <Link href="/destinations" className="tap inline-flex items-center gap-2 font-semibold text-brand hover:underline"><ArrowLeft className="size-4" aria-hidden />All routes</Link>
            {facts.length > 0 && (
              <dl className="mt-6 grid gap-5 sm:grid-cols-3">
                {facts.map(({ Icon, label, value }) => <div key={label}><dt className="flex items-center gap-2 text-slate"><Icon className="size-4.5 text-leaf" aria-hidden />{label}</dt><dd className="mt-1 text-lg font-semibold">{value}</dd></div>)}
              </dl>
            )}
            <h2 className="mt-9 text-2xl font-bold">About the trip</h2>
            <p className="mt-3 max-w-prose text-lg leading-relaxed whitespace-pre-line text-slate">{d.description || d.summary}</p>
          </div>
          <aside className="card h-fit p-6">
            <h2 className="text-xl font-bold">One-way fares</h2>
            {fares.length ? (
              <>
                <ul className="mt-3 divide-y divide-line">
                  {fares.map((f) => (
                    <li key={f.category}>
                      <Link href={bookUrl(f.category)} aria-label={`Book ${f.category} to ${d.name}, ${formatINR(f.total)}`} className="group flex items-center justify-between gap-3 py-3">
                        <span><span className="font-semibold group-hover:text-brand group-hover:underline">{f.category}</span><span className="block text-sm text-slate">Up to {f.seats} passengers</span></span>
                        <span className="font-display text-lg font-bold tabular-nums">{formatINR(f.total)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-sm text-slate">{s.booking.fareNote}</p>
              </>
            ) : <p className="mt-2 text-slate">{d.startingPrice ? `From ${formatINR(d.startingPrice)}. ` : ""}Contact us for the price of this trip.</p>}
            <div className="mt-5 grid gap-2.5">
              <Link href={bookUrl()} className="btn btn-primary">Book online</Link>
              <ContactActions settings={s} message={message} className="btn-outline" />
            </div>
          </aside>
        </div>
      </section>

      {d.places.length > 0 && (
        <section className="band bg-mist">
          <div className="shell">
            <h2 className="h2">Best places to visit in {d.name}</h2>
            <p className="lede mb-9">Tell us which stops you want and we will plan the drive around them.</p>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {d.places.map((p) => (
                <li key={p.name} className="card">
                  {p.image && <div className="relative aspect-3/2"><Photo src={p.image} alt={p.name} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" /></div>}
                  <div className="p-5"><h3 className="text-xl font-bold">{p.name}</h3>{p.text && <p className="mt-2 leading-relaxed text-slate">{p.text}</p>}</div>
                </li>
              ))}
            </ul>
            {credits.length > 0 && (
              <details className="mt-8 text-sm text-slate">
                <summary className="cursor-pointer py-3 font-semibold">Photo credits</summary>
                <ul className="lg:mt-3 lg:space-y-1">
                  {credits.map((c, i) => { const url = photoSource(c.image); return <li key={i}>{url ? <a href={url} target="_blank" rel="noopener noreferrer" className="tap underline">{c.name}</a> : c.name}: {c.credit}</li>; })}
                </ul>
              </details>
            )}
          </div>
        </section>
      )}
      {others.length > 0 && <section className="band"><div className="shell"><h2 className="h2 mb-9">More routes{base && ` from ${base}`}</h2><div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{others.map((x) => <div key={x._id} className="h-80"><DestinationCard destination={x} from={base} /></div>)}</div></div></section>}
    </>
  );
}
