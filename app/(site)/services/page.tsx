import { ServiceCard } from "@/components/shared/cards";
import { BookingCta } from "@/components/shared/cta";
import { PageHero } from "@/components/shared/page-hero";
import { EmptyState } from "@/components/shared/states";
import { getServices, getSettings } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { unsplash } from "@/lib/settings-defaults";

export const generateMetadata = () => pageMetadata("Taxi and Travel Services", "Local taxis, outstation trips, airport transfers, full-day rentals, sightseeing and custom travel packages.", "/services");

export default async function Services() {
  const [s, services] = await Promise.all([getSettings(), getServices()]);
  return (
    <>
      <PageHero title="Our services" text="Choose the kind of trip you need. You will see a fare estimate before you send anything." image={unsplash("1571987502227-9231b837d92a", 2000)} />
      <section className="band">
        <div className="shell">
          {services.length ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{services.map((x) => <ServiceCard key={x._id} service={x} />)}</div>
            : <EmptyState title="Services are being updated" text="Please check back soon, or contact us about your trip." />}
        </div>
      </section>
      <BookingCta settings={s} />
    </>
  );
}
