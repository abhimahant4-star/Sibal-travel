import { ArrowRight, Check } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { FaqList } from "@/components/home/faq-list";
import { QuickBook } from "@/components/home/quick-book";
import { DestinationCard, ServiceCard, TestimonialCard, VehicleCard } from "@/components/shared/cards";
import { ContactActions } from "@/components/shared/contact-actions";
import { BookingCta } from "@/components/shared/cta";
import { Photo } from "@/components/shared/photo";
import { Reveal } from "@/components/shared/reveal";
import { VEHICLE_CATEGORIES } from "@/lib/constants";
import { getDestinations, getFaqs, getServices, getSettings, getTestimonials, getVehicles } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { cn, todayIST } from "@/lib/utils";

export const generateMetadata = (): Promise<Metadata> => pageMetadata(null, null, "/");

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
  const [s, services, vehicles, destinations, testimonials, faqs] = await Promise.all([
    getSettings(), getServices(), getVehicles(), getDestinations(), getTestimonials(), getFaqs(),
  ]);
  const bookable = vehicles.filter((v) => v.isAvailable);
  const popular = (destinations.some((d) => d.isPopular) ? destinations.filter((d) => d.isPopular) : destinations).slice(0, 5);
  const fleet = (vehicles.some((v) => v.isFeatured) ? vehicles.filter((v) => v.isFeatured) : vehicles).slice(0, 3);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "TaxiService", name: s.company.name, description: s.website.seoDescription,
    url: process.env.NEXT_PUBLIC_SITE_URL, ...(s.contact.phone && { telephone: s.contact.phone }), ...(s.contact.address && { address: s.contact.address }),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <section className="relative isolate bg-brand-deep text-white">
        <div className="absolute inset-0 -z-20 overflow-hidden"><Photo src={s.hero.image} alt="" sizes="100vw" priority /></div>
        <div className="absolute inset-0 -z-10 bg-linear-to-b from-brand-deep/75 via-brand-deep/35 to-brand-deep/80" />
        <div className="shell pt-12 pb-10 sm:pt-20 lg:pt-36">
          <Reveal>
            <h1 className="max-w-4xl text-[clamp(1.75rem,10.4vw,2.6rem)] leading-[1.05] font-extrabold sm:text-6xl lg:text-7xl">{s.hero.heading}</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/95 sm:text-xl">{s.hero.subtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/booking" className="btn btn-light">Book Your Ride</Link>
              <Link href="/destinations" className="btn btn-ghost-light">See all routes</Link>
              {/* Phones have these in the bar at the bottom of the screen. */}
              <ContactActions settings={s} className="btn-ghost-light max-md:hidden" />
            </div>
          </Reveal>
          <div className="mt-9 sm:mt-14 lg:mt-20">
            <QuickBook today={todayIST()} categories={VEHICLE_CATEGORIES.filter((c) => bookable.some((v) => v.category === c))} places={destinations.map((d) => d.name)} from={s.booking.baseCity} />
          </div>
        </div>
      </section>

      {popular.length > 0 && (
        <section className="band">
          <div className="shell">
            <Head title={s.booking.baseCity ? `Popular routes from ${s.booking.baseCity}` : "Popular routes"} text="See the fare, the drive time and the best places to visit." more={<More href="/destinations">All {destinations.length} routes</More>} />
            <Reveal className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2">
              {popular.map((d, i) => (
                <div key={d._id} className={cn(i === 0 && "sm:col-span-2 lg:row-span-2")}><DestinationCard destination={d} from={s.booking.baseCity} large={i === 0} /></div>
              ))}
            </Reveal>
          </div>
        </section>
      )}

      {services.length > 0 && (
        <section className="band bg-mist">
          <div className="shell">
            <Head title="A ride for every kind of trip" text="From an hour in town to a week on the road." more={<More href="/services">All services</More>} />
            <Reveal className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{services.slice(0, 4).map((x) => <ServiceCard key={x._id} service={x} />)}</Reveal>
          </div>
        </section>
      )}

      {fleet.length > 0 && (
        <section className="band">
          <div className="shell">
            <Head title="Choose your vehicle" text="Match the car to your group, your bags and the road." more={<More href="/fleet">Full fleet</More>} />
            <Reveal className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{fleet.map((v) => <VehicleCard key={v._id} vehicle={v} />)}</Reveal>
          </div>
        </section>
      )}

      <section className="bg-brand-deep text-white">
        <div className="grid lg:grid-cols-2">
          <div className="relative min-h-80 lg:min-h-full"><Photo src={s.about.image} alt="A driver at the wheel in the evening" sizes="(min-width:1024px) 50vw, 100vw" /></div>
          <div className="px-4 py-16 sm:px-10 sm:py-24 lg:px-16">
            <h2 className="h2">Why choose {s.company.name}</h2>
            <ul className="mt-9 grid gap-x-8 gap-y-7 sm:grid-cols-2">
              {s.about.trustPoints.map((p) => (
                <li key={p.title}>
                  <h3 className="flex items-center gap-2.5 text-lg font-semibold"><Check className="size-5 shrink-0 text-[#6fd68b]" strokeWidth={3} aria-hidden />{p.title}</h3>
                  <p className="mt-1.5 leading-relaxed text-white/85">{p.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="shell">
          <h2 className="h2">How it works</h2>
          <ol className="relative mt-12 grid gap-9 lg:grid-cols-4 lg:gap-6">
            <span aria-hidden className="absolute top-3 bottom-3 left-[1.3rem] border-l-3 border-dashed border-leaf/50 lg:top-[1.3rem] lg:right-[12%] lg:bottom-auto lg:left-6 lg:border-t-3 lg:border-l-0" />
            {STEPS.map(([title, text], i) => (
              <li key={title} className="relative flex gap-5 lg:block">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand font-display text-lg font-bold text-white ring-8 ring-white">{i + 1}</span>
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
              <div className="flex flex-wrap items-center gap-6">{testimonials.length > 0 && <More href="/reviews">All reviews</More>}<Link href="/reviews#write" className="btn btn-primary">Write a review</Link></div>
            </div>
            {testimonials.length > 0 && <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{testimonials.slice(0, 6).map((t) => <TestimonialCard key={t._id} t={t} />)}</div>}
          </div>
        </section>
      )}

      {s.website.showFaqs && faqs.length > 0 && (
        <section className="band" id="faqs">
          <div className="shell grid gap-10 lg:grid-cols-[1fr_1.7fr]">
            <div><h2 className="h2">Questions, answered</h2><p className="lede">Something else on your mind? <Link href="/contact" className="font-semibold text-brand underline">Ask us</Link>.</p></div>
            <FaqList faqs={faqs} />
          </div>
        </section>
      )}
      <BookingCta settings={s} />
    </>
  );
}
