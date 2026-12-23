"use client";

import { ExternalLink, Loader2, Pencil, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar } from "@/components/shared/avatar";
import { Photo } from "@/components/shared/photo";
import { EmptyState } from "@/components/shared/states";
import { api, RequestError } from "@/lib/client";
import { PRICING_META, PRICING_TYPES } from "@/lib/constants";
import { formatINR } from "@/lib/utils";
import type { FieldErrors } from "@/lib/validations";
import { DeleteButton, Dialog } from "./dialog";
import { FormFields, Switch, type Values } from "./form-fields";
import { resourceConfigs, type Refs, type ResourceName } from "./resource-configs";
import { toast, toastError } from "./toast";

type Row = Values & { _id: string };
const PAGE = 20;

/** List, search, add, edit, switch on/off and delete for any content type. */
export function ResourceManager({ name, rows, refs = {}, canDelete }: { name: ResourceName; rows: Row[]; refs?: Refs; canDelete: boolean }) {
  const config = resourceConfigs[name];
  const router = useRouter();
  const [editing, setEditing] = useState<{ id?: string; values: Values } | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  const [toggling, setToggling] = useState("");
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(PAGE);

  const start = (row?: Row, preset?: Values) => {
    setErrors({});
    const values = Object.fromEntries(Object.entries(config.defaults).map(([k, v]) => [k, row?.[k] ?? v]));
    setEditing({ id: row?._id, values: { ...values, ...preset } });
  };
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    try {
      const url = `/api/admin/content/${name}${editing.id ? `/${editing.id}` : ""}`;
      toast((await api(url, editing.id ? "PUT" : "POST", editing.values)).message);
      setEditing(null);
      router.refresh();
    } catch (error) {
      if (error instanceof RequestError) setErrors(error.errors);
      toastError(error);
    } finally { setBusy(false); }
  }
  async function toggle(row: Row, field: string, value: boolean) {
    setToggling(row._id + field);
    try {
      await api(`/api/admin/content/${name}/${row._id}`, "PATCH", { [field]: value });
      router.refresh();
    } catch (e) { toastError(e); } finally { setToggling(""); }
  }

  const q = query.trim().toLowerCase();
  const found = q ? rows.filter((r) => `${config.title(r)} ${config.subtitle(r, refs)}`.toLowerCase().includes(q)) : rows;

  const item = (row: Row) => (
    <li key={row._id} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4 sm:gap-x-5 sm:gap-y-3">
      {name === "testimonials" && <Avatar src={String(row.photo ?? "")} name={String(row.name)} />}
      {config.image && <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg"><Photo src={String(row.image ?? "")} alt="" sizes="96px" /></div>}
      <div className="min-w-0 flex-1 basis-32 sm:basis-48"><p className="font-semibold">{config.title(row)}</p><p className="line-clamp-2 text-slate">{config.subtitle(row, refs)}</p></div>
      {name === "pricing" && <p className="font-display text-lg font-bold tabular-nums">{row.mode === "percent" ? `${row.amount}%` : row.type === "min_km_per_day" ? `${row.amount} km` : formatINR(Number(row.amount))}</p>}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 max-sm:w-full max-sm:gap-x-0">
        {config.toggles.map((t) => (
          <div key={t.name} className="flex min-h-11 items-center gap-2 text-sm max-sm:mr-auto font-medium"><span aria-hidden>{t.label}</span>
            <Switch checked={Boolean(row[t.name])} label={`${t.label}: ${config.title(row)}`} disabled={toggling === row._id + t.name} onChange={(v) => toggle(row, t.name, v)} /></div>
        ))}
        {config.view?.(row) && <a href={config.view(row)!} target="_blank" rel="noopener" aria-label={`View ${config.title(row)} on the website`} className="grid size-11 place-items-center lg:size-10 rounded-lg text-brand hover:bg-mint"><ExternalLink className="size-4.5" aria-hidden /></a>}
        <button type="button" onClick={() => start(row)} aria-label={`Edit ${config.title(row)}`} className="grid size-11 place-items-center lg:size-10 rounded-lg text-brand hover:bg-mint"><Pencil className="size-4.5" aria-hidden /></button>
        {canDelete && <DeleteButton compact url={`/api/admin/content/${name}/${row._id}`} name={config.title(row)} />}
      </div>
    </li>
  );

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setShown(PAGE); }} aria-label="Search this list" placeholder="Search" className="input sm:max-w-xs" />
        <button type="button" className="btn btn-primary max-sm:w-full" onClick={() => start()}><Plus className="size-4" aria-hidden />Add {config.singular}</button>
      </div>
      {name === "pricing" && !q ? (
        <div className="space-y-6">
          {PRICING_TYPES.map((type) => {
            const group = rows.filter((r) => r.type === type);
            const meta = PRICING_META[type];
            return (
              <section key={type} className="card">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-mist px-4 py-3.5">
                  <div><h2 className="text-lg font-bold">{meta.label} <span className="font-sans text-sm font-normal text-slate">{meta.unit}</span></h2><p className="text-sm text-slate">{meta.help}</p></div>
                  <button type="button" className="btn btn-outline btn-sm" aria-label={`Add ${meta.label}`} onClick={() => start(undefined, { type })}><Plus className="size-4" aria-hidden />Add</button>
                </div>
                {group.length ? <ul className="divide-y divide-line">{group.map(item)}</ul> : <p className="px-4 py-5 text-slate">Not set. This charge is not applied to any fare.</p>}
              </section>
            );
          })}
        </div>
      ) : found.length ? (
        <>
          <ul className="card divide-y divide-line">{found.slice(0, shown).map(item)}</ul>
          {found.length > shown && <button type="button" className="btn btn-outline mx-auto mt-5 flex" onClick={() => setShown(shown + PAGE)}>Show more ({found.length - shown} left)</button>}
        </>
      ) : <EmptyState title={q ? "Nothing matches your search" : `No ${config.singular}s yet`} text={q ? undefined : `Add your first ${config.singular} to show it on the website.`} />}

      {editing && (
        <Dialog wide title={`${editing.id ? "Edit" : "Add"} ${config.singular}`} onClose={() => setEditing(null)}>
          <form onSubmit={save} noValidate>
            <FormFields fields={config.fields(refs)} values={editing.values} errors={errors} onChange={(k, v) => setEditing((s) => s && { ...s, values: { ...s.values, [k]: v } })} />
            <div className="mt-7 flex justify-end gap-3">
              <button type="button" className="btn btn-outline" onClick={() => setEditing(null)}>Cancel</button>
              <button className="btn btn-primary" disabled={busy}>{busy && <Loader2 className="size-4 animate-spin" aria-hidden />}Save</button>
            </div>
          </form>
        </Dialog>
      )}
    </div>
  );
}
