"use client";

import { Mountain } from "lucide-react";
import Image, { type ImageLoaderProps } from "next/image";
import { COMMONS_HOSTS, IMAGE_HOST } from "@/lib/constants";
import { cn } from "@/lib/utils";

/** Unsplash already resizes and converts at its own CDN, so browsers fetch from it directly. */
function unsplashLoader({ src, width, quality }: ImageLoaderProps) {
  const url = new URL(src);
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", String(quality ?? 70));
  url.searchParams.set("auto", "format");
  return url.href;
}

/** Wikimedia serves fixed widths only, and never larger than the original, so stay at or below the saved one. */
function commonsLoader({ src, width }: ImageLoaderProps) {
  const saved = Number(src.match(/\/(\d+)px-[^/]+$/)?.[1] ?? 0);
  const fit = [330, 500, 960, 1280].find((w) => w >= width) ?? 1280;
  return (fit < saved ? src.replace(/\/\d+px-([^/]+)$/, `/${fit}px-$1`) : src) + `?w=${width}`;
}

/** Fills its (relative, sized) parent. Shows a quiet placeholder until an image is uploaded. */
export function Photo({ src, alt, sizes, priority, className }: { src: string; alt: string; sizes: string; priority?: boolean; className?: string }) {
  if (!src)
    return (
      <div className="absolute inset-0 grid place-items-center bg-mint text-brand/35" role="img" aria-label={alt}>
        <Mountain className="size-12" strokeWidth={1.25} />
      </div>
    );
  return (
    <Image src={src} alt={alt} fill sizes={sizes} preload={priority} className={cn("bg-mint object-cover", className)}
      loader={src.startsWith(`https://${IMAGE_HOST}/`) ? unsplashLoader : COMMONS_HOSTS.some((h) => src.startsWith(`https://${h}/`)) ? commonsLoader : undefined} />
  );
}
