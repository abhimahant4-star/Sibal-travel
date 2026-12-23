import { Plus } from "lucide-react";
import type { Question } from "@/lib/seo-copy";

export function FaqList({ faqs }: { faqs: Question[] }) {
  return (
    <div className="space-y-3">
      {faqs.map((f, i) => (
        <details key={f.question} open={i === 0} className="group rounded-2xl border border-line bg-white px-5 transition-colors open:border-leaf/60 hover:border-leaf/60">
          <summary className="flex list-none items-center justify-between gap-4 py-4.5 text-lg font-semibold hover:text-brand [&::-webkit-details-marker]:hidden">
            {f.question}
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-mint text-brand transition-transform duration-200 group-open:rotate-45"><Plus className="size-4.5" aria-hidden /></span>
          </summary>
          <p className="max-w-prose pb-5 leading-relaxed whitespace-pre-line text-slate">{f.answer}</p>
        </details>
      ))}
    </div>
  );
}
