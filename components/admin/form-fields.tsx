"use client";

import { ImageUp, Loader2 } from "lucide-react";
import { useId, useState } from "react";
import { Field, invalid } from "@/components/shared/field";
import { Photo } from "@/components/shared/photo";
import { uploadImage } from "@/lib/upload";
import type { Place } from "@/lib/types";
import type { FieldErrors } from "@/lib/validations";
import { cn } from "@/lib/utils";
import { ArticleEditor } from "./article-editor";
import { PlacesField } from "./places-field";
import { toastError } from "./toast";

export type Values = Record<string, unknown>;
export type FieldDef = {
  name: string; label: string;
  type?: "text" | "textarea" | "number" | "select" | "switch" | "image" | "email" | "tel" | "time" | "url" | "date" | "article" | "places";
  options?: readonly (string | { value: string; label: string })[];
  hint?: string | ((v: Values) => string); optional?: boolean; full?: boolean; rows?: number; placeholder?: string;
  /** Select stores null instead of "" (for references to other records). */
  nullable?: boolean;
  showIf?: (v: Values) => boolean;
};

export function Switch({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={() => onChange(!checked)}
      className={cn("relative h-7 w-12 shrink-0 rounded-full after:absolute after:-inset-x-1 after:-inset-y-2 transition-colors disabled:opacity-60", checked ? "bg-brand" : "bg-[#8fa096]")}>
      <span className={cn("absolute top-1 left-1 size-5 rounded-full bg-white transition-transform", checked && "translate-x-5")} />
    </button>
  );
}

export function ImageField({ id, value, onChange, contain }: { id: string; value: string; onChange: (v: string) => void; contain?: boolean }) {
  const [busy, setBusy] = useState(false);
  async function upload(file?: File) {
    if (!file) return;
    setBusy(true);
    try { onChange(await uploadImage(file)); } catch (e) { toastError(e); } finally { setBusy(false); }
  }
  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="relative h-28 w-44 overflow-hidden rounded-xl border border-line"><Photo src={value} alt={value ? "Current image" : "No image yet"} sizes="176px" className={contain ? "object-contain p-2" : undefined} /></div>
      <div className="space-y-2">
        <label className="btn btn-outline btn-sm cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-leaf">
          {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <ImageUp className="size-4" aria-hidden />}{busy ? "Uploading" : value ? "Replace image" : "Upload image"}
          <input id={id} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" disabled={busy} onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
        {value && !contain && <button type="button" className="block min-h-11 text-sm font-semibold text-danger lg:min-h-0 hover:underline" onClick={() => onChange("")}>Remove</button>}
        <p className="text-sm text-slate">JPG, PNG or WebP</p>
      </div>
    </div>
  );
}

/** Renders a set of field definitions as a controlled form body. */
export function FormFields({ fields, values, errors, onChange }: { fields: FieldDef[]; values: Values; errors: FieldErrors; onChange: (name: string, value: unknown) => void }) {
  const base = useId();
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {fields.filter((f) => !f.showIf || f.showIf(values)).map((f) => {
        const id = `${base}-${f.name}`;
        const value = values[f.name];
        const error = errors[f.name];
        const hint = typeof f.hint === "function" ? f.hint(values) : f.hint;
        const common = { id, className: "input", placeholder: f.placeholder, ...invalid(id, error) };
        const full = f.full || f.type === "textarea" || f.type === "image" || f.type === "article" || f.type === "places";
        if (f.type === "switch")
          return (
            <div key={f.name} className={cn("flex items-center justify-between gap-4 rounded-xl border border-line px-4 py-3", full && "sm:col-span-2")}>
              <div><p className="font-semibold">{f.label}</p>{hint && <p className="text-sm text-slate">{hint}</p>}</div>
              <Switch checked={Boolean(value)} label={f.label} onChange={(v) => onChange(f.name, v)} />
            </div>
          );
        return (
          <Field key={f.name} id={id} label={f.label} error={error} hint={hint} optional={f.optional} className={full ? "sm:col-span-2" : undefined}>
            {f.type === "places" ? <PlacesField id={id} name={f.name} value={(value as Place[]) ?? []} errors={errors} onChange={(v) => onChange(f.name, v)} />
              : f.type === "article" ? <ArticleEditor id={id} value={String(value ?? "")} onChange={(v) => onChange(f.name, v)} aria={invalid(id, error)} />
              : f.type === "textarea" ? <textarea {...common} rows={f.rows ?? 3} value={String(value ?? "")} onChange={(e) => onChange(f.name, e.target.value)} />
              : f.type === "image" ? <ImageField id={id} value={String(value ?? "")} contain={f.name === "logo"} onChange={(v) => onChange(f.name, v)} />
              : f.type === "select" ? (
                <select {...common} value={String(value ?? "")} onChange={(e) => onChange(f.name, f.nullable && !e.target.value ? null : e.target.value)}>
                  {f.options?.map((o) => { const { value: v, label } = typeof o === "string" ? { value: o, label: o || "Not set" } : o; return <option key={v} value={v}>{label}</option>; })}
                </select>
              )
              : f.type === "number" ? <input {...common} type="number" step="any" min={0} inputMode="decimal" value={value === null || value === undefined ? "" : String(value)} onChange={(e) => onChange(f.name, e.target.value === "" ? null : Number(e.target.value))} />
              : <input {...common} type={f.type ?? "text"} value={String(value ?? "")} onChange={(e) => onChange(f.name, e.target.value)} />}
          </Field>
        );
      })}
    </div>
  );
}
