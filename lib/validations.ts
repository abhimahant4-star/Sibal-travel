import { z } from "zod";
import {
  BOOKING_STATUSES, COMMONS_HOSTS, FUEL_TYPES, IMAGE_HOST, LEAD_SOURCES, LEAD_STATUSES, PRICING_TYPES, SERVICE_ICONS, TRIP_TYPES, VEHICLE_CATEGORIES,
} from "./constants";
import { digits } from "./utils";

/** Removes tags and control characters. React escapes output as well; this keeps stored data clean. */
const clean = (s: string) =>
  s
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .trim();

const text = (max: number) => z.string().max(max, `Keep this under ${max} characters`).transform(clean);
const required = (max: number, message = "This is required") => text(max).pipe(z.string().min(1, message));

const phone = z
  .string()
  .trim()
  .max(20, "Enter a valid phone number")
  .regex(/^\+?[\d\s()-]+$/, "Enter a valid phone number")
  .refine((v) => digits(v).length >= 10 && digits(v).length <= 15, "Enter a valid phone number with at least 10 digits");
const email = z.string().trim().toLowerCase().max(120).pipe(z.email("Enter a valid email address"));
const optionalEmail = z.union([z.literal(""), email]);
const day = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date")
  .refine((d) => {
    const t = new Date(`${d}T00:00:00Z`);
    return !Number.isNaN(t.getTime()) && t.toISOString().startsWith(d);
  }, "Choose a real date");
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Choose a time");
const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");
const optionalId = z.union([objectId, z.literal(""), z.null()]).optional().transform((v) => v || null);
const price = z.number({ error: "Enter a number" }).min(0, "Cannot be negative").max(10_000_000);
const optionalPrice = price.nullable().default(null);
const order = z.number().int().min(-999).max(9999).default(0);

const image = z
  .string()
  .trim()
  .max(500)
  .refine((v) => {
    if (v === "" || /^\/(?!\/)[\w\-./]+$/.test(v)) return true;
    try {
      const u = new URL(v);
      return u.protocol === "https:" && (u.hostname === IMAGE_HOST || COMMONS_HOSTS.includes(u.hostname));
    } catch {
      return false;
    }
  }, "Upload an image, or use an images.unsplash.com link");
const link = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === "" || /^https:\/\/[^\s]+$/i.test(v), "Use a full link starting with https://");

/* ---------- Public forms ---------- */

const tripFields = {
  pickup: required(200, "Enter a pickup location"),
  drop: text(200).default(""),
  tripType: z.enum(TRIP_TYPES),
  pickupDate: day,
  pickupTime: time,
  returnDate: z.union([z.literal(""), day]).default(""),
  vehicleCategory: z.enum(VEHICLE_CATEGORIES, { error: "Choose a vehicle" }),
  vehicle: optionalId,
  rentalHours: z.number().int().min(1).max(24).nullable().default(null),
  distanceKm: z.number({ error: "Enter a distance in km" }).min(1, "Enter a distance in km").max(5000, "Enter 5000 km or less").nullable().default(null),
};

type Trip = { tripType: string; drop: string; pickupDate: string; returnDate: string; rentalHours: number | null };
const tripRules = (v: Trip, ctx: z.RefinementCtx) => {
  const issue = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
  if (v.tripType !== "local_rental" && v.drop.length < 2) issue("drop", "Enter a drop location");
  if (v.tripType === "local_rental" && !v.rentalHours) issue("rentalHours", "Choose how many hours you need");
  if (v.tripType === "round_trip") {
    if (!v.returnDate) issue("returnDate", "Choose a return date");
    else if (v.returnDate < v.pickupDate) issue("returnDate", "Return date cannot be before pickup");
    else if (Date.parse(v.returnDate) - Date.parse(v.pickupDate) > 60 * 86_400_000) issue("returnDate", "For trips over 60 days, please contact us");
  }
};

export const estimateSchema = z.object(tripFields).superRefine(tripRules);
export type EstimateInput = z.output<typeof estimateSchema>;

const customerFields = { name: required(80, "Enter your full name").pipe(z.string().min(2, "Enter your full name")), phone, email };

