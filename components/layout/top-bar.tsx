import { Mail, Phone } from "lucide-react";
import { BrandIcon } from "@/components/shared/icons";
import type { SiteSettings } from "@/lib/types";
import { telLink, whatsappLink } from "@/lib/utils";

/** Contact details above the menu. It scrolls away, so the menu alone stays on screen. */
export function TopBar({ contact, message }: { contact: SiteSettings["contact"]; message: string }) {
  const { phone, whatsapp, email } = contact;
  if (!phone && !whatsapp && !email) return null;
  const link = "flex min-h-11 items-center gap-1.5 whitespace-nowrap hover:underline lg:min-h-10 [&_svg]:text-glow [&_svg]:size-4 [&_svg]:shrink-0";
  return (
    <div className="no-print bg-linear-to-r from-brand-deep to-brand text-xs font-medium text-white min-[400px]:text-sm">
      <div className="shell flex items-center justify-between gap-x-3 sm:justify-start sm:gap-x-7">
        {phone && <a href={telLink(phone)} aria-label={`Call ${phone}`} className={link}><Phone aria-hidden />{phone}</a>}
        {/* Phones have WhatsApp in the bar along the bottom. */}
        {whatsapp && <a href={whatsappLink(whatsapp, message)} target="_blank" rel="noopener noreferrer" className={`${link} max-sm:hidden`}><BrandIcon name="whatsapp" />WhatsApp</a>}
        {email && <a href={`mailto:${email}`} aria-label={`Email ${email}`} className={`${link} min-w-0 sm:ml-auto`}><Mail aria-hidden /><span className="truncate">{email}</span></a>}
      </div>
    </div>
  );
}
