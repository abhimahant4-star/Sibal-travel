import Link from "next/link";
import { VehicleCard } from "@/components/shared/cards";
import { BookingCta } from "@/components/shared/cta";
import { Guide } from "@/components/shared/guide";
import { PageHero } from "@/components/shared/page-hero";
import { EmptyState } from "@/components/shared/states";
import { VEHICLE_CATEGORIES } from "@/lib/constants";
import { getSettings, getVehicles } from "@/lib/data";
import { PATHS } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { cityOf, fleetGuide } from "@/lib/seo-copy";
import { cn } from "@/lib/utils";

export const generateMetadata = async () => {
  const c = cityOf(await getSettings());
  return pageMetadata(`Car Rental in ${c} with Driver`, `Compare cars for car rental in ${c} with a driver: hatchback, sedan, SUV, MUV and tempo traveller, with seats, luggage space and starting prices.`, PATHS.fleet, undefined, [`car rental in ${c}`, `car hire ${c}`, `SUV on rent ${c}`, `tempo traveller ${c}`]);
};

export default async function Fleet({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const [s, all, { category }] = await Promise.all([getSettings(), getVehicles(), searchParams]);
  const city = cityOf(s);
  const categories = VEHICLE_CATEGORIES.filter((c) => all.some((v) => v.category === c));
  const selected = categories.find((c) => c === category);
  const vehicles = selected ? all.filter((v) => v.category === selected) : all;
  const pill = (on: boolean) => cn("rounded-full border px-4 py-2 font-semibold transition-colors", on ? "border-brand bg-brand text-white" : "border-line hover:border-brand hover:text-brand");
  return (
    <>
      <PageHero title={`Car rental in ${city} with a driver`} text="Small cars for two, big ones for the whole family." trail={[["Fleet", PATHS.fleet]]} image="/cars/xuv500-rear.webp" />
      <section className="band">
        <div className="shell">
          <h2 className="h2 mb-7">{selected ? `${selected} car rental in ${city}` : `Vehicles for car rental in ${city}`}</h2>
          {categories.length > 1 && (
            <nav aria-label="Vehicle categories" className="mb-9 flex flex-wrap gap-2">
              <Link href={PATHS.fleet} scroll={false} className={pill(!selected)} aria-current={!selected ? "page" : undefined}>All</Link>
              {categories.map((c) => <Link key={c} scroll={false} href={`${PATHS.fleet}?category=${encodeURIComponent(c)}`} className={pill(selected === c)} aria-current={selected === c ? "page" : undefined}>{c}</Link>)}
            </nav>
          )}
          {vehicles.length ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{vehicles.map((v) => <VehicleCard key={v._id} vehicle={v} />)}</div>
            : <EmptyState title="Our fleet is being updated" text="Contact us and we will find a vehicle for your trip."><Link href={PATHS.contact} className="btn btn-primary">Contact us</Link></EmptyState>}
        </div>
      </section>
      <Guide guide={fleetGuide(s)} tinted />
      <BookingCta settings={s} />
    </>
  );
}
