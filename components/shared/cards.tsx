import { ArrowRight, Fuel, Luggage, Snowflake, Users } from "lucide-react";
import Link from "next/link";
import { PATHS, routePath } from "@/lib/paths";
import type { Destination, PublicTestimonial, Service, Vehicle } from "@/lib/types";
import { cn, formatDate, formatINR } from "@/lib/utils";
import { Avatar } from "./avatar";
import { serviceIcons } from "./icons";
import { Photo } from "./photo";

const Price = ({ value, prefix = "From" }: { value: number | null; prefix?: string }) =>
  value ? <p className="text-sm text-slate">{prefix} <span className="font-display text-xl font-bold text-ink">{formatINR(value)}</span></p> : <p className="text-sm font-medium text-slate">Price on request</p>;

export function ServiceCard({ service }: { service: Service }) {
  const Icon = serviceIcons[service.icon] ?? serviceIcons.car;
  return (
    <article id={service._id} className="card group flex h-full flex-col transition-shadow duration-300 hover:shadow-lift">
      <div className="relative aspect-16/10 overflow-hidden">
        <Photo src={service.image} alt={service.title} sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" className="transition-transform duration-500 group-hover:scale-105" />
        <span className="absolute bottom-3 left-3 grid size-11 place-items-center rounded-xl bg-white text-brand shadow-card"><Icon className="size-5" aria-hidden /></span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-bold">{service.title}</h3>
        <p className="mt-2 flex-1 leading-relaxed text-slate">{service.description}</p>
        <div className="mt-5 flex items-center justify-between gap-3">
          <Price value={service.startingPrice} />
          <Link href={service.isEnquiry ? `${PATHS.contact}?topic=package` : `${PATHS.booking}?trip=${service.tripType}`} aria-label={`${service.isEnquiry ? "Enquire about" : "Book"} ${service.title}`}
            className="btn btn-primary btn-sm shrink-0">{service.isEnquiry ? "Enquire" : "Book"}</Link>
        </div>
      </div>
    </article>
  );
}

export function VehicleCard({ vehicle: v }: { vehicle: Vehicle }) {
  const specs = [
    { Icon: Users, text: `${v.passengers} seats` },
    { Icon: Luggage, text: `${v.luggage} bag${v.luggage === 1 ? "" : "s"}` },
    { Icon: Snowflake, text: v.ac ? "AC" : "Non-AC" },
    ...(v.fuelType ? [{ Icon: Fuel, text: v.fuelType }] : []),
  ];
  return (
    <article className="card group flex h-full flex-col transition-shadow duration-300 hover:shadow-lift">
      <div className="relative aspect-16/10 overflow-hidden">
        <Photo src={v.image} alt={v.name} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className={cn("transition-transform duration-500 group-hover:scale-105", !v.isAvailable && "grayscale")} />
        {!v.isAvailable && <span className="absolute top-3 left-3 rounded-full bg-ink px-3 py-1 text-sm font-semibold text-white">Currently unavailable</span>}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-bold">{v.name}</h3>
          <span className="shrink-0 rounded-full bg-mint px-2.5 py-1 text-xs font-semibold text-brand">{v.category}</span>
        </div>
        {v.description && <p className="mt-2 text-slate">{v.description}</p>}
        <ul className="mt-4 mb-5 grid grid-cols-2 gap-2 text-sm font-medium">
          {specs.map(({ Icon, text }) => <li key={text} className="flex items-center gap-2 rounded-lg bg-mist px-3 py-2"><Icon className="size-4 shrink-0 text-leaf" aria-hidden />{text}</li>)}
        </ul>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4">
          <Price value={v.startingPrice} />
          {v.isAvailable && <Link href={`${PATHS.booking}?vehicle=${v._id}`} aria-label={`Book ${v.name}`} className="btn btn-primary btn-sm shrink-0">Book now</Link>}
        </div>
      </div>
    </article>
  );
}

export function DestinationCard({ destination: d, from, large }: { destination: Destination; from: string; large?: boolean }) {
  return (
    <article className={cn("group relative isolate flex h-full min-h-72 flex-col justify-end overflow-hidden rounded-3xl text-white shadow-card transition-shadow duration-300 hover:shadow-lift", large && "lg:min-h-full")}>
      <div className="absolute inset-0 -z-20"><Photo src={d.image} alt={`${d.name}${d.region && d.region !== d.name ? `, ${d.region}` : ""}`} sizes={large ? "(min-width:1024px) 50vw, 100vw" : "(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"} className="transition-transform duration-700 group-hover:scale-105" /></div>
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-brand-deep via-brand-deep/45 via-45% to-transparent" />
      {d.distanceKm && <span className="absolute top-4 right-4 rounded-full bg-white px-3 py-1 text-sm font-bold text-brand tabular-nums">{d.distanceKm} km</span>}
      <div className="p-5">
        <h3 className={cn("font-bold", large ? "text-3xl" : "text-2xl")}>
          <Link href={routePath(d.slug)} className="after:absolute after:inset-0">{from && <span className="block font-sans text-base font-medium">{from} to </span>}{d.name}</Link>
        </h3>
        <p className="font-medium text-white/90">{d.travelTime || d.region}</p>
        {d.summary && <p className={cn("mt-2 text-white/90", !large && "line-clamp-2")}>{d.summary}</p>}
        <p className="mt-3 flex items-center justify-between gap-3 font-semibold">
          <span>{d.startingPrice ? `From ${formatINR(d.startingPrice)}` : "Price on request"}</span>
          <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden />
        </p>
      </div>
    </article>
  );
}

export function TestimonialCard({ t }: { t: PublicTestimonial }) {
  return (
    <figure className="card flex h-full flex-col p-6">
      <p className="text-xl tracking-widest text-[#e09a12]" role="img" aria-label={`${t.rating} out of 5 stars`}>{"★".repeat(t.rating)}<span className="text-line">{"★".repeat(5 - t.rating)}</span></p>
      <blockquote className="mt-3 flex-1 text-lg leading-relaxed wrap-anywhere whitespace-pre-line">{t.message}</blockquote>
      <figcaption className="mt-5 flex items-center gap-3"><Avatar src={t.photo} name={t.name} /><span className="min-w-0"><span className="font-semibold">{t.name}</span>{t.location && <span className="text-slate">, {t.location}</span>}<span className="block text-sm text-slate">{formatDate(t.createdAt)}</span></span></figcaption>
    </figure>
  );
}
