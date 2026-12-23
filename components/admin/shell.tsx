"use client";

import { Bell, BookOpenCheck, Car, ExternalLink, IndianRupee, LayoutDashboard, LogOut, MapPinned, Menu, Newspaper, PanelsTopLeft, Settings, Star, UsersRound, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import type { AdminUser } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Toaster, toastError } from "./toast";

const LINKS = [
  { href: "/admin/dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/admin/bookings", label: "Bookings", Icon: BookOpenCheck },
  { href: "/admin/leads", label: "Leads", Icon: UsersRound },
  { href: "/admin/vehicles", label: "Vehicles", Icon: Car },
  { href: "/admin/destinations", label: "Routes", Icon: MapPinned },
  { href: "/admin/blog", label: "Blog", Icon: Newspaper },
  { href: "/admin/reviews", label: "Reviews", Icon: Star },
  { href: "/admin/pricing", label: "Pricing", Icon: IndianRupee, owner: true },
  { href: "/admin/content", label: "Website content", Icon: PanelsTopLeft },
  { href: "/admin/settings", label: "Settings", Icon: Settings },
];
type Counts = { bookings: number; leads: number; reviews: number };

export function AdminShell({ admin, logo, initial, children }: { admin: AdminUser; logo: string; initial: Counts; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [openAt, setOpenAt] = useState<string | null>(null);
  const [bell, setBell] = useState(false);
  const [counts, setCounts] = useState(initial);
  const open = openAt === pathname;
  const total = counts.bookings + counts.leads + counts.reviews;

  // Refreshes on every page change, then every 30 seconds while the tab is visible.
  useEffect(() => {
    const load = () => { if (!document.hidden) api<Counts>("/api/admin/notifications").then(setCounts).catch(() => {}); };
    const first = setTimeout(load, 600);
    const timer = setInterval(load, 30_000);
    return () => { clearTimeout(first); clearInterval(timer); };
  }, [pathname]);

  async function signOut() {
    try {
      await api("/api/admin/logout", "POST");
      router.replace("/admin/login");
      router.refresh();
    } catch (e) { toastError(e); }
  }

  const nav = (
    <nav aria-label="Admin" className="flex h-full flex-col gap-1 p-4">
      <Link href="/admin/dashboard" className="mb-4 block rounded-xl bg-white p-3"><Image src={logo} alt="Sibal Travel admin" width={170} height={70} className="mx-auto h-14 w-auto object-contain" /></Link>
      {LINKS.filter((l) => !l.owner || admin.role === "owner").map(({ href, label, Icon }) => {
        const on = pathname.startsWith(href);
        const count = label === "Bookings" ? counts.bookings : label === "Leads" ? counts.leads : label === "Reviews" ? counts.reviews : 0;
        return (
          <Link key={href} href={href} aria-current={on ? "page" : undefined} onClick={() => setOpenAt(null)}
            className={cn("flex min-h-11 items-center gap-3 rounded-xl px-3.5 font-medium transition-colors", on ? "bg-white text-brand" : "text-white/85 hover:bg-white/10 hover:text-white")}>
            <Icon className="size-5" aria-hidden /><span className="flex-1">{label}</span>
            {count > 0 && <span className={cn("rounded-full px-2 py-0.5 text-xs font-bold", on ? "bg-brand text-white" : "bg-white text-brand")}>{count}<span className="sr-only"> new</span></span>}
          </Link>
        );
      })}
      <Link href="/" target="_blank" className="mt-auto flex min-h-11 items-center gap-3 rounded-xl px-3.5 font-medium text-white/85 hover:bg-white/10 hover:text-white"><ExternalLink className="size-5" aria-hidden />View website</Link>
    </nav>
  );

  return (
    <div className="min-h-screen bg-mist lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 overflow-y-auto bg-brand-deep lg:block">{nav}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-ink/50" onClick={() => setOpenAt(null)} />
          <aside className="relative h-full w-72 max-w-[85vw] overflow-y-auto bg-brand-deep">{nav}</aside>
        </div>
      )}
      <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-white px-4 sm:px-6">
        <button type="button" onClick={() => setOpenAt(pathname)} aria-label="Open menu" aria-expanded={open} className="grid size-11 place-items-center rounded-full hover:bg-mist lg:hidden"><Menu aria-hidden /></button>
        <div className="ml-auto flex items-center gap-2">
          <div className="relative">
            <button type="button" onClick={() => setBell(!bell)} aria-expanded={bell} aria-label={`Notifications, ${total} new`} className="relative grid size-11 place-items-center rounded-full hover:bg-mist">
              <Bell className="size-5" aria-hidden />{total > 0 && <span className="absolute top-1 right-0.5 min-w-5 rounded-full bg-danger px-1 text-center text-xs leading-5 font-bold text-white">{total > 99 ? "99+" : total}</span>}
            </button>
            {bell && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl max-sm:fixed max-sm:inset-x-4 max-sm:top-16 max-sm:w-auto border border-line bg-white p-4 shadow-lift">
                <div className="flex items-center justify-between"><p className="font-display font-bold">Notifications</p><button type="button" aria-label="Close notifications" className="-m-2 grid size-11 place-items-center rounded-full hover:bg-mist" onClick={() => setBell(false)}><X className="size-4" aria-hidden /></button></div>
                {total === 0 ? <p className="mt-2 text-slate">You are up to date.</p> : (
                  <>
                    <ul className="mt-2 space-y-1">
                      {counts.bookings > 0 && <li><Link onClick={() => setBell(false)} href="/admin/bookings?status=new" className="block rounded-lg bg-mint px-3 py-2.5 font-medium text-brand hover:underline">{counts.bookings} unopened booking{counts.bookings > 1 ? "s" : ""}</Link></li>}
                      {counts.leads > 0 && <li><Link onClick={() => setBell(false)} href="/admin/leads?status=new" className="block rounded-lg bg-mint px-3 py-2.5 font-medium text-brand hover:underline">{counts.leads} unopened enquir{counts.leads > 1 ? "ies" : "y"}</Link></li>}
                      {counts.reviews > 0 && <li><Link onClick={() => setBell(false)} href="/admin/reviews" className="block rounded-lg bg-mint px-3 py-2.5 font-medium text-brand hover:underline">{counts.reviews} review{counts.reviews > 1 ? "s" : ""} to approve</Link></li>}
                    </ul>
                    {counts.bookings + counts.leads > 0 && <button type="button" className="tap mt-3 text-sm font-semibold text-brand hover:underline" onClick={() => api<Counts>("/api/admin/notifications", "POST", { all: true }).then(setCounts).catch(toastError)}>Mark {counts.reviews > 0 ? "bookings and enquiries" : "all"} as seen</button>}
                  </>
                )}
              </div>
            )}
          </div>
          <div className="hidden text-right leading-tight sm:block"><p className="font-semibold">{admin.name}</p><p className="text-sm text-slate capitalize">{admin.role}</p></div>
          <button type="button" onClick={signOut} className="btn btn-outline btn-sm"><LogOut className="size-4" aria-hidden />Sign out</button>
        </div>
      </header>
      <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      <Toaster />
    </div>
  );
}
