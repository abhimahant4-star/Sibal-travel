import Link from "next/link";
import { postPath } from "@/lib/paths";
import type { BlogSummary } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";
import { Photo } from "./photo";

/** `wide` gives the newest post a full row, with its photo beside the text. */
export function PostCard({ post: p, wide }: { post: BlogSummary; wide?: boolean }) {
  return (
    <article className={cn("card card-lift group relative flex h-full flex-col", wide && "sm:col-span-2 md:grid md:grid-cols-2 lg:col-span-3")}>
      <div className={cn("relative aspect-16/10 overflow-hidden", wide && "md:aspect-auto md:min-h-80")}><Photo src={p.image} alt={p.title} sizes={wide ? "(min-width:768px) 50vw, 100vw" : "(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"} className="transition-transform duration-500 group-hover:scale-105" /></div>
      <div className={cn("flex flex-1 flex-col p-5", wide && "md:justify-center md:p-10")}>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-slate">{p.category && <span className="rounded-full bg-mint px-2.5 py-1 font-semibold text-brand">{p.category}</span>}<span>{formatDate(p.publishedAt)}, {p.minutes} min read</span></p>
        <h3 className={cn("mt-2 text-xl leading-snug font-bold", wide && "md:text-3xl")}><Link href={postPath(p.slug)} className="after:absolute after:inset-0 group-hover:text-brand">{p.title}</Link></h3>
        <p className={cn("mt-2 line-clamp-3 leading-relaxed text-slate", wide && "md:text-lg")}>{p.excerpt}</p>
      </div>
    </article>
  );
}
