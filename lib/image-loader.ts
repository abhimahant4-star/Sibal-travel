"use client";

import type { ImageLoaderProps } from "next/image";
import { COMMONS_HOSTS, IMAGE_HOST, IMAGE_WIDTHS } from "./constants";

/**
 * Picks the address of an image at about the wanted width, for every next/image on the site.
 * The host's own image service is never used: it has a monthly limit, after which images stop loading.
 */
export default function imageLoader({ src, width, quality }: ImageLoaderProps) {
  const small = IMAGE_WIDTHS.find((w) => w >= width);
  // Ready-made sizes, written by scripts/resize-photos.ts.
  if (src.startsWith("/cars/") && small) return src.replace("/cars/", `/cars/${small}/`);
  if (src === "/logo/sibal-travel.png") return "/logo/sibal-travel-440.webp";
  if (src.startsWith("/api/media/")) return small ? `${src}?w=${small}` : src;
  if (src.startsWith(`https://${IMAGE_HOST}/`)) {
    // Unsplash resizes and converts at its own CDN.
    const url = new URL(src);
    url.searchParams.set("w", String(width));
    url.searchParams.set("q", String(quality ?? 70));
    url.searchParams.set("auto", "format");
    return url.href;
  }
  if (COMMONS_HOSTS.some((h) => src.startsWith(`https://${h}/`))) {
    // Wikimedia serves fixed widths only, and never larger than the original, so stay at or below the saved one.
    const saved = Number(src.match(/\/(\d+)px-[^/]+$/)?.[1] ?? 0);
    const fit = [330, 500, 960, 1280].find((w) => w >= width) ?? 1280;
    return fit < saved ? src.replace(/\/\d+px-([^/]+)$/, `/${fit}px-$1`) : src;
  }
  return src;
}
