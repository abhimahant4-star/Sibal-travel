import type { Metadata } from "next";
import { getSettings } from "./data";
import type { Question } from "./seo-copy";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** Search results cut descriptions at about 160 characters, so end on a whole word before that. */
const clip = (text: string, max = 160) => (text.length <= max ? text : `${text.slice(0, max - 1).replace(/\s+\S*$/, "").replace(/[,;:.]$/, "")}…`);

export async function pageMetadata(title: string | null, description: string | null, path: string, image?: string, keywords?: string[]): Promise<Metadata> {
  const s = await getSettings();
  const branded = `${title} | ${s.company.name}`;
  // Search results cut long titles, so the company name goes first when there is no room.
  const fullTitle = !title ? s.website.seoTitle : branded.length > 65 ? title : branded;
  const desc = clip(description || s.website.seoDescription);
  const picture = image || s.hero.image;
  return {
    title: fullTitle,
    description: desc,
    ...(keywords?.length && { keywords }),
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: s.company.name, title: fullTitle, description: desc, url: path, locale: "en_IN", images: picture ? [picture] : [] },
    twitter: { card: "summary_large_image", title: fullTitle, description: desc, images: picture ? [picture] : [] },
  };
}

/** Structured data for search engines. */
export const breadcrumbData = (crumbs: [label: string, path: string][]) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: crumbs.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE_URL + path })),
});
export const faqData = (faqs: Question[]) => ({
  "@context": "https://schema.org", "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
});
