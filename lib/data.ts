import "server-only";
import { unstable_cache } from "next/cache";
import { connection } from "next/server";
import { cache } from "react";
import { BlogPost as BlogModel } from "@/models/BlogPost";
import { Destination as DestinationModel } from "@/models/Destination";
import { FAQ } from "@/models/FAQ";
import { Pricing } from "@/models/Pricing";
import { Service as ServiceModel } from "@/models/Service";
import { Testimonial as TestimonialModel } from "@/models/Testimonial";
import { Vehicle as VehicleModel } from "@/models/Vehicle";
import { WebsiteSettings } from "@/models/WebsiteSettings";
import { readingMinutes } from "./article";
import { connectDB } from "./mongodb";
import { DEFAULT_SETTINGS } from "./settings-defaults";
import type { BlogPost, BlogSummary, Destination, Faq, PricingRule, Service, SiteSettings, PublicTestimonial, Vehicle } from "./types";
import { serialize } from "./utils";

/** Read straight from the database, for the admin panel and fare calculations. */
export async function readSettings(): Promise<SiteSettings> {
  await connectDB();
  const doc = serialize<Partial<SiteSettings> | null>(await WebsiteSettings.findOne({ key: "site" }).lean());
  const merged = {} as Record<string, unknown>;
  for (const [key, defaults] of Object.entries(DEFAULT_SETTINGS))
    merged[key] = { ...defaults, ...(doc?.[key as keyof SiteSettings] ?? {}) };
  return merged as SiteSettings;
}

/**
 * Public content: cached and cleared by refreshSite() after an admin saves.
 * connection() keeps pages request-time, so a build never needs the database.
 */
function content<T>(name: string, load: () => Promise<T>) {
  const cached = unstable_cache(load, [name], { tags: ["site"], revalidate: 300 });
  return cache(async () => {
    await connection();
    return cached();
  });
}
const byOrder = { order: 1, createdAt: 1 } as const;

export const getSettings = content("settings", readSettings);
export const getVehicles = content("vehicles", async () => {
  await connectDB();
  return serialize<Vehicle[]>(await VehicleModel.find({ isActive: true }).sort(byOrder).lean());
});
export const getDestinations = content("destinations", async () => {
  await connectDB();
  const rows = serialize<Destination[]>(await DestinationModel.find({ isPublished: true }).sort(byOrder).lean());
  // Records saved before routes had these details.
  return rows.map((d) => ({ ...d, places: d.places ?? [], travelTime: d.travelTime ?? "", bestTime: d.bestTime ?? "", imageCredit: d.imageCredit ?? "" }));
});
export const getPricingRules = content("pricing-rules", async () => {
  await connectDB();
  return serialize<PricingRule[]>(await Pricing.find({ isActive: true }).lean());
});
export const getServices = content("services", async () => {
  await connectDB();
  return serialize<Service[]>(await ServiceModel.find({ isActive: true }).sort(byOrder).lean());
});
export const getTestimonials = content("testimonials", async () => {
  await connectDB();
  return serialize<PublicTestimonial[]>(await TestimonialModel.find({ isActive: true }).select("-phone -isPending").sort({ order: 1, createdAt: -1 }).lean());
});
export const getFaqs = content("faqs", async () => {
  await connectDB();
  return serialize<Faq[]>(await FAQ.find({ isActive: true }).sort(byOrder).lean());
});
export const getPosts = content("posts", async () => {
  await connectDB();
  const posts = serialize<BlogPost[]>(await BlogModel.find({ isPublished: true }).sort({ publishedAt: -1 }).lean());
  return posts.map(({ content: body, ...post }): BlogSummary => ({ ...post, minutes: readingMinutes(body) }));
});
export const getPost = cache(async (slug: string) => {
  await connectDB();
  return serialize<BlogPost | null>(await BlogModel.findOne({ slug, isPublished: true }).lean());
});
