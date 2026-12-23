import { ResourceManager } from "@/components/admin/resource-manager";
import { PageHead } from "@/components/admin/ui";
import { requireAdminPage } from "@/lib/auth";
import { readSettings } from "@/lib/data";
import type { Destination as DestinationType } from "@/lib/types";
import { serialize } from "@/lib/utils";
import { Destination } from "@/models/Destination";

export default async function Destinations() {
  const admin = await requireAdminPage();
  const [docs, s] = await Promise.all([Destination.find().sort({ order: 1, createdAt: 1 }).lean(), readSettings()]);
  return (
    <>
      <PageHead title="Routes" text={s.booking.baseCity ? `Every route starts from ${s.booking.baseCity}. Distances are one way, by road.` : "Set your base city in Settings → Booking so saved distances can be used in fares."} />
      <ResourceManager name="destinations" rows={serialize<DestinationType[]>(docs)} canDelete={admin.role === "owner"} />
    </>
  );
}
