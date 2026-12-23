import Link from "next/link";
import { VehicleCard } from "@/components/shared/cards";
import { BookingCta } from "@/components/shared/cta";
import { PageHero } from "@/components/shared/page-hero";
import { EmptyState } from "@/components/shared/states";
import { VEHICLE_CATEGORIES } from "@/lib/constants";
import { getSettings, getVehicles } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { unsplash } from "@/lib/settings-defaults";
import { cn } from "@/lib/utils";

export const generateMetadata = () => pageMetadata("Our Fleet", "Compare our vehicles by seats, luggage space and starting price, then book the one that fits.", "/fleet");

export default async function Fleet({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const [s, all, { category }] = await Promise.all([getSettings(), getVehicles(), searchParams]);
  const categories = VEHICLE_CATEGORIES.filter((c) => all.some((v) => v.category === c));
  const selected = categories.find((c) => c === category);
  const vehicles = selected ? all.filter((v) => v.category === selected) : all;
  const pill = (on: boolean) => cn("rounded-full border px-4 py-2 font-semibold transition-colors", on ? "border-brand bg-brand text-white" : "border-line hover:border-brand hover:text-brand");
  return (
    <>
      <PageHero title="Our fleet" text="Small cars for two, big ones for the whole family." image={unsplash("1519641471654-76ce0107ad1b", 2000)} />
      <section className="band">
        <div className="shell">
          {categories.length > 1 && (
            <nav aria-label="Vehicle categories" className="mb-9 flex flex-wrap gap-2">
              <Link href="/fleet" scroll={false} className={pill(!selected)} aria-current={!selected ? "page" : undefined}>All</Link>
              {categories.map((c) => <Link key={c} scroll={false} href={`/fleet?category=${encodeURIComponent(c)}`} className={pill(selected === c)} aria-current={selected === c ? "page" : undefined}>{c}</Link>)}
            </nav>
          )}
          {vehicles.length ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{vehicles.map((v) => <VehicleCard key={v._id} vehicle={v} />)}</div>
            : <EmptyState title="Our fleet is being updated" text="Contact us and we will find a vehicle for your trip."><Link href="/contact" className="btn btn-primary">Contact us</Link></EmptyState>}
        </div>
      </section>
      <BookingCta settings={s} />
    </>
  );
}
