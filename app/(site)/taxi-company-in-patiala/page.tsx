import { Check } from "lucide-react";
import { BookingCta } from "@/components/shared/cta";
import { Guide } from "@/components/shared/guide";
import { PageHero } from "@/components/shared/page-hero";
import { Photo } from "@/components/shared/photo";
import { getDestinations, getSettings, getVehicles } from "@/lib/data";
import { PATHS } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { aboutGuide, cityOf } from "@/lib/seo-copy";
import { unsplash } from "@/lib/settings-defaults";

export const generateMetadata = async () => {
  const c = cityOf(await getSettings());
  return pageMetadata(`About Us, a Taxi Company in ${c}`, `Meet the taxi company in ${c} for local rides, airport transfers and outstation trips. How we work, what we offer and why travellers trust us.`, PATHS.about, undefined, [`taxi company in ${c}`, `travel company in ${c}`, `taxi operator ${c}`]);
};

export default async function About() {
  const [s, routes, vehicles] = await Promise.all([getSettings(), getDestinations(), getVehicles()]);
  const { about } = s, city = cityOf(s);
  const farthest = Math.max(0, ...routes.map((d) => d.distanceKm ?? 0));
  const facts = [[routes.length, "routes with fares and guides"], [new Set(vehicles.map((v) => v.category)).size, "types of vehicle"], [farthest, `km on our longest listed route`]].filter(([n]) => n);
  return (
    <>
      <PageHero title={`About ${s.company.name}`} text={`A taxi company in ${city} for local rides, airport transfers and outstation trips.`} trail={[["About", PATHS.about]]} image={unsplash("1464822759023-fed622ff2c3b", 2000)} />
      <section className="band">
        <div className="shell grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div><h2 className="h2">Who we are</h2><p className="mt-5 text-lg leading-relaxed whitespace-pre-line text-slate">{about.intro}</p>
            <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-line pt-6">
              {facts.map(([n, label]) => <div key={label} className="flex flex-col-reverse justify-end"><dt className="mt-1 text-sm leading-snug text-slate sm:text-base">{label}</dt><dd className="font-display text-3xl font-extrabold text-brand sm:text-4xl">{n}</dd></div>)}
            </dl>
          </div>
          <div className="relative aspect-4/3 overflow-hidden rounded-3xl"><Photo src={about.image} alt="A white Toyota Innova Crysta ready for a trip" sizes="(min-width:1024px) 50vw, 100vw" /></div>
        </div>
      </section>
      <section className="bg-linear-to-r from-brand-deep to-brand text-white">
        <div className="shell grid gap-10 py-16 md:grid-cols-2 md:gap-16 sm:py-20">
          {[["Our mission", about.mission], ["Our vision", about.vision]].map(([title, text]) => (
            <div key={title}><h2 className="text-2xl font-bold">{title}</h2><p className="mt-3 text-xl leading-relaxed whitespace-pre-line text-white/95">{text}</p></div>
          ))}
        </div>
      </section>
      <section className="band">
        <div className="shell grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative aspect-4/3 overflow-hidden rounded-3xl lg:order-1"><Photo src={unsplash("1605649487212-47bdab064df7", 1200)} alt="Snowy ridge above a forested valley" sizes="(min-width:1024px) 50vw, 100vw" /></div>
          <div><h2 className="h2">Our travel experience</h2><p className="mt-5 text-lg leading-relaxed whitespace-pre-line text-slate">{about.experience}</p></div>
        </div>
      </section>
      {about.trustPoints.length > 0 && (
        <section className="band bg-mist">
          <div className="shell">
            <h2 className="h2">Why travellers choose our taxi company in {city}</h2>
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {about.trustPoints.map((p) => <li key={p.title} className="card card-lift p-6"><span className="grid size-12 place-items-center rounded-2xl bg-linear-to-br from-leaf to-brand text-white"><Check className="size-6" strokeWidth={3} aria-hidden /></span><h3 className="mt-3 text-lg font-bold">{p.title}</h3><p className="mt-1.5 leading-relaxed text-slate">{p.text}</p></li>)}
            </ul>
          </div>
        </section>
      )}
      <Guide guide={aboutGuide(s, routes)} />
      <BookingCta settings={s} />
    </>
  );
}
