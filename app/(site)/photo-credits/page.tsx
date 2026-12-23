import Link from "next/link";
import { Photo } from "@/components/shared/photo";
import { PATHS } from "@/lib/paths";
import { CAR_PHOTOS } from "@/lib/photo-credits";
import { pageMetadata } from "@/lib/seo";

export const generateMetadata = async () => ({ ...(await pageMetadata("Photo Credits", "The photographers behind the vehicle photos on this website, with links to each licence.", "/photo-credits")), robots: { index: false, follow: true } });

export default function PhotoCredits() {
  return (
    <div className="shell py-12 sm:py-16">
      <h1 className="h2">Photo credits</h1>
      <p className="lede">Vehicle photos show the type of car. They come from Wikimedia Commons and have been resized. Photos of places are credited on each <Link href={PATHS.destinations} className="font-semibold text-brand underline">route page</Link>.</p>
      <ul className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {CAR_PHOTOS.map((p) => (
          <li key={p.src} className="card flex gap-4 p-4">
            <span className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl"><Photo src={p.src} alt="" sizes="112px" /></span>
            <span className="min-w-0"><a href={p.page} target="_blank" rel="noopener noreferrer" className="tap font-semibold hover:underline">{p.label}</a><span className="block text-sm text-slate">Photo: {p.by}</span>
              <a href={p.licenceUrl} target="_blank" rel="noopener noreferrer" className="tap text-sm text-brand underline">{p.licence}</a></span>
          </li>
        ))}
      </ul>
    </div>
  );
}
