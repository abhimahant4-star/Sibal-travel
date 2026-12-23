import Link from "next/link";
import { LeadDetails } from "@/components/admin/lead-details";
import { PageHead, StatusBadge, tableClass } from "@/components/admin/ui";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState } from "@/components/shared/states";
import { listLeads, type Query } from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/auth";
import { LEAD_SOURCE_LABELS, LEAD_SOURCES, LEAD_STATUS_LABELS, LEAD_STATUSES } from "@/lib/constants";
import { readSettings } from "@/lib/data";
import { formatDateTime } from "@/lib/utils";

export default async function Leads({ searchParams }: { searchParams: Promise<Query> }) {
  const admin = await requireAdminPage();
  const [{ rows, total, page, pages, params }, s] = await Promise.all([listLeads(await searchParams), readSettings()]);
  const filtered = Boolean(params.q || params.status || params.source);
  return (
    <>
      <PageHead title="Leads" text={`${total} ${filtered ? "matching " : ""}enquir${total === 1 ? "y" : "ies"}`} />
      <form key={JSON.stringify(params)} action="/admin/leads" className="@container card mb-5 p-4">
        {/* Sized by the space left beside the sidebar, not by the screen. */}
        <div className="grid grid-cols-2 @4xl:grid-cols-[1.8fr_1fr_1fr_1.1fr_auto] items-end gap-3 *:min-w-0 sm:gap-4">
        <label className="col-span-2 @4xl:col-span-1"><span className="label">Search</span><input name="q" type="search" defaultValue={params.q} placeholder="Name, phone or message" className="input" /></label>
        <label><span className="label">Status</span><select name="status" defaultValue={params.status} className="input"><option value="">All</option>{LEAD_STATUSES.map((x) => <option key={x} value={x}>{LEAD_STATUS_LABELS[x]}</option>)}</select></label>
        <label><span className="label">Source</span><select name="source" defaultValue={params.source} className="input"><option value="">All</option>{LEAD_SOURCES.map((x) => <option key={x} value={x}>{LEAD_SOURCE_LABELS[x]}</option>)}</select></label>
        <label className="col-span-2 @4xl:col-span-1"><span className="label">Sort</span><select name="sort" defaultValue={params.sort} className="input"><option value="">Newest first</option><option value="oldest">Oldest first</option><option value="name">Name</option></select></label>
        <div className="col-span-2 flex gap-2 *:flex-1 @4xl:col-span-1 @4xl:*:flex-none"><button className="btn btn-primary">Apply</button>{(filtered || params.sort) && <Link href="/admin/leads" className="btn btn-outline">Clear</Link>}</div>
        </div>
      </form>
      {rows.length ? (
        <div className="card overflow-x-auto">
          <table className={tableClass.table}>
            <thead className={tableClass.head}><tr><th>Name</th><th>Contact</th><th>Enquiry</th><th>Source</th><th>Received</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody className={tableClass.body}>
              {rows.map((l) => (
                <tr key={l._id} className={tableClass.row}>
                  <td data-label="Name" className="font-semibold"><span>{l.name}{!l.seenByAdmin && <span className="ml-2 inline-block size-2 rounded-full bg-danger" role="img" aria-label="Not opened yet" />}</span></td>
                  <td data-label="Contact"><span className="min-w-0 max-md:text-right">{l.phone}<span className="block text-sm wrap-anywhere text-slate">{l.email}</span></span></td>
                  <td data-label="Enquiry"><span className="line-clamp-2 max-w-xs wrap-anywhere max-md:text-right">{l.message}</span></td>
                  <td data-label="Source">{LEAD_SOURCE_LABELS[l.source]}</td>
                  <td data-label="Received" className="text-sm">{formatDateTime(l.createdAt)}</td>
                  <td data-label="Status"><StatusBadge status={l.status} /></td>
                  <td><LeadDetails lead={l} company={s.company.name} canDelete={admin.role === "owner"} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <EmptyState title={filtered ? "No leads match these filters" : "No enquiries yet"} text={filtered ? undefined : "Messages from the contact form will appear here."} />}
      <Pagination page={page} pages={pages} params={params} path="/admin/leads" />
    </>
  );
}
