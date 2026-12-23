import { Search } from "lucide-react";
import Link from "next/link";
import { BookingCta } from "@/components/shared/cta";
import { PageHero } from "@/components/shared/page-hero";
import { Pagination } from "@/components/shared/pagination";
import { PostCard } from "@/components/shared/post-card";
import { EmptyState } from "@/components/shared/states";
import { getPosts, getSettings } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { unsplash } from "@/lib/settings-defaults";
import { cn } from "@/lib/utils";

export const generateMetadata = () => pageMetadata("Travel Blog", "Route guides, travel tips and ideas for your next trip by road.", "/blog");
const PER_PAGE = 9;

export default async function Blog({ searchParams }: { searchParams: Promise<{ q?: string; category?: string; page?: string }> }) {
  const [s, all, params] = await Promise.all([getSettings(), getPosts(), searchParams]);
  const categories = [...new Set(all.map((p) => p.category).filter(Boolean))].sort();
  const category = categories.find((c) => c === params.category);
  const q = String(params.q ?? "").trim().slice(0, 60);
  const found = all.filter((p) => (!category || p.category === category) && (!q || `${p.title} ${p.excerpt} ${p.category}`.toLowerCase().includes(q.toLowerCase())));
  const pages = Math.max(1, Math.ceil(found.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number.parseInt(String(params.page)) || 1));
  const pill = (on: boolean) => cn("rounded-full border px-4 py-2 font-semibold transition-colors", on ? "border-brand bg-brand text-white" : "border-line hover:border-brand hover:text-brand");
  return (
    <>
      <PageHero title="Travel blog" text="Route guides, practical tips and ideas for your next trip." image={unsplash("1500530855697-b586d89ba3ee", 2000)}>
        {all.length > 0 && (
          <form action="/blog" role="search" className="mt-8 flex max-w-lg gap-2 rounded-full bg-white p-1.5">
            <label htmlFor="blog-q" className="sr-only">Search the blog</label>
            <input id="blog-q" name="q" type="search" defaultValue={q} placeholder="Search posts" className="min-w-0 flex-1 rounded-full px-4 text-ink placeholder:text-slate" />
            <button className="btn btn-primary"><Search className="size-4" aria-hidden />Search</button>
          </form>
        )}
      </PageHero>
      <section className="band">
        <div className="shell">
          {categories.length > 1 && (
            <nav aria-label="Categories" className="mb-9 flex flex-wrap gap-2">
              <Link href="/blog" scroll={false} className={pill(!category)} aria-current={!category ? "page" : undefined}>All posts</Link>
              {categories.map((c) => <Link key={c} scroll={false} href={`/blog?category=${encodeURIComponent(c)}`} className={pill(category === c)} aria-current={category === c ? "page" : undefined}>{c}</Link>)}
            </nav>
          )}
          <h2 className="sr-only">{q ? `Results for ${q}` : "Posts"}</h2>
          {found.length ? (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{found.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((p) => <PostCard key={p._id} post={p} />)}</div>
              <Pagination page={page} pages={pages} params={{ q, category }} path="/blog" />
            </>
          ) : all.length ? <EmptyState title="No posts match your search"><Link href="/blog" className="btn btn-outline">Show all posts</Link></EmptyState>
            : <EmptyState title="The first post is on its way" text="We are writing travel guides and tips. Please check back soon."><Link href="/destinations" className="btn btn-primary">See destinations</Link></EmptyState>}
        </div>
      </section>
      <BookingCta settings={s} />
    </>
  );
}
