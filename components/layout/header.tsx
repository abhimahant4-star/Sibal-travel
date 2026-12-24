"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Menu, Phone, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV } from "@/lib/nav";
import { isRoutePath, PATHS } from "@/lib/paths";
import { cn } from "@/lib/utils";

export function Header({ logo, name, phone }: { logo: string; name: string; phone: string }) {
  const pathname = usePathname();
  // Remember where the menu was opened, so navigating closes it.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;
  const active = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(`${href}/`)) || (href === PATHS.destinations && isRoutePath(pathname));

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenAt(null);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-line bg-white/95 shadow-[0_8px_24px_-18px_rgb(3_58_33/0.6)] backdrop-blur">
      <div className="shell flex h-16 items-center justify-between gap-2 sm:h-18 sm:gap-4 lg:h-20">
        <Link href="/" aria-label={`${name} home`} className="shrink-0">
          <Image src={logo} alt={name} width={180} height={74} preload className="h-11 w-auto max-w-44 object-contain sm:h-13 lg:h-16" />
        </Link>
        <nav aria-label="Main" className="hidden items-center lg:flex xl:gap-1">
          {NAV.map(([href, label]) => (
            <Link key={href} href={href} aria-current={active(href) ? "page" : undefined}
              className={cn("rounded-full px-2.5 py-2 font-medium xl:px-3.5 transition-colors", active(href) ? "bg-brand text-white" : "text-ink hover:bg-mint hover:text-brand")}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1 sm:gap-3">
          <Link href={PATHS.booking} className="btn btn-glow px-4 whitespace-nowrap max-sm:text-sm sm:px-5">Book a ride</Link>
          <button type="button" className="grid size-11 place-items-center rounded-full hover:bg-mint lg:hidden"
            aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpenAt(open ? null : pathname)}>
            {open ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav id="mobile-menu" aria-label="Mobile" initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} transition={{ duration: 0.22 }}
            className="max-h-[calc(100dvh-7rem)] overflow-y-auto overscroll-contain border-t border-line bg-white sm:max-h-[calc(100dvh-7.5rem)] lg:hidden">
            <ul className="shell py-3 sm:grid sm:grid-cols-2 sm:gap-x-3">
              {NAV.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} aria-current={active(href) ? "page" : undefined} onClick={() => setOpenAt(null)}
                    className={cn("block rounded-xl px-4 py-3 text-lg font-medium", active(href) ? "bg-brand text-white" : "hover:bg-mint")}>
                    {label}
                  </Link>
                </li>
              ))}
              {phone && <li><a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="flex items-center gap-2 px-4 py-3 text-lg font-semibold text-brand"><Phone className="size-5" aria-hidden />{phone}</a></li>}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
