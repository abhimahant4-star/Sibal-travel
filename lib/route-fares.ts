import { VEHICLE_CATEGORIES } from "./constants";
import { computeFare } from "./pricing";
import type { RouteFare } from "./seo-copy";
import type { Destination, PricingRule, SiteSettings, Vehicle } from "./types";
import { todayIST } from "./utils";

/** One-way fares per vehicle type, worked out from the live pricing rules for a daytime pickup in the base city. */
export function routeFares(d: Destination, vehicles: Vehicle[], rules: PricingRule[], s: SiteSettings): RouteFare[] {
  return VEHICLE_CATEGORIES.flatMap((category) => {
    const own = vehicles.filter((v) => v.isAvailable && v.category === category);
    if (!own.length) return [];
    const { total } = computeFare(
      { tripType: "one_way", vehicleCategory: category, pickup: s.booking.baseCity, destinationId: d._id, distanceKm: d.distanceKm, pickupDate: todayIST(), pickupTime: "12:00" },
      rules, s.booking,
    );
    return total ? [{ category, total, seats: Math.max(...own.map((v) => v.passengers)) }] : [];
  });
}
