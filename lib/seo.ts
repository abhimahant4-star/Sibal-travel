import type { Metadata } from "next";
import { getSettings } from "./data";

export async function pageMetadata(title: string | null, description: string | null, path: string, image?: string): Promise<Metadata> {
  const s = await getSettings();
  const fullTitle = title ? `${title} | ${s.company.name}` : s.website.seoTitle;
  const desc = description || s.website.seoDescription;
  const picture = image || s.hero.image;
  return {
    title: fullTitle,
    description: desc,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: s.company.name, title: fullTitle, description: desc, url: path, locale: "en_IN", images: picture ? [picture] : [] },
    twitter: { card: "summary_large_image", title: fullTitle, description: desc },
  };
}
