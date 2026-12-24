import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { breadcrumbData } from "@/lib/seo";
import { JsonLd } from "./json-ld";
import { Photo } from "./photo";

type Crumb = [label: string, path: string];

/** Page title on the left, photo sweeping in from the right. `trail` lists the pages from Home to this one. */
export function PageHero({ title, text, image, trail, children }: { title: string; text?: string; image: string; trail: Crumb[]; children?: React.ReactNode }) {
  const crumbs: Crumb[] = [["Home", "/"], ...trail];
  return (
    <section className="relative isolate overflow-hidden bg-linear-to-br from-brand-deep to-[#045229] text-white">
      <JsonLd data={breadcrumbData(crumbs)} />
      {/* A bright edge along the curve of the photo. */}
      <div className="absolute inset-0 -z-20 bg-linear-to-b from-glow to-leaf max-lg:hidden lg:left-[51.2%] lg:rounded-bl-[14.6rem]" />
      <div className="absolute inset-0 -z-20 overflow-hidden lg:left-[52%] lg:rounded-bl-[14rem]"><Photo src={image} alt="" sizes="(min-width:1024px) 50vw, 100vw" priority className="bg-brand" /></div>
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-brand-deep via-brand-deep/85 to-brand-deep/55 lg:hidden" />
      <div className="shell py-10 sm:py-14 lg:flex lg:min-h-112 lg:flex-col lg:justify-center lg:py-16">
        <div className="lg:max-w-[47%]">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-x-1.5 text-sm text-white/90">
              {crumbs.map(([label, path], i) => (
                <li key={path} className="flex items-center gap-1.5">
                  {i > 0 && <ChevronRight className="size-3.5" aria-hidden />}
                  {i < crumbs.length - 1 ? <Link href={path} className="tap underline-offset-4 hover:text-white hover:underline">{label}</Link> : <span aria-current="page" className="font-semibold text-glow">{label}</span>}
                </li>
              ))}
            </ol>
          </nav>
          <h1 className="mt-4 text-[clamp(1.75rem,9vw,2.4rem)] leading-[1.1] font-extrabold sm:text-5xl xl:text-[3.4rem]">{title}</h1>
          {text && <p className="mt-4 max-w-xl text-lg leading-relaxed text-white/90">{text}</p>}
          {children}
        </div>
      </div>
    </section>
  );
}
