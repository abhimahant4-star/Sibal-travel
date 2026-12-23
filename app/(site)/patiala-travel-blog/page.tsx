import { Search } from "lucide-react";
import Link from "next/link";
import { BookingCta } from "@/components/shared/cta";
import { Guide } from "@/components/shared/guide";
import { PageHero } from "@/components/shared/page-hero";
import { Pagination } from "@/components/shared/pagination";
import { PostCard } from "@/components/shared/post-card";
import { EmptyState } from "@/components/shared/states";
import { getDestinations, getPosts, getSettings } from "@/lib/data";
import { PATHS } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { blogGuide, cityOf } from "@/lib/seo-copy";
import { cn } from "@/lib/utils";

export const generateMetadata = async () => {
  const c = cityOf(await getSettings());
  return pageMetadata(`Travel Blog: Road Trips from ${c}`, `Route guides, travel tips and ideas for road trips from ${c} to the hills, temples and cities of North India.`, PATHS.blog, undefined, [`road trips from ${c}`, `places to visit near ${c}`, `weekend trips from ${c}`]);
};
const PER_PAGE = 9;

export default async function Blog({ searchParams }: { searchParams: Promise<{ q?: string; category?: string; page?: string }> }) {
  const [s, all, params, routes] = await Promise.all([getSettings(), getPosts(), searchParams, getDestinations()]);
  const city = cityOf(s);
  const categories = [...new Set(all.map((p) => p.category).filter(Boolean))].sort();
  const category = categories.find((c) => c === params.category);
  const q = String(params.q ?? "").trim().slice(0, 60);
  const found = all.filter((p) => (!category || p.category === category) && (!q || `${p.title} ${p.excerpt} ${p.category}`.toLowerCase().includes(q.toLowerCase())));
  const pages = Math.max(1, Math.ceil(found.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number.parseInt(String(params.page)) || 1));
  const pill = (on: boolean) => cn("rounded-full border px-4 py-2 font-semibold transition-colors", on ? "border-brand bg-brand text-white" : "border-line hover:border-brand hover:text-brand");
  return (
    <>
      <PageHero title={`Travel blog: road trips from ${city}`} text="Route guides, practical tips and ideas for your next trip." trail={[["Blog", PATHS.blog]]} image="/cars/mountain-traffic.webp">
        {all.length > 0 && (
          <form action={PATHS.blog} role="search" className="mt-8 flex max-w-lg gap-2 rounded-full bg-white p-1.5">
            <label htmlFor="blog-q" className="sr-only">Search the blog</label>
            <input id="blog-q" name="q" type="search" defaultValue={q} placeholder="Search posts" className="min-w-0 flex-1 rounded-full px-4 text-ink placeholder:text-slate" />
            <button className="btn btn-primary shrink-0 max-sm:px-4"><Search className="size-4" aria-hidden /><span className="max-sm:sr-only">Search</span></button>
          </form>
        )}
      </PageHero>
      <section className="band">
        <div className="shell">
          {categories.length > 1 && (
            <nav aria-label="Categories" className="mb-9 flex flex-wrap gap-2">
              <Link href={PATHS.blog} scroll={false} className={pill(!category)} aria-current={!category ? "page" : undefined}>All posts</Link>
              {categories.map((c) => <Link key={c} scroll={false} href={`${PATHS.blog}?category=${encodeURIComponent(c)}`} className={pill(category === c)} aria-current={category === c ? "page" : undefined}>{c}</Link>)}
            </nav>
          )}
          <h2 className="h2 mb-8">{q ? `Results for “${q}”` : category ?? "Latest posts"}</h2>
          {found.length ? (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{found.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((p, i) => <PostCard key={p._id} post={p} wide={i === 0 && page === 1} />)}</div>
              <Pagination page={page} pages={pages} params={{ q, category }} path={PATHS.blog} />
            </>
          ) : all.length ? <EmptyState title="No posts match your search"><Link href={PATHS.blog} className="btn btn-outline">Show all posts</Link></EmptyState>
            : <EmptyState title="The first post is on its way" text="We are writing travel guides and tips. Please check back soon."><Link href={PATHS.destinations} className="btn btn-primary">See destinations</Link></EmptyState>}
        </div>
      </section>
      <Guide guide={blogGuide(s, routes)} tinted />
      <BookingCta settings={s} />
    </>
  );
}
