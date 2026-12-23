import { ResourceManager } from "@/components/admin/resource-manager";
import { PageHead } from "@/components/admin/ui";
import { requireAdminPage } from "@/lib/auth";
import type { PricingRule } from "@/lib/types";
import { serialize } from "@/lib/utils";
import { Destination } from "@/models/Destination";
import { Pricing } from "@/models/Pricing";
import { Vehicle } from "@/models/Vehicle";

export default async function PricingPage() {
  await requireAdminPage("owner");
  const [rules, vehicles, destinations] = await Promise.all([
    Pricing.find().sort({ type: 1, vehicleCategory: 1, tripType: 1, amount: 1 }).lean(), Vehicle.find().select("name").sort({ name: 1 }).lean(), Destination.find().select("name").sort({ name: 1 }).lean(),
  ]);
  const options = (docs: { _id: unknown; name: string }[]) => docs.map((d) => ({ value: String(d._id), label: d.name }));
  return (
    <>
      <PageHead title="Pricing" text="Changes apply to the next estimate straight away. When several rules of one type fit a trip, the most specific wins: a named vehicle, then a category, then a trip type. Extra charges all add up." />
      <ResourceManager name="pricing" rows={serialize<PricingRule[]>(rules)} refs={{ vehicles: options(vehicles), destinations: options(destinations) }} canDelete />
    </>
  );
}
