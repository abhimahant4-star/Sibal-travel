import type { MetadataRoute } from "next";
import { getDestinations, getPosts } from "@/lib/data";
import { PATHS, postPath, routePath } from "@/lib/paths";
const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [destinations, posts] = await Promise.all([getDestinations(), getPosts()]);
  return [
    ...["", PATHS.about, PATHS.services, PATHS.fleet, PATHS.destinations, PATHS.blog, PATHS.reviews, PATHS.contact, PATHS.booking].map((p) => ({ url: base + p, changeFrequency: "weekly" as const, priority: p ? 0.8 : 1 })),
    ...destinations.map((d) => ({ url: `${base}${routePath(d.slug)}`, lastModified: d.updatedAt, priority: 0.6 })),
    ...posts.map((p) => ({ url: `${base}${postPath(p.slug)}`, lastModified: p.updatedAt, priority: 0.6 })),
  ];
}
