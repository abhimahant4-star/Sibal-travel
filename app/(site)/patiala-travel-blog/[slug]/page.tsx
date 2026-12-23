import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Article } from "@/components/shared/article";
import { BookingCta } from "@/components/shared/cta";
import { BrandIcon } from "@/components/shared/icons";
import { Photo } from "@/components/shared/photo";
import { PostCard } from "@/components/shared/post-card";
import { readingMinutes } from "@/lib/article";
import { getPost, getPosts, getSettings } from "@/lib/data";
import { JsonLd } from "@/components/shared/json-ld";
import { PATHS, postPath } from "@/lib/paths";
import { breadcrumbData, pageMetadata, SITE_URL as SITE } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPost((await params).slug);
  if (!p) return {};
  const meta = await pageMetadata(p.title, p.excerpt, postPath(p.slug), p.image, [p.keyword, p.category].filter(Boolean));
  return { ...meta, openGraph: { ...meta.openGraph, type: "article", publishedTime: p.publishedAt ?? undefined, modifiedTime: p.updatedAt } };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const [p, all, s] = await Promise.all([getPost(slug), getPosts(), getSettings()]);
  if (!p) notFound();
  const others = all.filter((x) => x._id !== p._id);
  const related = [...others.filter((x) => p.category && x.category === p.category), ...others.filter((x) => !p.category || x.category !== p.category)].slice(0, 3);
  const author = p.author || s.company.name;
  const url = `${SITE}/blog/${p.slug}`;
  const jsonLd = {
    "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.excerpt, url, datePublished: p.publishedAt, dateModified: p.updatedAt,
    mainEntityOfPage: url, publisher: { "@type": "Organization", name: s.company.name, logo: new URL(s.branding.logo, SITE).href }, ...(p.keyword && { keywords: p.keyword }),
    author: { "@type": p.author ? "Person" : "Organization", name: author }, ...(p.image && { image: new URL(p.image, SITE).href }),
  };
  return (
    <>
      <JsonLd data={jsonLd} />
      <JsonLd data={breadcrumbData([["Home", "/"], ["Blog", PATHS.blog], [p.title, postPath(p.slug)]])} />
      <article className="shell max-w-3xl py-10 sm:py-16">
        <Link href={PATHS.blog} className="tap inline-flex items-center gap-2 font-semibold text-brand hover:underline"><ArrowLeft className="size-4" aria-hidden />All posts</Link>
        <h1 className="mt-6 text-4xl leading-tight font-bold sm:text-5xl">{p.title}</h1>
        <p className="mt-4 text-slate">By {author} · {formatDate(p.publishedAt)} · {readingMinutes(p.content)} min read</p>
        {p.image && <div className="relative my-9 aspect-16/9 overflow-hidden rounded-3xl"><Photo src={p.image} alt={p.title} sizes="(min-width:768px) 720px, 100vw" priority /></div>}
        <div className={p.image ? "" : "mt-9"}><Article source={p.content} /></div>
        <a href={`https://wa.me/?text=${encodeURIComponent(`${p.title} ${url}`)}`} target="_blank" rel="noopener noreferrer" className="btn btn-outline mt-10"><BrandIcon name="whatsapp" />Share on WhatsApp</a>
      </article>
      {related.length > 0 && <section className="band bg-mist"><div className="shell"><h2 className="h2 mb-9">Keep reading</h2><div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{related.map((x) => <PostCard key={x._id} post={x} />)}</div></div></section>}
      <BookingCta settings={s} />
    </>
  );
}
