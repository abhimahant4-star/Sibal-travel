import { parseArticle, type Inline } from "@/lib/article";
import { Photo } from "./photo";

const Text = ({ parts }: { parts: Inline[] }) =>
  parts.map((p, i) =>
    p.bold ? <strong key={i} className="font-semibold text-ink">{p.text}</strong>
      : p.italic ? <em key={i}>{p.text}</em>
      : p.href ? <a key={i} href={p.href} className="font-semibold text-brand underline" {...(/^https?:/i.test(p.href) && { target: "_blank", rel: "noopener noreferrer" })}>{p.text}</a>
      : <span key={i}>{p.text}</span>,
  );

export function Article({ source }: { source: string }) {
  return (
    <div className="space-y-5 text-lg leading-relaxed wrap-anywhere text-[#3b4a42]">
      {parseArticle(source).map((b, i) => {
        switch (b.type) {
          case "h2": return <h2 key={i} className="pt-5 text-2xl font-bold text-ink sm:text-3xl"><Text parts={b.content} /></h2>;
          case "h3": return <h3 key={i} className="pt-3 text-xl font-bold text-ink"><Text parts={b.content} /></h3>;
          case "p": return <p key={i} className="whitespace-pre-line"><Text parts={b.content} /></p>;
          case "quote": return <blockquote key={i} className="rounded-2xl bg-mint px-6 py-5 font-medium text-brand"><Text parts={b.content} /></blockquote>;
          case "ul": return <ul key={i} className="list-disc space-y-2 pl-6 marker:text-leaf">{b.items.map((x, n) => <li key={n}><Text parts={x} /></li>)}</ul>;
          case "ol": return <ol key={i} className="list-decimal space-y-2 pl-6 marker:font-semibold marker:text-brand">{b.items.map((x, n) => <li key={n}><Text parts={x} /></li>)}</ol>;
          case "image": return (
            <figure key={i} className="py-2">
              <div className="relative aspect-3/2 overflow-hidden rounded-2xl"><Photo src={b.src} alt={b.alt} sizes="(min-width:1024px) 720px, 100vw" /></div>
              {b.alt && <figcaption className="mt-2 text-center text-base text-slate">{b.alt}</figcaption>}
            </figure>
          );
        }
      })}
    </div>
  );
}
