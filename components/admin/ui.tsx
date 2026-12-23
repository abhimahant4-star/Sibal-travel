import { BOOKING_STATUS_LABELS, LEAD_STATUS_LABELS, type BookingStatus, type LeadStatus } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function PageHead({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>{text && <p className="mt-1 max-w-2xl text-slate">{text}</p>}</div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

const TONE: Record<string, string> = {
  new: "bg-[#fff1cc] text-[#6b4a00]", pending: "bg-[#e3ecfb] text-[#1d4a8c]", confirmed: "bg-mint text-brand", completed: "bg-brand text-white",
  cancelled: "bg-danger/10 text-danger", contacted: "bg-[#e3ecfb] text-[#1d4a8c]", interested: "bg-mint text-brand", converted: "bg-brand text-white", not_interested: "bg-[#e9edeb] text-slate",
};
export function StatusBadge({ status }: { status: BookingStatus | LeadStatus }) {
  const label = status in BOOKING_STATUS_LABELS ? BOOKING_STATUS_LABELS[status as BookingStatus] : LEAD_STATUS_LABELS[status as LeadStatus];
  return <span className={cn("inline-block rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap", TONE[status])}>{status === "new" ? "New" : label}</span>;
}

/** On phones each row becomes a card, using the data-label on each cell. */
export const tableClass = {
  table: "w-full text-left max-md:block [&_th]:px-4 [&_th]:py-3 [&_th]:text-sm [&_th]:font-semibold [&_th]:text-slate [&_td]:px-4 [&_td]:py-3 max-md:[&_td]:flex max-md:[&_td]:justify-between max-md:[&_td]:gap-4 max-md:[&_td]:py-1.5 max-md:[&_td[data-label]]:before:shrink-0 max-md:[&_td[data-label]]:before:text-sm max-md:[&_td[data-label]]:before:text-slate max-md:[&_td[data-label]]:before:content-[attr(data-label)]",
  head: "border-b border-line bg-mist max-md:hidden",
  body: "divide-y divide-line max-md:block",
  row: "hover:bg-mist/60 max-md:block max-md:py-3",
};
