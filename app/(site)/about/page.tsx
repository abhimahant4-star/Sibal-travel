import { Check } from "lucide-react";
import { BookingCta } from "@/components/shared/cta";
import { PageHero } from "@/components/shared/page-hero";
import { Photo } from "@/components/shared/photo";
import { getSettings } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { unsplash } from "@/lib/settings-defaults";

export const generateMetadata = () => pageMetadata("About Us", "Who we are, how we work and why travellers trust us with their journeys.", "/about");

export default async function About() {
  const s = await getSettings();
  const { about } = s;
  return (
    <>
      <PageHero title={`About ${s.company.name}`} text={s.company.tagline} image={unsplash("1464822759023-fed622ff2c3b", 2000)} />
      <section className="band">
        <div className="shell grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div><h2 className="h2">Who we are</h2><p className="mt-5 text-lg leading-relaxed whitespace-pre-line text-slate">{about.intro}</p></div>
          <div className="relative aspect-4/3 overflow-hidden rounded-3xl"><Photo src={about.image} alt="A driver at the wheel in the evening" sizes="(min-width:1024px) 50vw, 100vw" /></div>
        </div>
      </section>
      <section className="bg-brand text-white">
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
            <h2 className="h2">Why customers trust us</h2>
            <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {about.trustPoints.map((p) => <li key={p.title}><Check className="size-7 text-leaf" strokeWidth={3} aria-hidden /><h3 className="mt-3 text-lg font-bold">{p.title}</h3><p className="mt-1.5 leading-relaxed text-slate">{p.text}</p></li>)}
            </ul>
          </div>
        </section>
      )}
      <BookingCta settings={s} />
    </>
  );
}
