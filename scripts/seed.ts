import mongoose, { type Model } from "mongoose";
import { connectDB } from "../lib/mongodb";
import { DEFAULT_SETTINGS } from "../lib/settings-defaults";
import { Admin } from "../models/Admin";
import { BlogPost } from "../models/BlogPost";
import { Booking } from "../models/Booking";
import { Destination } from "../models/Destination";
import { FAQ } from "../models/FAQ";
import { Lead } from "../models/Lead";
import { Pricing } from "../models/Pricing";
import { RateLimit } from "../models/RateLimit";
import { Service } from "../models/Service";
import { Testimonial } from "../models/Testimonial";
import { Vehicle } from "../models/Vehicle";
import { WebsiteSettings } from "../models/WebsiteSettings";
import * as data from "./seed-data";

/** Adds sample content to EMPTY collections only. It never changes or deletes anything. */
async function main() {
  await connectDB();
  await Promise.all([Admin, BlogPost, Booking, Lead, RateLimit, Vehicle, Destination, Service, Pricing, Testimonial, FAQ, WebsiteSettings].map((m) => (m as Model<unknown>).createIndexes()));

  const fill = async (model: unknown, label: string, rows: unknown[]) => {
    const m = model as Model<unknown>;
    if (await m.estimatedDocumentCount()) return console.log(`- ${label}: already has data, skipped`);
    await m.create(rows as never);
    console.log(`+ ${label}: ${rows.length} added`);
  };
  await fill(Vehicle, "Vehicles", data.vehicles);
  await fill(Destination, "Destinations", data.destinations);
  await fill(Service, "Services", data.services);
  await fill(Testimonial, "Testimonials", data.testimonials);
  await fill(BlogPost, "Blog posts", data.posts.map((p) => ({ ...p, isPublished: true, publishedAt: new Date() })));
  await fill(FAQ, "FAQs", data.faqs);
  const places = await Destination.find().select("name").lean();
  const delhi = places.some((p) => p.name === "Delhi");
  await fill(Pricing, "Pricing rules", data.pricing((n) => places.find((p) => p.name === n)?._id ?? null).filter((r) => delhi || r.type !== "fixed_destination"));
  await fill(WebsiteSettings, "Settings", [{ key: "site", booking: { ...DEFAULT_SETTINGS.booking, baseCity: data.BASE_CITY } }]);
  await mongoose.disconnect();
}
main().catch((e) => { console.error(e.message ?? e); process.exit(1); });
