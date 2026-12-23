import { FUEL_TYPES, PRICING_META, PRICING_TYPES, SERVICE_ICONS, TRIP_LABELS, TRIP_TYPES, VEHICLE_CATEGORIES, type PricingType } from "@/lib/constants";
import { plainText } from "@/lib/article";
import { postPath, routePath } from "@/lib/paths";
import { countPhrase } from "@/lib/seo-copy";
import { formatDate, formatINR } from "@/lib/utils";
import type { FieldDef, Values } from "./form-fields";

export type Option = { value: string; label: string };
export type Refs = { vehicles?: Option[]; destinations?: Option[] };
export type ResourceName = "vehicles" | "destinations" | "services" | "testimonials" | "faqs" | "blog" | "pricing";
type Config = {
  singular: string; title: (r: Values) => string; subtitle: (r: Values, refs: Refs) => string;
  image?: boolean; view?: (r: Values) => string | null; toggles: { name: string; label: string }[]; defaults: Values; fields: (refs: Refs) => FieldDef[];
};

const price = (v: unknown) => (typeof v === "number" ? `from ${formatINR(v)}` : "price on request");
const orderField: FieldDef = { name: "order", label: "Display order", type: "number", hint: "Lower numbers come first." };
const tripOptions = TRIP_TYPES.map((t) => ({ value: t, label: TRIP_LABELS[t] }));
const isType = (...types: PricingType[]) => (v: Values) => types.includes(v.type as PricingType);

