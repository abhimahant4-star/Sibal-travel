import { ServiceCard } from "@/components/shared/cards";
import { BookingCta } from "@/components/shared/cta";
import { Guide } from "@/components/shared/guide";
import { PageHero } from "@/components/shared/page-hero";
import { EmptyState } from "@/components/shared/states";
import { getDestinations, getServices, getSettings } from "@/lib/data";
import { PATHS } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { cityOf, servicesGuide } from "@/lib/seo-copy";

export const generateMetadata = async () => {
  const c = cityOf(await getSettings());
  return pageMetadata(`Taxi Service in ${c}: Local and Outstation`, `Choose a taxi service in ${c}: local rides, outstation trips, airport transfers, full-day rentals and sightseeing. See the fare before you book.`, PATHS.services, undefined, [`taxi service in ${c}`, `local taxi ${c}`, `airport taxi ${c}`, `outstation taxi ${c}`]);
};

export default async function Services() {
  const [s, services, routes] = await Promise.all([getSettings(), getServices(), getDestinations()]);
  const city = cityOf(s);
  return (
    <>
      <PageHero title={`Taxi service in ${city}`} text="Choose the kind of trip you need. You will see a fare estimate before you send anything." trail={[["Services", PATHS.services]]} image="/cars/dzire.webp" />
      <section className="band">
        <div className="shell">
          <h2 className="h2">Every kind of taxi service in {city}</h2>
          <p className="lede mb-10">Prices are starting points. Your own estimate depends on the distance, the car and the time.</p>
          {services.length ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{services.map((x) => <ServiceCard key={x._id} service={x} />)}</div>
            : <EmptyState title="Services are being updated" text="Please check back soon, or contact us about your trip." />}
        </div>
      </section>
      <Guide guide={servicesGuide(s, routes)} tinted />
      <BookingCta settings={s} />
    </>
  );
}