export const bookingSchema = z
  .object({
    ...customerFields,
    ...tripFields,
    passengers: z.number({ error: "Enter the number of passengers" }).int().min(1, "At least 1 passenger").max(60),
    requirements: text(1000).default(""),
    requestId: z.uuid(),
    /** What the customer was shown. Only compared with the server's own total, never stored. */
    expectedTotal: z.number().nullable(),
    /** Honeypot: people never see it, so any value means a bot. */
    website: z.string().max(200).default(""),
  })
  .superRefine(tripRules);

export const leadSchema = z.object({
  name: customerFields.name,
  phone,
  email: optionalEmail.default(""),
  message: required(2000, "Tell us how we can help"),
  source: z.enum(LEAD_SOURCES).default("contact_form"),
  website: z.string().max(200).default(""),
});

export const reviewSchema = z.object({
  name: customerFields.name,
  location: text(80).default(""),
  phone: z.union([z.literal(""), phone]).default(""),
  rating: z.number({ error: "Choose a rating" }).int().min(1, "Choose a rating").max(5),
  message: required(600, "Tell us about your trip"),
  website: z.string().max(200).default(""),
});

/* ---------- Admin ---------- */

export const loginSchema = z.object({ email, password: z.string().min(1, "Enter your password").max(72) });

export const newPassword = z
  .string()
  .min(10, "Use at least 10 characters")
  .max(72, "Use 72 characters or fewer")
  .refine((p) => new TextEncoder().encode(p).length <= 72, "Use a shorter password")
  .refine((p) => /[a-z]/i.test(p) && /\d/.test(p), "Include letters and at least one number");
export const passwordSchema = z.object({ currentPassword: z.string().min(1, "Enter your current password").max(72), newPassword });
export const profileSchema = z.object({ name: required(80), email });

export const bookingUpdateSchema = z
  .object({
    ...customerFields,
    ...tripFields,
    passengers: z.number().int().min(1).max(60),
    requirements: text(1000).default(""),
    waitingHours: z.number().min(0).max(200).default(0),
    finalFare: optionalPrice,
    adminNotes: text(2000).default(""),
  })
  .superRefine(tripRules);
export const bookingStatusSchema = z.object({ status: z.enum(BOOKING_STATUSES) });
export const leadUpdateSchema = z
  .object({ status: z.enum(LEAD_STATUSES).optional(), note: required(1000, "Write a note first").optional() })
  .refine((v) => v.status || v.note, "Nothing to update");

const vehicleSchema = z.object({
  name: required(80),
  category: z.enum(VEHICLE_CATEGORIES),
  image: image.default(""),
  description: text(600).default(""),
  passengers: z.number({ error: "Enter a number" }).int().min(1).max(60),
  luggage: z.number({ error: "Enter a number" }).int().min(0).max(60).default(0),
  ac: z.boolean().default(true),
  fuelType: z.enum(FUEL_TYPES).default(""),
  startingPrice: optionalPrice,
  isAvailable: z.boolean().default(true),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  order,
});
const destinationSchema = z.object({
  name: required(80),
  region: text(80).default(""),
  image: image.default(""),
  summary: text(240).default(""),
  description: text(5000).default(""),
  distanceKm: z.number().min(1, "Enter 1 km or more").max(5000).nullable().default(null),
  travelTime: text(60).default(""),
  bestTime: text(80).default(""),
  imageCredit: text(160).default(""),
  places: z.array(z.object({ name: required(80, "Enter the name of the place"), text: text(300).default(""), image: image.default(""), credit: text(160).default("") })).max(12).default([]),
  startingPrice: optionalPrice,
  isPublished: z.boolean().default(false),
  isPopular: z.boolean().default(false),
  order,
});
const serviceSchema = z.object({
  title: required(80),
  description: text(600).default(""),
  image: image.default(""),
  icon: z.enum(SERVICE_ICONS).default("car"),
  startingPrice: optionalPrice,
  tripType: z.enum(TRIP_TYPES).default("one_way"),
  isEnquiry: z.boolean().default(false),
  isActive: z.boolean().default(true),
  order,
});
const testimonialSchema = z.object({
  name: required(80),
  location: text(80).default(""),
  message: required(600),
  rating: z.number().int().min(1).max(5).default(5),
  photo: image.default(""),
  isActive: z.boolean().default(true),
  order,
});
const faqSchema = z.object({ question: required(200), answer: required(2000), isActive: z.boolean().default(true), order });

