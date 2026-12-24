import { FaqList } from "@/components/home/faq-list";
import { faqData } from "@/lib/seo";
import type { Guide as GuideCopy } from "@/lib/seo-copy";
import { cn } from "@/lib/utils";
import { JsonLd } from "./json-ld";

export const GuideSections = ({ guide }: { guide: GuideCopy }) => (
  <div className="grid gap-5 sm:grid-cols-2">
    {guide.sections.map((x) => (
      <div key={x.title} className="rounded-2xl border border-line border-t-4 border-t-leaf bg-white p-5 shadow-card sm:p-6">
        <h3 className="text-xl font-bold">{x.title}</h3>
        <p className="mt-2 leading-relaxed text-slate">{x.text}</p>
      </div>
    ))}
  </div>
);

/** Helpful text about the page's subject, then its questions. This is what search engines read most. */
export function Guide({ guide: g, tinted, faqsOnly }: { guide: GuideCopy; tinted?: boolean; faqsOnly?: boolean }) {
  return (
    <>
      {!faqsOnly && <section className={cn("band", tinted && "bg-mist")}>
        <div className="shell grid gap-10 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="h2">{g.title}</h2>
            <p className="mt-4 text-lg leading-relaxed text-slate">{g.intro}</p>
          </div>
          <GuideSections guide={g} />
        </div>
      </section>}
      {g.faqs.length > 0 && (
        <section className={cn("band", !tinted && "bg-mist")}>
          <JsonLd data={faqData(g.faqs)} />
          <div className="shell grid gap-8 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
            <h2 className="h2">Common questions</h2>
            <FaqList faqs={g.faqs} />
          </div>
        </section>
      )}
    </>
  );
}
