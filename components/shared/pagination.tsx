import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** Links that keep the current filters and change only the page. */
export function Pagination({ page, pages, params, path }: { page: number; pages: number; params: Record<string, string | undefined>; path: string }) {
  if (pages <= 1) return null;
  const href = (p: number) => {
    const q = new URLSearchParams(Object.entries(params).filter((e): e is [string, string] => Boolean(e[1])));
    if (p > 1) q.set("page", String(p));
    else q.delete("page");
    return q.size ? `${path}?${q}` : path;
  };
  return (
    <nav aria-label="Pages" className="mt-8 flex items-center justify-center gap-4">
      {page > 1 ? <Link className="btn btn-outline btn-sm" href={href(page - 1)}><ChevronLeft className="size-4" aria-hidden />Previous</Link> : null}
      <span className="text-sm text-slate tabular-nums">Page {page} of {pages}</span>
      {page < pages ? <Link className="btn btn-outline btn-sm" href={href(page + 1)}>Next<ChevronRight className="size-4" aria-hidden /></Link> : null}
    </nav>
  );
}
