import { Phone } from "lucide-react";
import { BrandIcon } from "@/components/shared/icons";
import { telLink, whatsappLink } from "@/lib/utils";

/** Shortcuts on every page: a bar along the bottom on phones, where it covers no content, and floating buttons on wider screens. */
export function ContactButtons({ phone, whatsapp, message }: { phone: string; whatsapp: string; message: string }) {
  if (!phone && !whatsapp) return null;
  const button = "flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full font-semibold text-white transition md:size-14 md:flex-none md:shadow-lift md:hover:scale-105";
  return (
    <>
      <div className="no-print h-17 bg-brand-deep md:hidden" />
      <div className="no-print fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-line bg-white px-4 py-2 md:inset-x-auto md:right-6 md:bottom-6 md:flex-col md:gap-3 md:border-0 md:bg-transparent md:p-0">
        {phone && <a href={telLink(phone)} aria-label="Call us to book" className={`${button} bg-brand xl:hidden`}><Phone className="size-5 md:size-6" aria-hidden /><span className="md:hidden">Call</span></a>}
        {whatsapp && <a href={whatsappLink(whatsapp, message)} target="_blank" rel="noopener noreferrer" aria-label="Book on WhatsApp" className={`${button} bg-[#17803a] md:bg-leaf md:hover:bg-brand`}><BrandIcon name="whatsapp" className="size-6 md:size-8" /><span className="md:hidden">WhatsApp</span></a>}
      </div>
    </>
  );
}
