import Link from "next/link";
import { BarChart } from "@/components/admin/bar-chart";
import { PageHead, StatusBadge } from "@/components/admin/ui";
import { dashboard } from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/auth";
import { readSettings } from "@/lib/data";
import { formatDateTime, formatDay } from "@/lib/utils";

export default async function Dashboard() {
  const admin = await requireAdminPage();
  const [d, { contact }] = await Promise.all([dashboard(), readSettings()]);
  const missing = [!contact.phone && "phone", !contact.whatsapp && "WhatsApp"].filter(Boolean);
  const stats: [string, number, string][] = [
    ["Total bookings", d.totalBookings, "/admin/bookings"], ["New", d.statusCount.new, "/admin/bookings?status=new"], ["Pending", d.statusCount.pending, "/admin/bookings?status=pending"],
    ["Confirmed", d.statusCount.confirmed, "/admin/bookings?status=confirmed"], ["Completed", d.statusCount.completed, "/admin/bookings?status=completed"], ["Cancelled", d.statusCount.cancelled, "/admin/bookings?status=cancelled"],
    ["Enquiries", d.leads, "/admin/leads"], ["Vehicles", d.vehicles, "/admin/vehicles"],
  ];
  const empty = <p className="px-5 py-8 text-slate">Nothing here yet.</p>;
  return (
    <>
      <PageHead title={`Hello, ${admin.name}`} text={d.statusCount.new ? `${d.statusCount.new} booking request${d.statusCount.new > 1 ? "s are" : " is"} waiting for you.` : "No new booking requests are waiting."} />
      {missing.length > 0 && (
        <p className="mb-6 rounded-2xl bg-[#fff4d6] px-5 py-4">
          {missing.length > 1 ? "Your phone and WhatsApp numbers are not set, so customers cannot see the call and WhatsApp booking buttons." : `Your ${missing[0]} number is not set, so customers cannot see that booking button.`} {admin.role === "owner" ? <Link href="/admin/settings?tab=contact" className="font-semibold text-brand underline">Add {missing.length > 1 ? "them" : "it"} in Settings</Link> : "Ask the owner to do this in Settings."}
        </p>
      )}
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map(([label, n, href]) => (
          <div key={label} className="card relative flex flex-col-reverse p-4 transition-shadow hover:shadow-lift sm:p-5">
            <dt className="text-slate"><Link href={href} className="after:absolute after:inset-0">{label}</Link></dt><dd className="font-display text-3xl font-bold">{n}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <BarChart title="Booking requests" note="Received each day, last 30 days" data={d.trend} every={7} />
        <BarChart title="Revenue" note="Completed trips by month of travel, last 12 months" data={d.revenue} money />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="card"><div className="flex items-center justify-between border-b border-line px-5 py-4"><h2 className="text-lg font-bold">Recent bookings</h2><Link href="/admin/bookings" className="tap font-semibold text-brand hover:underline">View all</Link></div>
          {d.recentBookings.length ? <ul className="divide-y divide-line">{d.recentBookings.map((b) => (
            <li key={b._id} className="relative flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-mist">
              <div className="min-w-0"><Link href={`/admin/bookings/${b.bookingId}`} className="font-semibold after:absolute after:inset-0">{b.customer.name}</Link><p className="truncate text-sm text-slate">{b.pickup}{b.drop && ` to ${b.drop}`}, {formatDay(b.pickupDate)}</p></div><StatusBadge status={b.status} />
            </li>))}</ul> : empty}
        </section>
        <section className="card"><div className="flex items-center justify-between border-b border-line px-5 py-4"><h2 className="text-lg font-bold">Recent enquiries</h2><Link href="/admin/leads" className="tap font-semibold text-brand hover:underline">View all</Link></div>
          {d.recentLeads.length ? <ul className="divide-y divide-line">{d.recentLeads.map((l) => (
            <li key={l._id} className="flex items-center justify-between gap-4 px-5 py-3.5"><div className="min-w-0"><p className="font-semibold">{l.name} <span className="text-sm font-normal text-slate">{formatDateTime(l.createdAt)}</span></p><p className="truncate text-sm text-slate">{l.message}</p></div><StatusBadge status={l.status} /></li>))}</ul> : empty}
        </section>
      </div>
    </>
  );
}
