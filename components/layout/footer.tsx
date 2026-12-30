import { Clock, LockKeyhole, Mail, MapPin, Phone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { BrandIcon } from "@/components/shared/icons";
import { NAV } from "@/lib/nav";
import { PATHS, routePath } from "@/lib/paths";
import type { Destination, Service, SiteSettings } from "@/lib/types";
import { routeName, whatsappLink } from "@/lib/utils";

export function Footer({ settings, services, routes }: { settings: SiteSettings; services: Service[]; routes: Destination[] }) {
  const { contact, social, company, footer, branding, website } = settings;
  const socials = (["facebook", "instagram", "youtube", "x"] as const).filter((k) => social[k]);
  const heading = "font-display text-base font-semibold text-glow";
  const link = "tap text-white/85 transition-colors hover:text-glow hover:underline";
  return (
    <footer className="no-print bg-linear-to-b from-brand-deep to-[#02281a] text-white/85">
      <div className="shell grid grid-cols-2 gap-x-6 gap-y-8 py-12 lg:gap-10 lg:py-14 lg:grid-cols-[1.5fr_1fr_1.2fr_1.5fr]">
        <div className="max-sm:col-span-2">
          <span className="inline-block rounded-xl bg-white p-3">
            <Image src={branding.logo} alt={company.name} width={170} height={70} className="h-16 w-auto max-w-44 object-contain" />
          </span>
          <p className="mt-5 max-w-xs leading-relaxed">{footer.text}</p>
          {socials.length > 0 && (
            <ul className="mt-5 flex gap-2">
              {socials.map((k) => (
                <li key={k}>
                  <a href={social[k]} target="_blank" rel="noopener noreferrer" aria-label={`${company.name} on ${k === "x" ? "X" : k}`}
                    className="grid size-11 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-glow hover:text-brand-deep"><BrandIcon name={k} /></a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <nav aria-label="Footer">
          <h2 className={heading}>Explore</h2>
          <ul className="mt-2 lg:mt-4 lg:space-y-2.5">
            {NAV.map(([href, label]) => <li key={href}><Link href={href} className={link}>{label}</Link></li>)}
          </ul>
        </nav>
        <div>
          <h2 className={heading}>Services</h2>
          <ul className="mt-2 lg:mt-4 lg:space-y-2.5">
            {services.slice(0, 6).map((s) => <li key={s._id}><Link href={`${PATHS.services}#${s._id}`} className={link}>{s.title}</Link></li>)}
          </ul>
        </div>
        <div className="max-sm:col-span-2">
          <h2 className={heading}>Get in touch</h2>
          <ul className="mt-2 max-lg:[&>li]:min-h-11 max-lg:[&>li]:items-center lg:mt-4 lg:space-y-3 lg:[&_svg]:mt-1 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-glow [&>li]:flex [&>li]:gap-3">
            {contact.phone && <li><Phone aria-hidden /><a className={link} href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}>{contact.phone}</a></li>}
            {contact.whatsapp && <li><BrandIcon name="whatsapp" /><a className={link} target="_blank" rel="noopener noreferrer" href={whatsappLink(contact.whatsapp, website.whatsappMessage)}>WhatsApp us</a></li>}
            {contact.email && <li><Mail aria-hidden /><a className={`${link} break-all`} href={`mailto:${contact.email}`}>{contact.email}</a></li>}
            {contact.address && <li><MapPin aria-hidden /><span className="whitespace-pre-line">{contact.address}</span></li>}
            {contact.hours && <li><Clock aria-hidden /><span className="whitespace-pre-line">{contact.hours}</span></li>}
            <li><Link href={PATHS.contact} className="btn btn-ghost-light btn-sm mt-1">Send an enquiry</Link></li>
          </ul>
        </div>
      </div>
      {routes.length > 0 && (
        <nav aria-label="Taxi routes" className="shell border-t border-white/15 py-8">
          <h2 className={heading}>Taxi routes{settings.booking.baseCity && ` from ${settings.booking.baseCity}`}</h2>
          <ul className="mt-2 grid grid-cols-2 gap-x-6 sm:grid-cols-3 lg:mt-4 lg:grid-cols-5 lg:gap-y-2">
            {routes.slice(0, 20).map((d) => <li key={d._id}><Link href={routePath(d.slug)} className={link}>{routeName(settings.booking.baseCity, d.name)}</Link></li>)}
          </ul>
        </nav>
      )}
      <div className="border-t border-white/15">
        <div className="shell flex flex-wrap items-center justify-between gap-x-6 py-4 text-sm"><p>© {new Date().getFullYear()} {footer.copyright}</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href="/photo-credits" className={link}>Photo credits</Link>
            <a href="/admin" target="_blank" rel="nofollow noopener" className="btn btn-ghost-light btn-sm"><LockKeyhole className="size-4" aria-hidden />Admin<span className="sr-only"> panel, opens in a new tab</span></a>
          </div>
        </div>
      </div>
    </footer>
  );
}
