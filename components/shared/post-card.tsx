import Link from "next/link";
import type { BlogSummary } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { Photo } from "./photo";

export function PostCard({ post: p }: { post: BlogSummary }) {
  return (
    <article className="card group relative flex h-full flex-col transition-shadow duration-300 hover:shadow-lift">
      <div className="relative aspect-16/10 overflow-hidden"><Photo src={p.image} alt="" sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="transition-transform duration-500 group-hover:scale-105" /></div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-sm text-slate">{[p.category, formatDate(p.publishedAt), `${p.minutes} min read`].filter(Boolean).join(" · ")}</p>
        <h3 className="mt-2 text-xl leading-snug font-bold"><Link href={`/blog/${p.slug}`} className="after:absolute after:inset-0 group-hover:text-brand">{p.title}</Link></h3>
        <p className="mt-2 line-clamp-3 leading-relaxed text-slate">{p.excerpt}</p>
      </div>
    </article>
  );
}
