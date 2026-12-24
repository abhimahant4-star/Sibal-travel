import { ArrowRight, Check } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { FaqList } from "@/components/home/faq-list";
import { MilestoneRoad } from "@/components/home/milestone-road";
import { QuickBook } from "@/components/home/quick-book";
import { DestinationCard, TestimonialCard, VehicleCard } from "@/components/shared/cards";
import { ContactActions } from "@/components/shared/contact-actions";
import { BookingCta } from "@/components/shared/cta";
import { FareTable } from "@/components/shared/fare-table";
import { Guide } from "@/components/shared/guide";
import { serviceIcons } from "@/components/shared/icons";
import { JsonLd } from "@/components/shared/json-ld";
import { Photo } from "@/components/shared/photo";
import { Reveal } from "@/components/shared/reveal";
import { VEHICLE_CATEGORIES } from "@/lib/constants";
import { getDestinations, getFaqs, getPricingRules, getServices, getSettings, getTestimonials, getVehicles } from "@/lib/data";
import { PATHS } from "@/lib/paths";
import { faqData, pageMetadata, SITE_URL } from "@/lib/seo";
import { cityOf, homeGuide } from "@/lib/seo-copy";
import { cn, formatINR, todayIST } from "@/lib/utils";

export const generateMetadata = async (): Promise<Metadata> => {
  const c = cityOf(await getSettings());
  return pageMetadata(null, null, "/", undefined, [`${c} taxi`, `${c} taxi service`, `taxi in ${c}`, `outstation taxi from ${c}`, `cab service ${c}`]);
};

const STEPS = [
  ["Enter your trip", "Pickup, drop, date and the kind of vehicle you want."],
  ["See the fare", "Every part of the estimate is listed before you commit."],
  ["Send your request", "No account needed. You get a booking ID straight away."],
  ["We confirm and drive", "Our team checks the details and contacts you to confirm."],
];

const More = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link href={href} className="group tap inline-flex shrink-0 items-center gap-2 font-semibold text-brand hover:underline">
    {children}<ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
  </Link>
);
const Head = ({ title, text, more }: { title: string; text?: string; more?: React.ReactNode }) => (
  <div className="mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
    <div><h2 className="h2">{title}</h2>{text && <p className="lede">{text}</p>}</div>{more}
  </div>
);

