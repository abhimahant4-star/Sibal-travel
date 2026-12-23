import { ResourceManager } from "@/components/admin/resource-manager";
import { SettingsForm } from "@/components/admin/settings-form";
import { Tabs } from "@/components/admin/tabs";
import { PageHead } from "@/components/admin/ui";
import type { Query } from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/auth";
import { readSettings } from "@/lib/data";
import type { Faq, Service as ServiceType } from "@/lib/types";
import { serialize } from "@/lib/utils";
import { FAQ } from "@/models/FAQ";
import { Service } from "@/models/Service";

const TABS = [["home", "Logo and hero"], ["about", "About Us"], ["services", "Services"], ["faqs", "FAQs"], ["contact", "Contact and footer"]] as const;
const OWNER_TABS = ["home", "about", "contact"];

export default async function Content({ searchParams }: { searchParams: Promise<Query> }) {
  const admin = await requireAdminPage();
  const owner = admin.role === "owner";
  const tabs = TABS.filter(([k]) => owner || !OWNER_TABS.includes(k));
  const wanted = (await searchParams).tab;
  const tab = tabs.find(([k]) => k === wanted)?.[0] ?? tabs[0][0];
  const s = await readSettings();
  const sort = { order: 1, createdAt: 1 } as const;
  return (
    <>
      <PageHead title="Website content" text="Saved changes appear on the website straight away." />
      <Tabs path="/admin/content" tabs={tabs} current={tab} />
      <div className="space-y-6">
        {tab === "home" && <><SettingsForm section="branding" initial={s.branding} /><SettingsForm section="hero" initial={s.hero} /></>}
        {tab === "about" && <SettingsForm section="about" initial={s.about} />}
        {tab === "services" && <ResourceManager name="services" rows={serialize<ServiceType[]>(await Service.find().sort(sort).lean())} canDelete={owner} />}
        {tab === "faqs" && <ResourceManager name="faqs" rows={serialize<Faq[]>(await FAQ.find().sort(sort).lean())} canDelete={owner} />}
        {tab === "contact" && <><SettingsForm section="contact" initial={s.contact} /><SettingsForm section="social" initial={s.social} /><SettingsForm section="footer" initial={s.footer} /></>}
      </div>
    </>
  );
}
