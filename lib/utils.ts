import { TIME_ZONE } from "./constants";

export const cn = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
export const formatINR = (n: number) => inr.format(n);

/** "2026-01-05" → "Mon, 5 Jan 2026", without a time-zone shift. */
export function formatDay(day: string) {
  if (!day) return "";
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
  }).format(new Date(`${day}T00:00:00Z`));
}

export function formatTime(time: string) {
  const [h, m] = time.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

export const formatDate = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: TIME_ZONE }).format(new Date(iso)) : "";

export const formatDateTime = (iso: string | Date) =>
  new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: TIME_ZONE }).format(new Date(iso));

/** Today's date in India as YYYY-MM-DD. */
export const todayIST = (now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(now);

/** The instant a trip starts, given an Indian local date and time. */
export const tripInstant = (day: string, time: string) => new Date(`${day}T${time}:00+05:30`);

export const digits = (s: string) => s.replace(/\D/g, "");

/** wa.me needs a country code; a bare 10-digit number is treated as Indian. */
export function whatsappLink(phone: string, message = "") {
  let n = digits(phone).replace(/^0+/, "");
  if (n.length === 10) n = `91${n}`;
  return `https://wa.me/${n}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}

export const telLink = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

/** "Patiala to Shimla", or just the place when no base city is set. */
export const routeName = (from: string, to: string) => (from ? `${from} to ${to}` : to);

/** The Wikimedia Commons page of a photo, where its licence is explained. */
export function photoSource(url: string) {
  const file = url.match(/^https:\/\/(?:thumb|upload)\.wikimedia\.org\/wikipedia\/commons\/(?:thumb\/)?\w\/\w\w\/([^/?]+)/)?.[1];
  return file ? `https://commons.wikimedia.org/wiki/File:${file}` : null;
}

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Mongoose documents → plain JSON that can cross to client components. */
export const serialize = <T>(value: unknown): T => JSON.parse(JSON.stringify(value)) as T;
