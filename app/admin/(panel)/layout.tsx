import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/shell";
import { requireAdminPage } from "@/lib/auth";
import { readSettings } from "@/lib/data";
import { Booking } from "@/models/Booking";
import { Lead } from "@/models/Lead";
import { Testimonial } from "@/models/Testimonial";

export const metadata: Metadata = { title: "Admin | Sibal Travel", robots: { index: false, follow: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdminPage();
  const [s, bookings, leads, reviews] = await Promise.all([readSettings(), Booking.countDocuments({ seenByAdmin: false }), Lead.countDocuments({ seenByAdmin: false }), Testimonial.countDocuments({ isPending: true })]);
  return <AdminShell admin={admin} logo={s.branding.logo} initial={{ bookings, leads, reviews }}>{children}</AdminShell>;
}
