import Link from "next/link";
import { BookingForm, type BookingPrefill, type CategoryOption } from "@/components/booking/booking-form";
import { ContactActions } from "@/components/shared/contact-actions";
import { Guide } from "@/components/shared/guide";
import { JsonLd } from "@/components/shared/json-ld";
import { EmptyState } from "@/components/shared/states";
import { TRIP_TYPES, VEHICLE_CATEGORIES } from "@/lib/constants";
import { getDestinations, getSettings, getVehicles } from "@/lib/data";
import { PATHS } from "@/lib/paths";
import { breadcrumbData, pageMetadata } from "@/lib/seo";
import { bookingGuide, cityOf } from "@/lib/seo-copy";
import { todayIST } from "@/lib/utils";

export const generateMetadata = async () => {
  const c = cityOf(await getSettings());
  return pageMetadata(`Online Taxi Booking in ${c}`, `Online taxi booking in ${c}: enter your trip, see the fare estimate and send a request. No account and no payment needed.`, PATHS.booking, undefined, [`taxi booking in ${c}`, `online cab booking ${c}`, `book taxi ${c}`]);
};

export default async function BookingPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [s, vehicles, destinations, query] = await Promise.all([getSettings(), getVehicles(), getDestinations(), searchParams]);
  const available = vehicles.filter((v) => v.isAvailable);
  const options: CategoryOption[] = VEHICLE_CATEGORIES.flatMap((category) => {
    const own = available.filter((v) => v.category === category);
    return own.length ? [{ category, image: own.find((v) => v.image)?.image ?? "", seats: Math.max(...own.map((v) => v.passengers)), example: own[0].name }] : [];
  });

  const get = (k: string, pattern = /^.{1,200}$/) => {
    const v = query[k];
    return typeof v === "string" && pattern.test(v) ? v : undefined;
  };
  const day = /^\d{4}-\d{2}-\d{2}$/;
  const vehicle = available.find((v) => v._id === get("vehicle"));
  const hours = Number(get("hours", /^\d{1,2}$/));
  const candidates: BookingPrefill = {
    tripType: TRIP_TYPES.find((t) => t === get("trip")),
    pickup: get("pickup") ?? (s.booking.baseCity || undefined), drop: get("drop"), pickupDate: get("date", day), pickupTime: get("time", /^\d{2}:\d{2}$/), returnDate: get("return", day),
    rentalHours: hours >= 1 && hours <= 24 ? hours : undefined,
    vehicle: vehicle?._id,
    vehicleCategory: vehicle?.category ?? options.find((o) => o.category === get("category"))?.category,
  };
  const prefill = Object.fromEntries(Object.entries(candidates).filter(([, v]) => v !== undefined)) as BookingPrefill;

  return (
    <>
    <JsonLd data={breadcrumbData([["Home", "/"], ["Book", PATHS.booking]])} />
    <div className="bg-mist">
      <div className="shell py-10 sm:py-14">
        <h1 className="text-4xl font-bold sm:text-5xl">Taxi booking in {cityOf(s)}</h1>
        <p className="lede">Fill in your trip to see the fare, then send your request. We will contact you to confirm.</p>
        <div className="mb-5 flex md:mt-5 md:mb-9 flex-wrap gap-3"><ContactActions settings={s} message={prefill.drop && `Hello ${s.company.name}, I would like to book a taxi from ${prefill.pickup ?? "my location"} to ${prefill.drop}.`} className="btn-outline bg-white max-lg:hidden" /></div>
        {!s.booking.enabled || !options.length ? (
          <EmptyState title="Online booking is paused right now" text="Please contact us and we will arrange your trip."><Link href={PATHS.contact} className="btn btn-primary">Contact us</Link></EmptyState>
        ) : (
          <BookingForm options={options} places={destinations.map((d) => d.name)} today={todayIST()} prefill={prefill} vehicleName={vehicle?.name} fareNote={s.booking.fareNote} />
        )}
      </div>
    </div>
    <Guide guide={bookingGuide(s, destinations)} />
    </>
  );
}
