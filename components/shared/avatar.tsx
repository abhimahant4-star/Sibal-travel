import { Photo } from "./photo";

/** A round customer photo, or their initial when there is none. Decorative: the name is always beside it. */
export function Avatar({ src, name }: { src?: string; name: string }) {
  return (
    <span className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-full bg-mint font-display text-lg font-bold text-brand" aria-hidden>
      {src ? <Photo src={src} alt="" sizes="48px" /> : [...name.trim()][0]?.toUpperCase()}
    </span>
  );
}
