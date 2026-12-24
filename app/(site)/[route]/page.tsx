import { CalendarDays, Clock } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DestinationCard } from "@/components/shared/cards";
import { ContactActions } from "@/components/shared/contact-actions";
import { Guide, GuideSections } from "@/components/shared/guide";
import { JsonLd } from "@/components/shared/json-ld";
import { Milestone } from "@/components/shared/milestone";
import { PageHero } from "@/components/shared/page-hero";
import { Photo } from "@/components/shared/photo";
import { getDestinations, getPricingRules, getSettings, getVehicles } from "@/lib/data";
import { PATHS, routePath, routeSlug } from "@/lib/paths";
import { routeFares } from "@/lib/route-fares";
import { pageMetadata, SITE_URL } from "@/lib/seo";
import { cityOf, routeGuide, routeKeyword } from "@/lib/seo-copy";
import { formatINR, photoSource, routeName } from "@/lib/utils";

type Props = { params: Promise<{ route: string }> };
/** Finds the route behind an address such as "patiala-to-shimla-taxi". */
const find = async (segment: string) => {
  const slug = routeSlug(segment);
  return slug && (await getDestinations()).find((d) => d.slug === slug);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [d, s] = await Promise.all([find((await params).route), getSettings()]);
  if (!d) return {};
  const c = cityOf(s), k = routeKeyword(c, d.name);
  const about = [d.distanceKm && `${d.distanceKm} km`, d.travelTime].filter(Boolean).join(", ");
  return pageMetadata(`${routeName(s.booking.baseCity, d.name)} Taxi`, `Book a ${k}${about ? ` (${about})` : ""}. See one-way fares for every car, the best time to go and the top places to visit in ${d.name}.`, routePath(d.slug), d.image,
    [k, `${c} to ${d.name} cab`, `${c} to ${d.name} taxi fare`, `${c} to ${d.name} distance`, `places to visit in ${d.name}`]);
}

export default async function RoutePage({ params }: Props) {
  const { route: segment } = await params;
  const [d, all, s, vehicles, rules] = await Promise.all([find(segment), getDestinations(), getSettings(), getVehicles(), getPricingRules()]);
  if (!d) notFound();
  const base = s.booking.baseCity;
  const route = routeName(base, d.name);
  const at = all.findIndex((x) => x._id === d._id);
  // The next routes in the list, so that every route is linked from others.
  const others = [...all.slice(at + 1), ...all.slice(0, at)].slice(0, 3);
  const keyword = routeKeyword(cityOf(s), d.name);
  const message = `Hello ${s.company.name}, I would like to book a taxi${base ? ` from ${base}` : ""} to ${d.name}.\nDate: \nPickup time: \nPassengers: `;
  const bookUrl = (category?: string) => `${PATHS.booking}?drop=${encodeURIComponent(d.name)}${category ? `&category=${encodeURIComponent(category)}` : ""}`;

  const fares = routeFares(d, vehicles, rules, s);
  const guide = routeGuide(s, d, fares);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Service", serviceType: "Taxi", name: keyword, description: d.summary, url: `${SITE_URL}${routePath(d.slug)}`,
    provider: { "@type": "TaxiService", "@id": `${SITE_URL}/#business`, name: s.company.name }, areaServed: [cityOf(s), d.name],
    ...(fares.length && { offers: { "@type": "AggregateOffer", priceCurrency: "INR", lowPrice: Math.min(...fares.map((f) => f.total)), highPrice: Math.max(...fares.map((f) => f.total)), offerCount: fares.length } }),
  };
  const facts = [
    { Icon: Clock, label: "Drive time", value: d.travelTime },
    { Icon: CalendarDays, label: "Best time to go", value: d.bestTime },
  ].filter((f) => f.value);
  const credits = [{ name: d.name, image: d.image, credit: d.imageCredit }, ...d.places].filter((p) => p.credit);

  return (
    <>
      <JsonLd data={jsonLd} />
      <PageHero title={`${route} taxi`} text={d.summary} image={d.image} trail={[["Routes", PATHS.destinations], [d.name, routePath(d.slug)]]}>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href={bookUrl()} className="btn btn-glow">Book online</Link>
          <ContactActions settings={s} message={message} className="btn-ghost-light max-lg:hidden" />
        </div>
      </PageHero>

      <section className="band">
        <div className="shell grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:grid-rows-[auto_1fr]">
          <div>
            {facts.length > 0 && (
              <div className="flex flex-wrap items-end gap-x-9 gap-y-6">
                {d.distanceKm && <Milestone place={d.name} km={d.distanceKm} className="w-32 shadow-card ring-1 ring-line" />}
                <dl className="grid flex-1 gap-5 sm:grid-cols-2">
                  {facts.map(({ Icon, label, value }) => <div key={label} className="min-w-40"><dt className="flex items-center gap-2 text-slate"><Icon className="size-4.5 text-leaf" aria-hidden />{label}</dt><dd className="mt-1 text-lg font-semibold">{value}</dd></div>)}
                </dl>
              </div>
            )}
            <h2 className="mt-10 text-2xl font-bold sm:text-3xl">About the {keyword} trip</h2>
            <p className="mt-3 max-w-prose text-lg leading-relaxed whitespace-pre-line text-slate">{d.description || d.summary}</p>
          </div>
          <aside className="card h-fit border-t-4 border-t-leaf p-6 lg:sticky lg:top-28 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <h2 className="text-xl font-bold">{keyword} fare</h2>
            <p className="mt-1 text-slate">One way, daytime pickup</p>
            {fares.length ? (
              <>
                <ul className="mt-3 divide-y divide-line">
                  {fares.map((f) => (
                    <li key={f.category}>
                      <Link href={bookUrl(f.category)} aria-label={`Book ${f.category} to ${d.name}, ${formatINR(f.total)}`} className="group flex items-center justify-between gap-3 py-3">
                        <span><span className="font-semibold group-hover:text-brand group-hover:underline">{f.category}</span><span className="block text-sm text-slate">Up to {f.seats} passengers</span></span>
                        <span className="font-display text-lg font-bold text-brand tabular-nums">{formatINR(f.total)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-sm text-slate">{s.booking.fareNote}</p>
              </>
            ) : <p className="mt-2 text-slate">{d.startingPrice ? `From ${formatINR(d.startingPrice)}. ` : ""}Contact us for the price of this trip.</p>}
            <div className="mt-5 grid gap-2.5">
              <Link href={bookUrl()} className="btn btn-glow">Book online</Link>
              <ContactActions settings={s} message={message} className="btn-outline" />
            </div>
          </aside>
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">{guide.title}</h2>
            <p className="mt-3 mb-7 max-w-prose text-lg leading-relaxed text-slate">{guide.intro}</p>
            <GuideSections guide={guide} />
          </div>
        </div>
      </section>

      {d.places.length > 0 && (
        <section className="band bg-mist">
          <div className="shell">
            <h2 className="h2">Best places to visit in {d.name}</h2>
            <p className="lede mb-9">Tell us which stops you want and we will plan the drive around them.</p>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {d.places.map((p) => (
                <li key={p.name} className="card card-lift">
                  {p.image && <div className="relative aspect-3/2"><Photo src={p.image} alt={`${p.name}, ${d.name}`} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" /></div>}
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
      <Guide guide={guide} faqsOnly tinted />
      {others.length > 0 && <section className="band bg-mist"><div className="shell"><h2 className="h2 mb-9">More routes{base && ` from ${base}`}</h2><div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{others.map((x) => <div key={x._id} className="h-80"><DestinationCard destination={x} from={base} /></div>)}</div></div></section>}
    </>
  );
}
