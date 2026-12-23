import { Plus } from "lucide-react";
import type { Faq } from "@/lib/types";

export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {faqs.map((f) => (
        <details key={f._id} className="group">
          <summary className="flex list-none items-center justify-between gap-4 py-5 text-lg font-semibold hover:text-brand [&::-webkit-details-marker]:hidden">
            {f.question}<Plus className="size-5 shrink-0 text-leaf transition-transform duration-200 group-open:rotate-45" aria-hidden />
          </summary>
          <p className="max-w-prose pb-6 leading-relaxed whitespace-pre-line text-slate">{f.answer}</p>
        </details>
      ))}
    </div>
  );
}
