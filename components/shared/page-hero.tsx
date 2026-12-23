import { Photo } from "./photo";

export function PageHero({ title, text, image, children }: { title: string; text?: string; image: string; children?: React.ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden bg-brand-deep text-white">
      <div className="absolute inset-0 -z-20"><Photo src={image} alt="" sizes="100vw" priority /></div>
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-brand-deep/95 via-brand-deep/75 to-brand-deep/25" />
      <div className="shell py-12 sm:py-16 lg:py-24">
        <h1 className="max-w-3xl text-[clamp(1.75rem,9vw,2.25rem)] leading-tight font-bold sm:text-5xl">{title}</h1>
        {text && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/90">{text}</p>}
        {children}
      </div>
    </section>
  );
}
