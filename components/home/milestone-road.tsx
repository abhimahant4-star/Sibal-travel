import Link from "next/link";
import { Milestone } from "@/components/shared/milestone";
import { routePath } from "@/lib/paths";
import type { Destination } from "@/lib/types";

/** Kilometre stones along a road, nearest place first. Scrolls sideways where they do not all fit. */
export function MilestoneRoad({ routes, from }: { routes: Destination[]; from: string }) {
  const known = routes.filter((d) => d.distanceKm);
  const stones = [...known.filter((d) => d.isPopular), ...known.filter((d) => !d.isPopular)].slice(0, 9).sort((a, b) => a.distanceKm! - b.distanceKm!);
  if (!stones.length) return null;
  return (
    <nav aria-label={`Distances from ${from}`} className="relative">
      <div className="overflow-x-auto [scrollbar-width:none]">
        <ul className="flex w-max items-end gap-4 px-4 pt-2 sm:px-6 lg:px-8 lg:mx-auto lg:w-full lg:max-w-7xl lg:pr-24 min-[1500px]:pr-8 lg:justify-between lg:gap-1">
          {stones.map((d) => (
            <li key={d._id} className="shrink-0"><Link href={routePath(d.slug)} className="block origin-bottom rounded-t-[3.25rem] transition-transform duration-200 hover:-translate-y-1.5"><Milestone place={d.name} km={d.distanceKm!} className="lg:max-xl:w-24" /></Link></li>
          ))}
        </ul>
      </div>
      <div className="grid h-9 place-items-center bg-[#141c18]" aria-hidden><div className="w-full border-t-3 border-dashed border-sun" /></div>
    </nav>
  );
}
