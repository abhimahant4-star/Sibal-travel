"use client";

import { ArrowUp, Plus, Trash2 } from "lucide-react";
import type { Place } from "@/lib/types";
import type { FieldErrors } from "@/lib/validations";
import { ImageField } from "./form-fields";

const MAX = 12;

/** Add, edit, reorder and remove the places to visit on a route. */
export function PlacesField({ id, name, value, errors, onChange }: { id: string; name: string; value: Place[]; errors: FieldErrors; onChange: (v: Place[]) => void }) {
  const set = (i: number, change: Partial<Place>) => onChange(value.map((p, n) => (n === i ? { ...p, ...change } : p)));
  const icon = "grid size-11 shrink-0 place-items-center rounded-lg lg:size-10 disabled:opacity-40";
  return (
    <div className="space-y-4">
      {value.map((p, i) => {
        const key = `${id}-${i}`;
        const error = errors[`${name}.${i}.name`] ?? errors[`${name}.${i}.text`] ?? errors[`${name}.${i}.image`];
        return (
          <fieldset key={i} className="space-y-3 rounded-xl border border-line p-3 sm:p-4">
            <legend className="sr-only">Place {i + 1}</legend>
            <div className="flex items-end sm:gap-1">
              <div className="min-w-0 flex-1"><label className="label" htmlFor={`${key}-n`}>Place {i + 1}</label><input id={`${key}-n`} className="input" maxLength={80} value={p.name} onChange={(e) => set(i, { name: e.target.value })} /></div>
              <button type="button" disabled={i === 0} aria-label={`Move ${p.name || "place"} up`} className={`${icon} text-brand hover:bg-mint`} onClick={() => onChange([...value.slice(0, i - 1), p, value[i - 1], ...value.slice(i + 1)])}><ArrowUp className="size-4.5" aria-hidden /></button>
              <button type="button" aria-label={`Remove ${p.name || "place"}`} className={`${icon} text-danger hover:bg-mist`} onClick={() => onChange(value.filter((_, n) => n !== i))}><Trash2 className="size-4.5" aria-hidden /></button>
            </div>
            <div><label className="label" htmlFor={`${key}-t`}>Why visit</label><textarea id={`${key}-t`} className="input" rows={2} maxLength={300} value={p.text} onChange={(e) => set(i, { text: e.target.value })} /></div>
            {/* A replaced photo is no longer the credited one. */}
            <ImageField id={`${key}-i`} value={p.image} onChange={(image) => set(i, { image, credit: "" })} />
            {error && <p className="text-sm font-medium text-danger">{error}</p>}
          </fieldset>
        );
      })}
      {value.length < MAX && <button type="button" className="btn btn-outline btn-sm" onClick={() => onChange([...value, { name: "", text: "", image: "", credit: "" }])}><Plus className="size-4" aria-hidden />Add place</button>}
    </div>
  );
}
