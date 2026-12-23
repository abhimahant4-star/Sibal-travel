import { BackToTop } from "@/components/layout/back-to-top";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { ContactButtons } from "@/components/layout/contact-buttons";
import { TopBar } from "@/components/layout/top-bar";
import { getDestinations, getServices, getSettings } from "@/lib/data";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, services, routes] = await Promise.all([getSettings(), getServices(), getDestinations()]);
  return (
    <>
      <a href="#main" className="sr-only z-50 rounded-full bg-brand px-5 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
      <TopBar contact={settings.contact} message={settings.website.whatsappMessage} />
      <Header logo={settings.branding.logo} name={settings.company.name} phone={settings.contact.phone} />
      <main id="main" className="min-h-[60vh]">{children}</main>
      <Footer settings={settings} services={services} routes={routes} />
      <BackToTop />
      <ContactButtons phone={settings.contact.phone} whatsapp={settings.contact.whatsapp} message={settings.website.whatsappMessage} />
    </>
  );
}
