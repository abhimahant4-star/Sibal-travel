import { Phone } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { cn, telLink, whatsappLink } from "@/lib/utils";
import { BrandIcon } from "./icons";

/** WhatsApp and call buttons. Each one appears only when its number is saved in Settings → Contact. */
export function ContactActions({ settings: s, message, className }: { settings: SiteSettings; message?: string; className?: string }) {
  const { whatsapp, phone } = s.contact;
  return (
    <>
      {whatsapp && <a href={whatsappLink(whatsapp, message ?? s.website.whatsappMessage)} target="_blank" rel="noopener noreferrer" className={cn("btn", className)}><BrandIcon name="whatsapp" />Book on WhatsApp</a>}
      {phone && <a href={telLink(phone)} className={cn("btn", className)}><Phone className="size-5" aria-hidden />Call to book</a>}
    </>
  );
}
