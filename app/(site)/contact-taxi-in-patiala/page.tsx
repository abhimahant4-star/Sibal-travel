import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/shared/contact-form";
import { BrandIcon } from "@/components/shared/icons";
import { Guide } from "@/components/shared/guide";
import { PageHero } from "@/components/shared/page-hero";
import { getDestinations, getSettings } from "@/lib/data";
import { PATHS } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { cityOf, contactGuide } from "@/lib/seo-copy";
import { unsplash } from "@/lib/settings-defaults";
import { whatsappLink } from "@/lib/utils";

export const generateMetadata = async () => {
  const c = cityOf(await getSettings());
  return pageMetadata(`Contact Us for a Taxi in ${c}`, `Need a taxi in ${c}? Call, message or send an enquiry about a local ride, airport transfer, wedding or outstation trip.`, PATHS.contact, undefined, [`taxi in ${c}`, `taxi number ${c}`, `cab in ${c}`]);
};

export default async function Contact({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const [s, { topic }, routes] = await Promise.all([getSettings(), searchParams, getDestinations()]);
  const city = cityOf(s);
  const { contact: c } = s;
  const isPackage = topic === "package";
  const rows = [
    c.phone && { icon: <Phone aria-hidden />, label: "Phone", node: <a className="tap hover:underline" href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}>{c.phone}</a> },
    c.whatsapp && { icon: <BrandIcon name="whatsapp" />, label: "WhatsApp", node: <a className="tap hover:underline" target="_blank" rel="noopener noreferrer" href={whatsappLink(c.whatsapp, s.website.whatsappMessage)}>{c.whatsapp}</a> },
    c.email && { icon: <Mail aria-hidden />, label: "Email", node: <a className="tap wrap-anywhere hover:underline" href={`mailto:${c.email}`}>{c.email}</a> },
    c.address && { icon: <MapPin aria-hidden />, label: "Address", node: c.address },
    c.hours && { icon: <Clock aria-hidden />, label: "Business hours", node: c.hours },
  ].filter((r) => !!r);
  const map = c.mapQuery || c.address;
  return (
    <>
      <PageHero title={isPackage ? "Plan a custom trip" : `Contact us for a taxi in ${city}`} trail={[["Contact", PATHS.contact]]} text={isPackage ? "Tell us the places, dates and people. We will put a plan and a price together." : "Questions, special requests or a trip that does not fit the form: we are happy to help."} image={unsplash("1488646953014-85cb44e25828", 2000)} />
      <section className="band">
        <div className="shell grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
          <div><h2 className="h2 mb-7">Send an enquiry</h2><ContactForm source={isPackage ? "package_enquiry" : "contact_form"} /></div>
          {rows.length > 0 && (
            <div><h2 className="h2 mb-7">Reach us directly</h2>
              <dl className="space-y-6">{rows.map((r) => <div key={r.label} className="flex gap-4"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-mint text-brand [&_svg]:size-5">{r.icon}</span><div><dt className="text-sm text-slate">{r.label}</dt><dd className="text-lg font-semibold whitespace-pre-line">{r.node}</dd></div></div>)}</dl>
            </div>
          )}
        </div>
        {map && <div className="shell mt-14"><iframe title={`Map showing ${s.company.name}`} src={`https://www.google.com/maps?q=${encodeURIComponent(map)}&output=embed`} className="h-96 w-full rounded-3xl border border-line" loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></div>}
      </section>
      <Guide guide={contactGuide(s, routes)} tinted />
    </>
  );
}
