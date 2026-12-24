import Link from "next/link";
import { PATHS } from "@/lib/paths";
import type { SiteSettings } from "@/lib/types";
import { ContactActions } from "./contact-actions";

export function BookingCta({ settings }: { settings: SiteSettings }) {
  const { whatsapp, phone } = settings.contact;
  return (
    <section className="relative overflow-hidden bg-linear-to-r from-brand-deep to-brand text-white">
      {/* The road from the logo, running off the page. */}
      <svg viewBox="0 0 1200 300" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
        <path d="M620 330C700 180 1000 210 1010 130S760 60 1240-20" fill="none" stroke="#02281a" strokeWidth="90" />
        <path d="M620 330C700 180 1000 210 1010 130S760 60 1240-20" fill="none" stroke="#ffca3a" strokeOpacity=".9" strokeWidth="3" strokeDasharray="22 20" />
      </svg>
      <div className="shell relative py-16 sm:py-20">
        <h2 className="h2 max-w-xl">Tell us where you are going.</h2>
        <p className="mt-3 max-w-lg text-lg text-white/90">See the fare first, then send your request. We confirm every booking personally.</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href={PATHS.booking} className="btn btn-glow">Book your ride</Link>
          <ContactActions settings={settings} className="btn-ghost-light bg-brand-deep" />
          {!whatsapp && !phone && <Link href={PATHS.contact} className="btn btn-ghost-light bg-brand-deep">Contact us</Link>}
        </div>
      </div>
    </section>
  );
}
