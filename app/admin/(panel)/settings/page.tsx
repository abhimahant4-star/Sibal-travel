import { PasswordForm, ProfileForm } from "@/components/admin/account-forms";
import { SettingsForm } from "@/components/admin/settings-form";
import { Tabs } from "@/components/admin/tabs";
import { PageHead } from "@/components/admin/ui";
import type { Query } from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/auth";
import { readSettings } from "@/lib/data";
import { smtpConfigured } from "@/lib/notify";

const TABS = [["account", "Profile and password"], ["company", "Company"], ["booking", "Booking"], ["notifications", "Notifications"], ["website", "Website"]] as const;

export default async function Settings({ searchParams }: { searchParams: Promise<Query> }) {
  const admin = await requireAdminPage();
  const tabs = admin.role === "owner" ? TABS : TABS.slice(0, 1);
  const wanted = (await searchParams).tab;
  const tab = tabs.find(([k]) => k === wanted)?.[0] ?? "account";
  const s = await readSettings();
  return (
    <>
      <PageHead title="Settings" />
      <Tabs path="/admin/settings" tabs={tabs} current={tab} />
      <div className="max-w-4xl space-y-6">
        {tab === "account" && <><ProfileForm admin={admin} /><PasswordForm email={admin.email} /></>}
        {tab === "company" && <SettingsForm section="company" initial={s.company} />}
        {tab === "booking" && <SettingsForm section="booking" initial={s.booking} />}
        {tab === "website" && <SettingsForm section="website" initial={s.website} />}
        {tab === "notifications" && <SettingsForm section="notifications" initial={s.notifications} notice={
          <p className="mt-4 rounded-xl bg-mist px-4 py-3 leading-relaxed">New bookings and enquiries always show under the bell at the top of this panel. {smtpConfigured() ? "The email server is set up, so alerts can be sent." : <strong>Email alerts will not be sent yet: the server has no SMTP details. Add the SMTP values to the environment file and restart.</strong>}</p>} />}
      </div>
    </>
  );
}