export const resourceConfigs: Record<ResourceName, Config> = {
  vehicles: {
    singular: "vehicle", image: true,
    title: (r) => String(r.name),
    subtitle: (r) => `${r.category}, ${r.passengers} seats, ${r.ac ? "AC" : "non-AC"}, ${price(r.startingPrice)}`,
    toggles: [{ name: "isAvailable", label: "Available" }, { name: "isActive", label: "Active" }],
    defaults: { name: "", category: "Sedan", image: "", description: "", passengers: 4, luggage: 2, ac: true, fuelType: "", startingPrice: null, isAvailable: true, isActive: true, isFeatured: false, order: 0 },
    fields: () => [
      { name: "name", label: "Vehicle name", placeholder: "Maruti Suzuki Dzire" },
      { name: "category", label: "Category", type: "select", options: VEHICLE_CATEGORIES },
      { name: "image", label: "Image", type: "image" },
      { name: "description", label: "Description", type: "textarea", optional: true },
      { name: "passengers", label: "Passenger seats", type: "number", hint: "Bookings above this are not accepted." },
      { name: "luggage", label: "Luggage (bags)", type: "number" },
      { name: "fuelType", label: "Fuel type", type: "select", options: FUEL_TYPES, optional: true },
      { name: "startingPrice", label: "Starting price (₹)", type: "number", optional: true, hint: "Shown on the card. Fares use Pricing rules." },
      { name: "ac", label: "Air conditioned", type: "switch" },
      { name: "isFeatured", label: "Feature on home page", type: "switch" },
      { name: "isAvailable", label: "Available to book", type: "switch", hint: "Off: shown, but not bookable." },
      { name: "isActive", label: "Active", type: "switch", hint: "Off: hidden from the website." },
      orderField,
    ],
  },
  destinations: {
    singular: "route", image: true,
    view: (r) => (r.isPublished ? routePath(String(r.slug)) : null),
    title: (r) => String(r.name),
    subtitle: (r) => [r.region, r.distanceKm ? `${r.distanceKm} km` : "no distance set", price(r.startingPrice)].filter(Boolean).join(", "),
    toggles: [{ name: "isPublished", label: "Published" }],
    defaults: { name: "", region: "", image: "", summary: "", description: "", imageCredit: "", travelTime: "", bestTime: "", places: [], distanceKm: null, startingPrice: null, isPublished: true, isPopular: false, order: 0 },
    fields: () => [
      { name: "name", label: "Destination", placeholder: "Shimla", hint: "Fares match this against the customer's drop location." },
      { name: "region", label: "State or region", optional: true },
      { name: "image", label: "Image", type: "image" },
      { name: "summary", label: "Short summary", type: "textarea", rows: 2, optional: true },
      { name: "description", label: "Full description", type: "textarea", rows: 6, optional: true },
      { name: "distanceKm", label: "One-way distance (km)", type: "number", optional: true, hint: "By road from the base city in Settings." },
      { name: "startingPrice", label: "Starting price (₹)", type: "number", optional: true, hint: "Shown on the card. The fares on the route page use Pricing rules." },
      { name: "travelTime", label: "Drive time", optional: true, placeholder: "5 to 6 hours" },
      { name: "bestTime", label: "Best time to go", optional: true, placeholder: "March to June" },
      { name: "places", label: "Best places to visit", type: "places", optional: true },
      { name: "imageCredit", label: "Main photo credit", optional: true, full: true, hint: "Keep this for the supplied photos. Clear it when you use your own." },
      { name: "isPublished", label: "Published", type: "switch" },
      { name: "isPopular", label: "Show on home page", type: "switch" },
      orderField,
    ],
  },
  services: {
    singular: "service", image: true,
    title: (r) => String(r.title), subtitle: (r) => price(r.startingPrice),
    toggles: [{ name: "isActive", label: "Active" }],
    defaults: { title: "", description: "", image: "", icon: "car", startingPrice: null, tripType: "one_way", isEnquiry: false, isActive: true, order: 0 },
    fields: () => [
      { name: "title", label: "Title", full: true },
      { name: "image", label: "Image", type: "image" },
      { name: "description", label: "Description", type: "textarea" },
      { name: "icon", label: "Icon", type: "select", options: SERVICE_ICONS },
      { name: "startingPrice", label: "Starting price (₹)", type: "number", optional: true },
      { name: "isEnquiry", label: "Enquiry only", type: "switch", hint: "Opens the enquiry form instead of booking." },
      { name: "tripType", label: "Trip type to preselect", type: "select", options: tripOptions, showIf: (v) => !v.isEnquiry },
      { name: "isActive", label: "Active", type: "switch" },
      orderField,
    ],
  },
  testimonials: {
    singular: "review",
    title: (r) => `${r.name}, ${r.rating} star${r.rating === 1 ? "" : "s"}${r.isPending ? " (new, waiting for approval)" : ""}`,
    subtitle: (r) => `${r.message}${r.phone ? ` (Phone: ${r.phone})` : ""}`,
    toggles: [{ name: "isActive", label: "Show on website" }],
    defaults: { name: "", location: "", message: "", photo: "", rating: 5, isActive: true, order: 0 },
    fields: () => [
      { name: "name", label: "Customer name" }, { name: "location", label: "City", optional: true },
      { name: "photo", label: "Customer photo", type: "image", optional: true },
      { name: "message", label: "What they said", type: "textarea", rows: 4, hint: "Use real feedback, with the customer's permission." },
      { name: "rating", label: "Rating (1 to 5)", type: "number" }, orderField,
      { name: "isActive", label: "Show on website", type: "switch" },
    ],
  },
  faqs: {
    singular: "question",
    title: (r) => String(r.question), subtitle: (r) => String(r.answer),
    toggles: [{ name: "isActive", label: "Active" }],
    defaults: { question: "", answer: "", isActive: true, order: 0 },
    fields: () => [
      { name: "question", label: "Question", full: true }, { name: "answer", label: "Answer", type: "textarea", rows: 5 },
      { name: "isActive", label: "Active", type: "switch" }, orderField,
    ],
  },
  blog: {
    singular: "post", image: true,
    title: (r) => String(r.title),
    subtitle: (r) => [r.category, r.isPublished ? `Published ${formatDate(r.publishedAt as string | null)}` : "Draft"].filter(Boolean).join(", "),
    view: (r) => (r.isPublished ? postPath(String(r.slug)) : null),
    toggles: [{ name: "isPublished", label: "Published" }],
    defaults: { title: "", content: "", image: "", excerpt: "", category: "", author: "", keyword: "", isPublished: false },
    fields: () => [
      { name: "title", label: "Title", full: true },
      { name: "image", label: "Cover photo", type: "image", optional: true },
      { name: "content", label: "Post", type: "article" },
      { name: "excerpt", label: "Short summary", type: "textarea", rows: 2, optional: true, hint: "Shown in the blog list and in search results. Left empty, the start of the post is used." },
      {
        name: "keyword", label: "Search phrase", optional: true, full: true, placeholder: "Patiala to Shimla taxi",
        hint: (v) => {
          const phrase = String(v.keyword ?? "").trim();
          if (!phrase) return "What people would type into Google to find this post. The number of times you use it is counted here.";
          const n = countPhrase(`${v.title} ${plainText(String(v.content ?? ""))}`, phrase);
          return `Used ${n} time${n === 1 ? "" : "s"} in the title and post. ${n < 10 ? "Aim for about 10 in a full-length post, and only where it reads naturally." : "That is enough."}`;
        },
      },
      { name: "category", label: "Category", optional: true, placeholder: "Travel tips", hint: "Visitors can filter by category." },
      { name: "author", label: "Author", optional: true, hint: "Left empty, your company name is shown." },
      { name: "isPublished", label: "Published", type: "switch", full: true, hint: "Off: saved as a draft that only you can see." },
    ],
  },
  pricing: {
    singular: "pricing rule",
    title: (r) => String(r.name),
    subtitle: (r, refs) => {
      const scope = [
        r.vehicle ? (refs.vehicles?.find((v) => v.value === r.vehicle)?.label ?? "Deleted vehicle") : r.vehicleCategory || "All vehicles",
        r.tripType ? TRIP_LABELS[r.tripType as keyof typeof TRIP_LABELS] : "all trips",
        r.destination && `to ${refs.destinations?.find((d) => d.value === r.destination)?.label ?? "deleted destination"}`,
        r.fromCity && `from ${r.fromCity}`,
        r.includedHours && `${r.includedHours} h${r.includedKm ? ` / ${r.includedKm} km` : ""}`,
      ];
      return scope.filter(Boolean).join(", ");
    },
    toggles: [{ name: "isActive", label: "Active" }],
    defaults: { name: "", type: "per_km", amount: null, mode: "flat", vehicleCategory: "", vehicle: null, tripType: "", destination: null, fromCity: "", includedHours: null, includedKm: null, isActive: true },
    fields: (refs) => [
      { name: "type", label: "Rule type", type: "select", full: true, options: PRICING_TYPES.map((t) => ({ value: t, label: PRICING_META[t].label })) },
      { name: "name", label: "Name", full: true, placeholder: "SUV one-way rate", hint: "For extra charges, customers see this name on their fare." },
      { name: "mode", label: "Charge as", type: "select", options: [{ value: "flat", label: "Flat amount (₹)" }, { value: "percent", label: "Percentage of fare" }], showIf: isType("extra_charge") },
      { name: "amount", label: "Amount", type: "number" },
      { name: "destination", label: "Destination", type: "select", nullable: true, options: [{ value: "", label: "Choose a destination" }, ...(refs.destinations ?? [])], showIf: isType("fixed_destination") },
      { name: "fromCity", label: "Only when pickup is in", optional: true, showIf: isType("fixed_destination"), hint: "Leave empty to apply from anywhere." },
      { name: "includedHours", label: "Hours included", type: "number", showIf: isType("local_rental") },
      { name: "includedKm", label: "Km included", type: "number", optional: true, showIf: isType("local_rental") },
      { name: "tripType", label: "Trip type", type: "select", options: [{ value: "", label: "All trip types" }, ...tripOptions], showIf: (v) => !isType("local_rental", "extra_hour")(v) },
      { name: "vehicleCategory", label: "Vehicle category", type: "select", options: [{ value: "", label: "All categories" }, ...VEHICLE_CATEGORIES] },
      { name: "vehicle", label: "One specific vehicle", type: "select", nullable: true, optional: true, options: [{ value: "", label: "Any vehicle" }, ...(refs.vehicles ?? [])], hint: "Applies when the customer picks this exact vehicle." },
      { name: "isActive", label: "Active", type: "switch", full: true },
    ],
  },
};