const blogSchema = z.object({
  title: required(140),
  excerpt: text(300).default(""),
  content: required(30000, "Write something first"),
  image: image.default(""),
  category: text(40).default(""),
  author: text(80).default(""),
  keyword: text(80).default(""),
  isPublished: z.boolean().default(false),
});

const pricingSchema = z
  .object({
    name: required(100),
    type: z.enum(PRICING_TYPES),
    amount: price,
    mode: z.enum(["flat", "percent"]).default("flat"),
    vehicleCategory: z.union([z.literal(""), z.enum(VEHICLE_CATEGORIES)]).default(""),
    vehicle: optionalId,
    tripType: z.union([z.literal(""), z.enum(TRIP_TYPES)]).default(""),
    destination: optionalId,
    fromCity: text(80).default(""),
    includedHours: z.number().int().min(1).max(24).nullable().default(null),
    includedKm: z.number().min(1).max(2000).nullable().default(null),
    isActive: z.boolean().default(true),
  })
  .superRefine((v, ctx) => {
    const issue = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
    if (v.type === "fixed_destination") {
      if (!v.destination) issue("destination", "Choose a destination");
      if (v.tripType !== "one_way" && v.tripType !== "round_trip") issue("tripType", "Choose one way or round trip");
    }
    if (v.type === "local_rental" && !v.includedHours) issue("includedHours", "Enter the hours included");
    if (v.type === "extra_charge" && v.mode === "percent" && v.amount > 100) issue("amount", "Enter 100% or less");
  })
  // Drop fields that mean nothing for this rule type, so a hidden value cannot affect a fare.
  .transform((v) => ({
    ...v,
    mode: v.type === "extra_charge" ? v.mode : ("flat" as const),
    destination: v.type === "fixed_destination" ? v.destination : null,
    fromCity: v.type === "fixed_destination" ? v.fromCity : "",
    includedHours: v.type === "local_rental" ? v.includedHours : null,
    includedKm: v.type === "local_rental" ? v.includedKm : null,
    tripType: v.type === "local_rental" || v.type === "extra_hour" ? ("local_rental" as const) : v.tripType,
  }));

export const resourceSchemas = {
  vehicles: vehicleSchema,
  destinations: destinationSchema,
  services: serviceSchema,
  testimonials: testimonialSchema,
  faqs: faqSchema,
  blog: blogSchema,
  pricing: pricingSchema,
};

export const settingsSchemas = {
  company: z.object({ name: required(80), tagline: text(120), description: text(400) }),
  branding: z.object({ logo: image.refine((v) => v !== "", "A logo is required") }),
  hero: z.object({ heading: required(120), subtitle: text(300), image }),
  about: z.object({
    intro: text(3000), mission: text(1500), vision: text(1500), experience: text(3000), image,
    trustPoints: z.array(z.object({ title: required(80), text: text(300) })).max(8),
  }),
  contact: z.object({
    phone: z.union([z.literal(""), phone]),
    whatsapp: z.union([z.literal(""), phone]),
    email: optionalEmail,
    address: text(400), mapQuery: text(300), hours: text(300),
  }),
  social: z.object({ facebook: link, instagram: link, youtube: link, x: link }),
  footer: z.object({ text: text(400), copyright: text(160) }),
  notifications: z
    .object({ emailEnabled: z.boolean(), email: optionalEmail })
    .refine((v) => !v.emailEnabled || v.email, { path: ["email"], message: "Enter where to send notifications" }),
  booking: z.object({
    enabled: z.boolean(),
    baseCity: text(80),
    idPrefix: z.string().trim().toUpperCase().regex(/^[A-Z]{2,5}$/, "Use 2 to 5 letters"),
    minAdvanceHours: z.number().min(0).max(168),
    maxAdvanceDays: z.number().int().min(1).max(730),
    nightStart: time, nightEnd: time,
    fareNote: text(400),
  }),
  website: z.object({
    seoTitle: required(120), seoDescription: text(300), showTestimonials: z.boolean(), showFaqs: z.boolean(), whatsappMessage: text(300),
  }),
};
export type SettingsSection = keyof typeof settingsSchemas;

export type FieldErrors = Record<string, string>;
export function fieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const i of error.issues) out[i.path.join(".") || "form"] ??= i.message;
  return out;
}
