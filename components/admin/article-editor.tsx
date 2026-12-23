"use client";

import { Bold, Heading2, Heading3, ImageUp, Italic, Link2, List, ListOrdered, Loader2, Quote, type LucideIcon } from "lucide-react";
import { useRef, useState } from "react";
import { Article } from "@/components/shared/article";
import { uploadImage } from "@/lib/upload";
import { cn } from "@/lib/utils";
import { toastError } from "./toast";

type Tool = { label: string; Icon: LucideIcon; lines?: (i: number) => string; wrap?: [before: string, after: string, sample: string] };
const TOOLS: Tool[] = [
  { label: "Heading", Icon: Heading2, lines: () => "## " },
  { label: "Small heading", Icon: Heading3, lines: () => "### " },
  { label: "Bold", Icon: Bold, wrap: ["**", "**", "bold text"] },
  { label: "Italic", Icon: Italic, wrap: ["*", "*", "italic text"] },
  { label: "Bulleted list", Icon: List, lines: () => "- " },
  { label: "Numbered list", Icon: ListOrdered, lines: (i) => `${i + 1}. ` },
  { label: "Quote", Icon: Quote, lines: () => "> " },
  { label: "Link", Icon: Link2, wrap: ["[", "](https://)", "link text"] },
];

/** A textarea with formatting buttons and a preview that uses the website's own renderer. */
export function ArticleEditor({ id, value, onChange, aria }: { id: string; value: string; onChange: (v: string) => void; aria: object }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);

  function replace(start: number, end: number, text: string, selectFrom: number, selectTo: number) {
    const el = ref.current;
    if (!el) return;
    onChange(el.value.slice(0, start) + text + el.value.slice(end));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(selectFrom, selectTo); });
  }
  function wrap(before: string, after: string, sample: string) {
    const el = ref.current!;
    const { selectionStart: s, selectionEnd: e } = el;
    const text = el.value.slice(s, e) || sample;
    replace(s, e, before + text + after, s + before.length, s + before.length + text.length);
  }
  /** Adds a marker to each selected line; pressing again removes it. */
  function lines(marker: (i: number) => string) {
    const el = ref.current!;
    const start = el.value.lastIndexOf("\n", el.selectionStart - 1) + 1;
    const next = el.value.indexOf("\n", el.selectionEnd);
    const end = next === -1 ? el.value.length : next;
    const rows = el.value.slice(start, end).split("\n");
    const on = rows.every((r, i) => r.startsWith(marker(i)));
    const text = rows.map((r, i) => (on ? r.slice(marker(i).length) : marker(i) + r.replace(/^(#{2,3}|[-*>]|\d+[.)])\s+/, ""))).join("\n");
    replace(start, end, text, start + text.length, start + text.length);
  }
  async function image(file?: File) {
    if (!file) return;
    setBusy(true);
    try {
      const url = await uploadImage(file);
      const el = ref.current!;
      const at = el.selectionEnd;
      const text = `\n\n![Describe this photo](${url})\n\n`;
      replace(at, at, text, at + 4, at + 4 + "Describe this photo".length);
    } catch (e) { toastError(e); } finally { setBusy(false); }
  }

  const run = (t: Tool) => (t.lines ? lines(t.lines) : t.wrap && wrap(...t.wrap));
  const button = "grid size-11 place-items-center rounded-lg lg:size-10 hover:bg-mint hover:text-brand disabled:opacity-40";
  return (
    <div className="overflow-hidden rounded-xl border border-[#b9c8bf]">
      <div className="flex flex-wrap items-center gap-0.5 border-b border-line bg-mist p-1" role="toolbar" aria-label="Formatting">
        {TOOLS.map(({ label, Icon, ...tool }) => <button key={label} type="button" title={label} aria-label={label} disabled={preview} onClick={() => run({ label, Icon, ...tool })} className={button}><Icon className="size-4.5" aria-hidden /></button>)}
        <label title="Add a photo" className={cn(button, "cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-leaf", preview && "pointer-events-none opacity-40")}>
          {busy ? <Loader2 className="size-4.5 animate-spin" aria-hidden /> : <ImageUp className="size-4.5" aria-hidden />}<span className="sr-only">Add a photo</span>
          <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" disabled={busy || preview} onChange={(e) => { image(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
        <button type="button" aria-pressed={preview} onClick={() => setPreview(!preview)} className="ml-auto min-h-11 rounded-lg px-3 text-sm font-semibold text-brand hover:bg-mint">{preview ? "Back to writing" : "Preview"}</button>
      </div>
      {preview && <div className="min-h-80 p-5">{value.trim() ? <Article source={value} /> : <p className="text-slate">Nothing to preview yet.</p>}</div>}
      <textarea ref={ref} id={id} {...aria} rows={16} value={value} maxLength={30000} onChange={(e) => onChange(e.target.value)} className={cn("w-full resize-y bg-white px-4 py-3 text-base leading-relaxed focus:outline-none", preview ? "hidden" : "block")} />
    </div>
  );
}
