import { cn } from "@/lib/utils";

/** A roadside kilometre stone, like the green-topped ones on state highways. */
export function Milestone({ place, km, className }: { place: string; km: number; className?: string }) {
  return (
    <span className={cn("flex w-26 shrink-0 flex-col overflow-hidden rounded-t-[3.25rem] rounded-b-md bg-white text-center text-ink shadow-lift", className)}>
      <span className="h-8 bg-linear-to-b from-glow to-leaf" aria-hidden />
      <span className="px-1 pt-2 pb-2.5">
        <span className="block truncate font-display text-sm font-bold lg:max-xl:text-xs">{place}</span>
        <span className="block font-display text-xl leading-tight font-extrabold tabular-nums">{km}<span className="ml-0.5 text-xs font-semibold text-slate"> km</span></span>
      </span>
    </span>
  );
}
