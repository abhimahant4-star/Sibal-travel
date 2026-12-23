"use client";

import { Loader2, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, RequestError } from "@/lib/client";
import type { SiteSettings } from "@/lib/types";
import type { FieldErrors, SettingsSection } from "@/lib/validations";
import { FormFields, type FieldDef, type Values } from "./form-fields";
import { toast, toastError } from "./toast";

const SECTIONS: Record<SettingsSection, { title: string; text?: string; fields: FieldDef[] }> = {
  branding: { title: "Logo", text: "Shown in the header, footer and admin panel. A transparent PNG works best.", fields: [{ name: "logo", label: "Website logo", type: "image" }] },
  hero: { title: "Home page hero", fields: [
    { name: "heading", label: "Heading", full: true }, { name: "subtitle", label: "Subtitle", type: "textarea", rows: 2 }, { name: "image", label: "Background image", type: "image" },
  ] },
  about: { title: "About Us", fields: [
    { name: "intro", label: "Company introduction", type: "textarea", rows: 5 }, { name: "mission", label: "Mission", type: "textarea" }, { name: "vision", label: "Vision", type: "textarea" },
    { name: "experience", label: "Travel experience", type: "textarea", rows: 5 }, { name: "image", label: "Photo", type: "image" },
  ] },
  contact: { title: "Contact information", text: "Anything left empty is hidden from the website.", fields: [
    { name: "phone", label: "Phone number", type: "tel", optional: true }, { name: "whatsapp", label: "WhatsApp number", type: "tel", optional: true, hint: "Turns on the WhatsApp buttons. Include the country code." },
    { name: "email", label: "Email address", type: "email", optional: true }, { name: "hours", label: "Business hours", type: "textarea", rows: 2, optional: true },
    { name: "address", label: "Business address", type: "textarea", optional: true },
    { name: "mapQuery", label: "Google Maps location", full: true, optional: true, hint: "A place name or address. The business address is used if this is empty." },
  ] },
  social: { title: "Social media", text: "Only the links you add are shown.", fields: [
    { name: "facebook", label: "Facebook", type: "url", optional: true }, { name: "instagram", label: "Instagram", type: "url", optional: true },
    { name: "youtube", label: "YouTube", type: "url", optional: true }, { name: "x", label: "X", type: "url", optional: true },
  ] },
  footer: { title: "Footer", fields: [{ name: "text", label: "Footer text", type: "textarea" }, { name: "copyright", label: "Copyright line", full: true, hint: "The year is added for you." }] },
  company: { title: "Company information", fields: [{ name: "name", label: "Company name" }, { name: "tagline", label: "Tagline", optional: true }, { name: "description", label: "Short description", type: "textarea", optional: true }] },
  notifications: { title: "Notifications", fields: [
    { name: "emailEnabled", label: "Email alerts", type: "switch", hint: "For new bookings and enquiries.", full: true }, { name: "email", label: "Send alerts to", type: "email", full: true },
  ] },
  booking: { title: "Booking", fields: [
    { name: "enabled", label: "Accept online bookings", type: "switch", full: true },
    { name: "baseCity", label: "Base city", optional: true, hint: "Destination distances are measured from here." }, { name: "idPrefix", label: "Booking ID prefix" },
    { name: "minAdvanceHours", label: "Minimum notice (hours)", type: "number" }, { name: "maxAdvanceDays", label: "Bookings open (days ahead)", type: "number" },
    { name: "nightStart", label: "Night hours start", type: "time" }, { name: "nightEnd", label: "Night hours end", type: "time" },
    { name: "fareNote", label: "Note shown under every estimate", type: "textarea" },
  ] },
  website: { title: "Website", fields: [
    { name: "seoTitle", label: "Home page title for search engines", full: true }, { name: "seoDescription", label: "Description for search engines", type: "textarea" },
    { name: "whatsappMessage", label: "Pre-filled WhatsApp message", type: "textarea", rows: 2 },
    { name: "showTestimonials", label: "Show testimonials", type: "switch" }, { name: "showFaqs", label: "Show FAQs", type: "switch" },
  ] },
};
type Point = { title: string; text: string };

export function SettingsForm({ section, initial, notice }: { section: SettingsSection; initial: SiteSettings[SettingsSection]; notice?: React.ReactNode }) {
  const router = useRouter();
  const { title, text, fields } = SECTIONS[section];
  const [values, setValues] = useState<Values>(initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  const points = section === "about" ? (values.trustPoints as Point[]) : null;
  const setPoints = (p: Point[]) => setValues({ ...values, trustPoints: p });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      toast((await api("/api/admin/settings", "PATCH", { section, data: values })).message);
      router.refresh();
    } catch (error) {
      if (error instanceof RequestError) setErrors(error.errors);
      toastError(error);
    } finally { setBusy(false); }
  }
  return (
    <form onSubmit={save} noValidate className="card p-5 sm:p-7">
      <h2 className="text-xl font-bold">{title}</h2>
      {text && <p className="mt-1 text-slate">{text}</p>}
      {notice}
      <div className="mt-5"><FormFields fields={fields} values={values} errors={errors} onChange={(k, v) => setValues((s) => ({ ...s, [k]: v }))} /></div>
      {points && (
        <fieldset className="mt-7">
          <legend className="font-display text-lg font-bold">Why customers choose you</legend>
          <p className="text-slate">Shown on the home and About pages.</p>
          <ul className="mt-4 space-y-3">
            {points.map((p, i) => (
              <li key={i} className="grid gap-3 rounded-xl border border-line p-4 sm:grid-cols-[1fr_1.6fr_auto]">
                <div><input className="input" aria-label={`Reason ${i + 1} title`} aria-invalid={Boolean(errors[`trustPoints.${i}.title`])} placeholder="Title" value={p.title} onChange={(e) => setPoints(points.map((x, n) => (n === i ? { ...x, title: e.target.value } : x)))} />{errors[`trustPoints.${i}.title`] && <p className="error">{errors[`trustPoints.${i}.title`]}</p>}</div>
                <input className="input" aria-label={`Reason ${i + 1} text`} placeholder="Text" value={p.text} onChange={(e) => setPoints(points.map((x, n) => (n === i ? { ...x, text: e.target.value } : x)))} />
                <button type="button" aria-label={`Remove reason ${i + 1}`} className="grid size-11 place-items-center rounded-lg text-danger hover:bg-danger/8" onClick={() => setPoints(points.filter((_, n) => n !== i))}><Trash2 className="size-4.5" aria-hidden /></button>
              </li>
            ))}
          </ul>
          {points.length < 8 && <button type="button" className="btn btn-outline btn-sm mt-3" onClick={() => setPoints([...points, { title: "", text: "" }])}><Plus className="size-4" aria-hidden />Add a reason</button>}
        </fieldset>
      )}
      <button className="btn btn-primary mt-7" disabled={busy}>{busy && <Loader2 className="size-4 animate-spin" aria-hidden />}Save changes</button>
    </form>
  );
}
