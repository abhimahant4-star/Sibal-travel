"use client";

import { useState } from "react";
import { formatINR } from "@/lib/utils";

type Point = { label: string; full: string; value: number };

/** A round axis maximum with an even midpoint. */
function niceMax(n: number) {
  if (n <= 4) return 4;
  const p = 10 ** Math.floor(Math.log10(n));
  return [1, 2, 4, 6, 8, 10].map((m) => m * p).find((m) => m >= n)!;
}

export function BarChart({ title, note, data, money, every = 1 }: { title: string; note: string; data: Point[]; money?: boolean; every?: number }) {
  const [active, setActive] = useState<number | null>(null);
  const fmt = (n: number) => (money ? formatINR(n) : String(n));
  const max = niceMax(Math.max(money ? 1000 : 4, ...data.map((d) => d.value)));
  const total = data.reduce((s, d) => s + d.value, 0);
  const hit = active === null ? null : data[active];
  return (
    <section className="card p-5" aria-label={title}>
      <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 className="text-lg font-bold">{title}</h2><p className="font-display text-xl font-bold tabular-nums">{fmt(total)}</p></div>
      <p className="text-sm text-slate">{note}</p>
      <div className="mt-6 grid grid-cols-[auto_1fr] gap-x-3">
        <div className="flex h-44 flex-col justify-between text-right text-xs text-slate tabular-nums" aria-hidden>{[max, max / 2, 0].map((t) => <span key={t} className="-my-2">{fmt(t)}</span>)}</div>
        <div className="relative h-44" onMouseLeave={() => setActive(null)}>
          {[0, 50, 100].map((t) => <span key={t} aria-hidden className="absolute inset-x-0 border-t border-line" style={{ top: `${t}%` }} />)}
          <div className="absolute inset-0 flex">
            {data.map((d, i) => (
              <div key={d.full} className="flex h-full flex-1 items-end justify-center px-px" onMouseEnter={() => setActive(i)} onClick={() => setActive(i)}>
                <span className="w-full max-w-6 rounded-t-sm bg-brand transition-colors" style={{ height: `${(d.value / max) * 100}%`, minHeight: d.value ? 3 : 0, background: active === i ? "var(--color-leaf)" : undefined }} />
              </div>
            ))}
          </div>
          {hit && active !== null && (
            <div className="pointer-events-none absolute -top-3 z-10 -translate-y-full rounded-lg bg-ink px-3 py-2 text-sm whitespace-nowrap text-white" style={{ left: `${((active + 0.5) / data.length) * 100}%`, transform: `translate(-${(active / Math.max(1, data.length - 1)) * 100}%, -40%)` }}>
              <strong className="tabular-nums">{fmt(hit.value)}</strong> <span className="text-white/80">{hit.full}</span>
            </div>
          )}
        </div>
        <span />
        <div className="mt-2 flex text-xs text-slate" aria-hidden>{data.map((d, i) => <span key={d.full} className="flex-1 overflow-visible text-center whitespace-nowrap">{(data.length - 1 - i) % every === 0 ? d.label : ""}</span>)}</div>
      </div>
      <details className="mt-4 text-sm"><summary className="py-3 font-semibold text-brand">View as table</summary>
        <div className="mt-2 max-h-56 overflow-y-auto"><table className="w-full"><tbody className="divide-y divide-line">{data.map((d) => <tr key={d.full}><th scope="row" className="py-1.5 text-left font-normal">{d.full}</th><td className="py-1.5 text-right tabular-nums">{fmt(d.value)}</td></tr>)}</tbody></table></div>
      </details>
    </section>
  );
}
