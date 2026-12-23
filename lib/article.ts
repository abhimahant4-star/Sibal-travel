import { IMAGE_HOST } from "./constants";

/**
 * The small set of formatting blog posts support. Posts are parsed into plain
 * data and rendered as React elements, so stored text can never become raw HTML.
 */
export type Inline = { text: string; bold?: boolean; italic?: boolean; href?: string };
export type Block =
  | { type: "h2" | "h3" | "p" | "quote"; content: Inline[] }
  | { type: "ul" | "ol"; items: Inline[][] }
  | { type: "image"; src: string; alt: string };

const safeLink = (href: string) => /^(https?:\/\/|mailto:|tel:|\/(?!\/))/i.test(href);
const safeImage = (src: string) => /^\/(?!\/)[\w\-./]+$/.test(src) || src.startsWith(`https://${IMAGE_HOST}/`);

export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  const pattern = /\*\*(.+?)\*\*|\*([^*\s][^*]*?)\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let at = 0;
  for (const m of text.matchAll(pattern)) {
    if (m.index > at) out.push({ text: text.slice(at, m.index) });
    if (m[1]) out.push({ text: m[1], bold: true });
    else if (m[2]) out.push({ text: m[2], italic: true });
    else out.push(safeLink(m[4]) ? { text: m[3], href: m[4] } : { text: m[3] });
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push({ text: text.slice(at) });
  return out;
}

export function parseArticle(source: string): Block[] {
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  const flush = () => {
    if (paragraph.length) blocks.push({ type: "p", content: parseInline(paragraph.join("\n")) });
    paragraph = [];
  };
  const item = (type: "ul" | "ol", text: string) => {
    flush();
    const last = blocks.at(-1);
    if (last?.type === type && !gap) last.items.push(parseInline(text));
    else blocks.push({ type, items: [parseInline(text)] });
  };
  let gap = false;
  for (const raw of source.split(/\r?\n/)) {
    const line = raw.trim();
    let m: RegExpMatchArray | null;
    if (!line) {
      flush();
      gap = true;
      continue;
    }
    if ((m = line.match(/^(##|###)\s+(.+)$/))) { flush(); blocks.push({ type: m[1] === "##" ? "h2" : "h3", content: parseInline(m[2]) }); }
    else if ((m = line.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/))) { flush(); if (safeImage(m[2])) blocks.push({ type: "image", alt: m[1], src: m[2] }); }
    else if ((m = line.match(/^[-*]\s+(.+)$/))) item("ul", m[1]);
    else if ((m = line.match(/^\d+[.)]\s+(.+)$/))) item("ol", m[1]);
    else if ((m = line.match(/^>\s*(.+)$/))) { flush(); blocks.push({ type: "quote", content: parseInline(m[1]) }); }
    else paragraph.push(line);
    gap = false;
  }
  flush();
  return blocks;
}

export const plainText = (source: string) =>
  parseArticle(source)
    .flatMap((b) => (b.type === "image" ? [] : "items" in b ? b.items : [b.content]).map((c) => c.map((i) => i.text).join("")))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();

export const readingMinutes = (source: string) => Math.max(1, Math.round(plainText(source).split(" ").length / 200));
