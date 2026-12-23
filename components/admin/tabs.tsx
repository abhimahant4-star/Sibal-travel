import Link from "next/link";
import { cn } from "@/lib/utils";

/** Tabs as links, so each one has its own address and loads only its own data. */
export function Tabs({ path, tabs, current }: { path: string; tabs: readonly (readonly [string, string])[]; current: string }) {
  return (
    <nav aria-label="Sections" className="mb-6 flex gap-1 overflow-x-auto border-b border-line">
      {tabs.map(([key, label]) => (
        <Link key={key} href={`${path}?tab=${key}`} aria-current={key === current ? "page" : undefined}
          className={cn("-mb-px border-b-3 px-4 py-2.5 font-semibold whitespace-nowrap max-lg:min-h-11", key === current ? "border-brand text-brand" : "border-transparent text-slate hover:text-ink")}>{label}</Link>
      ))}
    </nav>
  );
}