export default async function Home() {
  const [s, services, vehicles, destinations, testimonials, faqs, rules] = await Promise.all([
    getSettings(), getServices(), getVehicles(), getDestinations(), getTestimonials(), getFaqs(), getPricingRules(),
  ]);
  const bookable = vehicles.filter((v) => v.isAvailable);
  const popular = (destinations.some((d) => d.isPopular) ? destinations.filter((d) => d.isPopular) : destinations).slice(0, 5);
  const fleet = (vehicles.some((v) => v.isFeatured) ? vehicles.filter((v) => v.isFeatured) : vehicles).slice(0, 3);
  const city = cityOf(s);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "TaxiService", "@id": `${SITE_URL}/#business`, name: s.company.name, description: s.website.seoDescription,
    url: SITE_URL, logo: new URL(s.branding.logo, SITE_URL).href, areaServed: [city, ...destinations.map((d) => d.name)],
    ...(s.contact.phone && { telephone: s.contact.phone }), ...(s.contact.email && { email: s.contact.email }), ...(s.contact.address && { address: s.contact.address }),
    ...(Object.values(s.social).some(Boolean) && { sameAs: Object.values(s.social).filter(Boolean) }),
  };

  // The part after the first comma gets the bright colour.
  const [, lead = s.hero.heading, rest = ""] = s.hero.heading.match(/^([^,]*,)(.*)$/) ?? [];
  return (
    <>
      <JsonLd data={jsonLd} />

      <section className="relative isolate overflow-hidden bg-brand-deep text-white">
        <div className="absolute inset-0 -z-20 overflow-hidden"><Photo src={s.hero.image} alt="" sizes="100vw" priority className="bg-brand" /></div>
        <div className="absolute inset-0 -z-10 bg-linear-to-b from-brand-deep/85 via-brand-deep/60 to-brand-deep/90 lg:bg-linear-to-r lg:from-brand-deep/95 lg:via-brand-deep/65 lg:to-brand-deep/25" />
        <div className="shell grid gap-9 pt-9 pb-10 sm:pt-14 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-10 lg:pt-16 lg:pb-12 xl:gap-16">
          <Reveal>
            <h1>
              <span className="block text-lg font-semibold tracking-normal text-sun sm:text-2xl">{city} taxi service</span>
              <span className="mt-3 block text-[clamp(1.75rem,9vw,2.6rem)] leading-[1.06] font-extrabold sm:text-5xl xl:text-[3.4rem]">{lead} {rest && <span className="inline-block text-glow">{rest.trim()}</span>}</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/95 sm:text-xl">{s.hero.subtitle}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href={PATHS.destinations} className="btn btn-glow">See routes and fares</Link>
              {/* Phones and tablets have these in the bar at the bottom of the screen. */}
              <ContactActions settings={s} className="btn-ghost-light max-lg:hidden" />
            </div>
          </Reveal>
          <QuickBook today={todayIST()} categories={VEHICLE_CATEGORIES.filter((c) => bookable.some((v) => v.category === c))} places={destinations.map((d) => d.name)} from={s.booking.baseCity} />
        </div>
        <MilestoneRoad routes={destinations} from={city} />
      </section>

      {popular.length > 0 && (
        <section className="band">
          <div className="shell">
            <Head title={`Popular ${city} taxi routes`} text="See the fare, the drive time and the best places to visit." more={<More href={PATHS.destinations}>All {destinations.length} routes</More>} />
            <Reveal className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2">
              {popular.map((d, i) => (
                <div key={d._id} className={cn(i === 0 && "sm:col-span-2 lg:row-span-2")}><DestinationCard destination={d} from={s.booking.baseCity} large={i === 0} /></div>
              ))}
            </Reveal>
          </div>
        </section>
      )}

      <section className="band bg-mist">
        <div className="shell">
          <Head title={`${city} taxi fares`} text="Live one-way estimates. Pick a route to see every type of car." more={<More href={PATHS.destinations}>Compare all fares</More>} />
          <FareTable routes={destinations.slice(0, 8)} vehicles={vehicles} rules={rules} settings={s} caption={`One-way ${city} taxi fares by route and vehicle`} />
        </div>
      </section>

      {services.length > 0 && (
        <section className="band">
          <div className="shell grid gap-10 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <h2 className="h2">A ride for every kind of trip</h2>
              <p className="lede">From an hour in town to a week on the road.</p>
              <div className="relative mt-7 aspect-16/10 overflow-hidden rounded-3xl rounded-tr-[7rem]"><Photo src={services.find((x) => x.icon === "route")?.image ?? services[0].image} alt="A car on a mountain road in the Himalayas" sizes="(min-width:1024px) 40vw, 100vw" /></div>
              <div className="mt-5"><More href={PATHS.services}>All services</More></div>
            </div>
            <ul className="grid gap-3">
              {services.slice(0, 8).map((x) => {
                const Icon = serviceIcons[x.icon] ?? serviceIcons.car;
                return (
                  <li key={x._id} className="card card-lift group relative flex items-center gap-4 p-4 sm:gap-5">
                    <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-leaf to-brand text-white shadow-card"><Icon className="size-5.5" aria-hidden /></span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-bold"><Link href={x.isEnquiry ? `${PATHS.contact}?topic=package` : `${PATHS.booking}?trip=${x.tripType}`} className="after:absolute after:inset-0 group-hover:text-brand">{x.title}</Link></h3>
                      <p className="mt-0.5 leading-relaxed text-slate">{x.description}</p>
                    </div>
                    <span className="shrink-0 text-right text-sm text-slate max-sm:hidden">{x.startingPrice ? <>From <span className="block font-display text-lg font-bold text-brand">{formatINR(x.startingPrice)}</span></> : "On request"}</span>
                    <ArrowRight className="size-5 shrink-0 text-leaf transition-transform group-hover:translate-x-1" aria-hidden />
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {fleet.length > 0 && (
        <section className="band bg-mist">
          <div className="shell">
            <Head title={`Choose your ${city} taxi`} text="Match the car to your group, your bags and the road." more={<More href={PATHS.fleet}>Full fleet</More>} />
            <Reveal className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{fleet.map((v) => <VehicleCard key={v._id} vehicle={v} />)}</Reveal>
          </div>
        </section>
      )}

      <section className="bg-linear-to-br from-brand-deep to-[#045229] text-white">
        <div className="grid lg:grid-cols-2">
          <div className="relative min-h-80 lg:min-h-full"><Photo src={s.about.image} alt="A white Toyota Innova Crysta ready for a trip" sizes="(min-width:1024px) 50vw, 100vw" /></div>
          <div className="px-4 py-16 sm:px-10 sm:py-24 lg:px-16">
            <h2 className="h2">Why choose {s.company.name}</h2>
            <ul className="mt-9 grid gap-4 sm:grid-cols-2">
              {s.about.trustPoints.map((p) => (
                <li key={p.title} className="rounded-2xl border border-white/20 bg-white/8 p-5">
                  <h3 className="flex items-center gap-2.5 text-lg font-semibold"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-glow text-brand-deep"><Check className="size-4.5" strokeWidth={3.5} aria-hidden /></span>{p.title}</h3>
                  <p className="mt-1.5 leading-relaxed text-white/90">{p.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="shell">
          <h2 className="h2">How {city} taxi booking works</h2>
          <ol className="relative mt-12 grid gap-9 lg:grid-cols-4 lg:gap-6">
            <span aria-hidden className="absolute top-3 bottom-3 left-[1.55rem] border-l-3 border-dashed border-leaf lg:top-[1.55rem] lg:right-[12%] lg:bottom-auto lg:left-6 lg:border-t-3 lg:border-l-0" />
            {STEPS.map(([title, text], i) => (
              <li key={title} className="relative flex gap-5 lg:block">
                <span className="grid size-13 shrink-0 place-items-center rounded-full bg-linear-to-br from-leaf to-brand font-display text-xl font-bold text-white shadow-lift ring-8 ring-white">{i + 1}</span>
                <div className="lg:mt-5"><h3 className="text-xl font-bold">{title}</h3><p className="mt-1.5 leading-relaxed text-slate">{text}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {s.website.showTestimonials && (
        <section className="band bg-mist">
          <div className="shell">
            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
              <div><h2 className="h2">{testimonials.length ? "What our customers say" : "Travelled with us?"}</h2>{!testimonials.length && <p className="lede">Tell others about your trip.</p>}</div>
              <div className="flex flex-wrap items-center gap-6">{testimonials.length > 0 && <More href={PATHS.reviews}>All reviews</More>}<Link href={`${PATHS.reviews}#write`} className="btn btn-primary">Write a review</Link></div>
            </div>
            {testimonials.length > 0 && <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{testimonials.slice(0, 6).map((t) => <TestimonialCard key={t._id} t={t} />)}</div>}
          </div>
        </section>
      )}

      <Guide guide={homeGuide(s, destinations)} />

      {s.website.showFaqs && faqs.length > 0 && (
        <section className="band bg-mist" id="faqs">
          <JsonLd data={faqData(faqs)} />
          <div className="shell grid gap-10 lg:grid-cols-[1fr_1.7fr]">
            <div><h2 className="h2">Questions, answered</h2><p className="lede">Something else on your mind? <Link href={PATHS.contact} className="font-semibold text-brand underline">Ask us</Link>.</p></div>
            <FaqList faqs={faqs} />
          </div>
        </section>
      )}
      <BookingCta settings={s} />
    </>
  );
}
