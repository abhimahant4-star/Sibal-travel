import { ResourceManager } from "@/components/admin/resource-manager";
import { PageHead } from "@/components/admin/ui";
import { requireAdminPage } from "@/lib/auth";
import type { Vehicle as VehicleType } from "@/lib/types";
import { serialize } from "@/lib/utils";
import { Vehicle } from "@/models/Vehicle";

export default async function Vehicles() {
  const admin = await requireAdminPage();
  const rows = serialize<VehicleType[]>(await Vehicle.find().sort({ order: 1, createdAt: 1 }).lean());
  return <><PageHead title="Vehicles" text="Your fleet, as customers see it. Fares themselves are set in Pricing." /><ResourceManager name="vehicles" rows={rows} canDelete={admin.role === "owner"} /></>;
}
