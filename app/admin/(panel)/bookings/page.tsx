import Link from "next/link";
import { PageHead, StatusBadge, tableClass } from "@/components/admin/ui";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState } from "@/components/shared/states";
import { listBookings, type Query } from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/auth";
import { BOOKING_STATUS_LABELS, BOOKING_STATUSES, TRIP_LABELS } from "@/lib/constants";
import { formatDay, formatINR, formatTime } from "@/lib/utils";

export default async function Bookings({ searchParams }: { searchParams: Promise<Query> }) {
  await requireAdminPage();
  const { rows, total, page, pages, params } = await listBookings(await searchParams);
  const filtered = Object.values(params).some(Boolean);
  return (
    <>
      <PageHead title="Bookings" text={`${total} ${filtered ? "matching " : ""}booking${total === 1 ? "" : "s"}`} />
      <form key={JSON.stringify(params)} action="/admin/bookings" className="@container card mb-5 p-4">
        {/* Sized by the space left beside the sidebar, not by the screen. */}
        <div className="grid grid-cols-2 @3xl:grid-cols-4 @5xl:grid-cols-[1.4fr_1.25fr_1fr_1.1fr_1.1fr_auto] items-end gap-3 *:min-w-0 sm:gap-4">
        <label className="col-span-2 @5xl:col-span-1"><span className="label">Search</span><input name="q" type="search" defaultValue={params.q} placeholder="ID, name, phone, place" className="input" /></label>
        <label className="col-span-2 @xs:col-span-1"><span className="label">Status</span><select name="status" defaultValue={params.status} className="input"><option value="">All</option>{BOOKING_STATUSES.map((s) => <option key={s} value={s}>{BOOKING_STATUS_LABELS[s]}</option>)}</select></label>
        <label className="col-span-2 @xs:col-span-1"><span className="label">Date of</span><select name="by" defaultValue={params.by} className="input"><option value="">Pickup</option><option value="created">Request</option></select></label>
        <label className="col-span-2 @xs:col-span-1"><span className="label">From</span><input name="from" type="date" defaultValue={params.from} className="input" /></label>
        <label className="col-span-2 @xs:col-span-1"><span className="label">To</span><input name="to" type="date" defaultValue={params.to} className="input" /></label>
        <div className="col-span-2 flex gap-2 *:flex-1 @5xl:col-span-1 @5xl:*:flex-none"><button className="btn btn-primary">Filter</button>{filtered && <Link href="/admin/bookings" className="btn btn-outline">Clear</Link>}</div>
        </div>
      </form>
      {rows.length ? (
        <div className="card overflow-x-auto">
          <table className={tableClass.table}>
            <thead className={tableClass.head}><tr><th>Booking</th><th>Customer</th><th>Trip</th><th>Pickup</th><th>Fare</th><th>Status</th></tr></thead>
            <tbody className={tableClass.body}>
              {rows.map((b) => {
                const fare = b.finalFare ?? b.fare.total;
                return (
                  <tr key={b._id} className={tableClass.row}>
                    <td data-label="Booking"><Link href={`/admin/bookings/${b.bookingId}`} className="tap font-semibold whitespace-nowrap text-brand hover:underline">{b.bookingId}</Link>{!b.seenByAdmin && <span className="ml-2 inline-block size-2 rounded-full bg-danger" role="img" aria-label="Not opened yet" />}</td>
                    <td data-label="Customer"><span className="max-md:text-right">{b.customer.name}<span className="block text-sm text-slate">{b.customer.phone}</span></span></td>
                    <td data-label="Trip"><span className="max-md:text-right">{b.pickup}{b.drop && ` to ${b.drop}`}<span className="block text-sm text-slate">{TRIP_LABELS[b.tripType]}, {b.vehicleCategory}</span></span></td>
                    <td data-label="Pickup"><span className="whitespace-nowrap max-md:text-right">{formatDay(b.pickupDate)}<span className="block text-sm text-slate">{formatTime(b.pickupTime)}</span></span></td>
                    <td data-label="Fare" className="font-semibold tabular-nums">{fare === null ? "Needs quote" : formatINR(fare)}</td>
                    <td data-label="Status"><StatusBadge status={b.status} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : <EmptyState title={filtered ? "No bookings match these filters" : "No bookings yet"} text={filtered ? "Try a wider date range or a different search." : "Requests from the website will appear here."} />}
      <Pagination page={page} pages={pages} params={params} path="/admin/bookings" />
    </>
  );
}
