import { Mountain } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";

/** Fills its (relative, sized) parent. Shows a quiet placeholder until an image is uploaded. */
export function Photo({ src, alt, sizes, priority, className }: { src: string; alt: string; sizes: string; priority?: boolean; className?: string }) {
  if (!src)
    return (
      <div className="absolute inset-0 grid place-items-center bg-mint text-brand/35" role="img" aria-label={alt}>
        <Mountain className="size-12" strokeWidth={1.25} />
      </div>
    );
  return (
    <Image src={src} alt={alt} fill sizes={sizes} preload={priority} className={cn("object-cover", className, !className?.includes("bg-") && "bg-mint")} />
  );
}
