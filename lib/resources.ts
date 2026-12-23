import "server-only";
import type { Model } from "mongoose";
import type { ZodType } from "zod";
import { BlogPost } from "@/models/BlogPost";
import { Destination } from "@/models/Destination";
import { FAQ } from "@/models/FAQ";
import { Media } from "@/models/Media";
import { Pricing } from "@/models/Pricing";
import { Service } from "@/models/Service";
import { Testimonial } from "@/models/Testimonial";
import { Vehicle } from "@/models/Vehicle";
import { ApiError } from "./api";
import { plainText } from "./article";
import { slugify } from "./utils";
import { resourceSchemas } from "./validations";

type Row = Record<string, unknown>;
const as = (m: unknown) => m as Model<Row>;

/** Everything the shared content API can manage. `ownerOnly` covers prices. */
export const resources: Record<string, { model: Model<Row>; schema: ZodType<Row>; label: string; ownerOnly?: boolean }> = {
  vehicles: { model: as(Vehicle), schema: resourceSchemas.vehicles, label: "Vehicle" },
  destinations: { model: as(Destination), schema: resourceSchemas.destinations, label: "Route" },
  services: { model: as(Service), schema: resourceSchemas.services, label: "Service" },
  testimonials: { model: as(Testimonial), schema: resourceSchemas.testimonials, label: "Review" },
  faqs: { model: as(FAQ), schema: resourceSchemas.faqs, label: "FAQ" },
  blog: { model: as(BlogPost), schema: resourceSchemas.blog, label: "Post" },
  pricing: { model: as(Pricing), schema: resourceSchemas.pricing, label: "Pricing rule", ownerOnly: true },
};

export function getResource(name: string) {
  if (!Object.hasOwn(resources, name)) throw new ApiError(404, "Not found");
  return resources[name];
}

const shorten = (s: string) => (s.length <= 160 ? s : `${s.slice(0, 160).replace(/\s+\S*$/, "")}…`);

/** Cross-document checks that a schema cannot do on its own. */
export async function prepare(name: string, data: Row, id?: string): Promise<Row> {
  if (name === "destinations") {
    const slug = slugify(String(data.name));
    if (!slug) throw new ApiError(422, "Please check the highlighted fields", { errors: { name: "Use letters or numbers" } });
    if (await Destination.exists({ slug, ...(id && { _id: { $ne: id } }) }))
      throw new ApiError(422, "This route already exists", { errors: { name: "Already added" } });
    return { ...data, slug };
  }
  if (name === "blog") {
    const excerpt = data.excerpt || shorten(plainText(String(data.content)));
    if (id) return { ...data, excerpt };
    const base = slugify(String(data.title)).slice(0, 80).replace(/-$/, "") || "post";
    let slug = base;
    for (let n = 2; await BlogPost.exists({ slug }); n++) slug = `${base}-${n}`;
    return { ...data, excerpt, slug };
  }
  if (name === "pricing") {
    if (data.vehicle && !(await Vehicle.exists({ _id: data.vehicle })))
      throw new ApiError(422, "That vehicle no longer exists", { errors: { vehicle: "Choose another vehicle" } });
    if (data.destination && !(await Destination.exists({ _id: data.destination })))
      throw new ApiError(422, "That destination no longer exists", { errors: { destination: "Choose another destination" } });
  }
  return data;
}

/** A price must not silently stop applying because the thing it points at was deleted. */
export async function assertDeletable(name: string, id: string) {
  const field = name === "vehicles" ? "vehicle" : name === "destinations" ? "destination" : null;
  if (!field) return;
  const count = await Pricing.countDocuments({ [field]: id });
  if (count) throw new ApiError(409, `${count} pricing rule${count > 1 ? "s use" : " uses"} this ${field}. Delete or change ${count > 1 ? "them" : "it"} in Pricing first.`);
}

/** The photo saved with a review, read before a change so it can be cleaned up after. */
export async function reviewPhoto(name: string, id: string) {
  return name === "testimonials" ? ((await Testimonial.findById(id).select("photo").lean())?.photo ?? "") : "";
}

/** Deletes an uploaded customer photo once no review uses it. */
export async function dropUnusedPhoto(photo: string) {
  const id = photo.match(/^\/api\/media\/([a-f\d]{24})$/i)?.[1];
  if (id && !(await Testimonial.exists({ photo }))) await Media.deleteOne({ _id: id });
}

/**
 * Posts record when they first go live; hiding and showing one again keeps that date.
 * A review stops waiting for approval once an admin has changed it.
 */
export async function afterSave(name: string, id: string) {
  if (name === "testimonials") await Testimonial.updateOne({ _id: id }, { $set: { isPending: false } });
  if (name === "blog") await BlogPost.updateOne({ _id: id, isPublished: true, publishedAt: null }, { $set: { publishedAt: new Date() } });
}
