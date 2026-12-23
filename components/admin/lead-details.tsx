"use client";

import { Mail, Phone } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BrandIcon } from "@/components/shared/icons";
import { api } from "@/lib/client";
import { LEAD_SOURCE_LABELS, LEAD_STATUS_LABELS, LEAD_STATUSES } from "@/lib/constants";
import type { Lead } from "@/lib/types";
import { formatDateTime, whatsappLink } from "@/lib/utils";
import { DeleteButton, Dialog } from "./dialog";
import { toast, toastError } from "./toast";

export function LeadDetails({ lead, company, canDelete }: { lead: Lead; company: string; canDelete: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const url = `/api/admin/leads/${lead._id}`;

  async function update(data: { status?: string; note?: string }) {
    setBusy(true);
    try { toast((await api(url, "PATCH", data)).message); if (data.note) setNote(""); router.refresh(); }
    catch (e) { toastError(e); } finally { setBusy(false); }
  }
  function show() {
    setOpen(true);
    if (!lead.seenByAdmin) api("/api/admin/notifications", "POST", { leadId: lead._id }).then(() => router.refresh()).catch(() => {});
  }
  return (
    <>
      <button type="button" className="btn btn-outline btn-sm" onClick={show} aria-label={`Open enquiry from ${lead.name}`}>Open</button>
      {open && (
        <Dialog wide title={lead.name} onClose={() => setOpen(false)}>
          <p className="text-slate">{LEAD_SOURCE_LABELS[lead.source]}, {formatDateTime(lead.createdAt)}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a className="btn btn-outline btn-sm" href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`}><Phone className="size-4" aria-hidden />{lead.phone}</a>
            <a className="btn btn-outline btn-sm" target="_blank" rel="noopener noreferrer" href={whatsappLink(lead.phone, `Hello ${lead.name}, this is ${company}. Thank you for your enquiry.`)}><BrandIcon name="whatsapp" className="size-4" />WhatsApp</a>
            {lead.email && <a className="btn btn-outline btn-sm max-w-full wrap-anywhere" href={`mailto:${lead.email}`}><Mail className="size-4" aria-hidden />{lead.email}</a>}
          </div>
          <p className="mt-5 rounded-xl bg-mist p-4 leading-relaxed whitespace-pre-line wrap-anywhere">{lead.message}</p>
          <label className="mt-6 block max-w-xs"><span className="label">Status</span>
            <select className="input" value={lead.status} disabled={busy} onChange={(e) => update({ status: e.target.value })}>{LEAD_STATUSES.map((s) => <option key={s} value={s}>{LEAD_STATUS_LABELS[s]}</option>)}</select></label>
          <h3 className="mt-6 text-lg font-bold">Internal notes</h3>
          <ul className="mt-2 space-y-2">{lead.notes.map((n, i) => <li key={i} className="rounded-xl border border-line px-4 py-3"><p className="whitespace-pre-line wrap-anywhere">{n.text}</p><p className="mt-1 text-sm text-slate">{n.by}, {formatDateTime(n.at)}</p></li>)}</ul>
          {!lead.notes.length && <p className="text-slate">No notes yet.</p>}
          <form className="mt-3" onSubmit={(e) => { e.preventDefault(); if (note.trim()) update({ note }); }}>
            <textarea className="input" rows={2} aria-label="New note" placeholder="Add a note for your team" value={note} maxLength={1000} onChange={(e) => setNote(e.target.value)} />
            <div className="mt-3 flex flex-wrap justify-between gap-3"><button className="btn btn-primary btn-sm" disabled={busy || !note.trim()}>Add note</button>{canDelete && <DeleteButton url={url} name={`Enquiry from ${lead.name}`} />}</div>
          </form>
        </Dialog>
      )}
    </>
  );
}
