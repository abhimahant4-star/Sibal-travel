import type { PricingType, TripType, VehicleCategory } from "./constants";
import type { Fare, FareItem, PricingRule } from "./types";
import { formatINR } from "./utils";

/**
 * The fare engine. Pure functions only: callers load the active rules from
 * MongoDB, so every amount comes from the admin panel and never from the browser.
 */

export type FareInput = {
  tripType: TripType;
  vehicleCategory: VehicleCategory;
  vehicleId?: string | null;
  pickup: string;
  destinationId?: string | null;
  /** One-way road distance. */
  distanceKm?: number | null;
  pickupDate: string;
  pickupTime: string;
  returnDate?: string;
  rentalHours?: number | null;
  waitingHours?: number;
};
export type NightWindow = { nightStart: string; nightEnd: string };

/** "IGI Airport, New Delhi" is in "Delhi"; "Delhi Road, Meerut" is not. */
export function placeIsIn(place: string, city: string) {
  const c = city.trim().toLowerCase();
  if (!c) return false;
  return place.toLowerCase().split(",").some((part) => {
    const p = part.trim();
    return p === c || p.endsWith(` ${c}`);
  });
}

export function isNight(time: string, { nightStart, nightEnd }: NightWindow) {
  if (nightStart === nightEnd) return false;
  return nightStart > nightEnd ? time >= nightStart || time < nightEnd : time >= nightStart && time < nightEnd;
}

export function tripDays(from: string, to?: string) {
  if (!to) return 1;
  return Math.max(1, Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000) + 1);
}

const matches = (r: PricingRule, i: FareInput) =>
  r.isActive &&
  (!r.vehicle || String(r.vehicle) === String(i.vehicleId ?? "")) &&
  (!r.vehicleCategory || r.vehicleCategory === i.vehicleCategory) &&
  (!r.tripType || r.tripType === i.tripType);

const specificity = (r: PricingRule) => (r.vehicle ? 4 : 0) + (r.vehicleCategory ? 2 : 0) + (r.tripType ? 1 : 0);

/** The most specific rule wins (vehicle, then category, then trip type), then the newest. */
const bestFirst = (a: PricingRule, b: PricingRule) =>
  specificity(b) - specificity(a) || String(b.updatedAt).localeCompare(String(a.updatedAt));

const round = (n: number) => Math.round(n);

export function computeFare(input: FareInput, rules: PricingRule[], night: NightWindow): Fare {
  const usable = rules.filter((r) => matches(r, input)).sort(bestFirst);
  const pick = (type: PricingType) => usable.find((r) => r.type === type);
  const items: FareItem[] = [];
  const notes: string[] = [];
  const add = (label: string, detail: string, amount: number) => {
    if (amount > 0) items.push({ label, detail, amount: round(amount) });
  };
  const days = input.tripType === "round_trip" ? tripDays(input.pickupDate, input.returnDate) : 1;
  const perKm = pick("per_km");
  let priced = false;

  if (input.tripType === "local_rental") {
    const hours = input.rentalHours ?? 0;
    // Packages at the most specific level that has any, smallest first.
    const all = usable.filter((r) => r.type === "local_rental" && r.includedHours);
    const top = all.length ? specificity(all[0]) : 0;
    const packages = all.filter((r) => specificity(r) === top).sort((a, b) => a.includedHours! - b.includedHours!);
    const pack = packages.find((p) => p.includedHours! >= hours) ?? packages.at(-1);
    if (pack) {
      const extraHours = Math.max(0, hours - pack.includedHours!);
      const hourly = pick("extra_hour");
      // Without an hourly rule, a longer rental has no price: leave it for the admin.
      if (!extraHours || hourly) {
        priced = true;
        add("Local rental package", `${pack.includedHours} hours${pack.includedKm ? ` / ${pack.includedKm} km` : ""}`, pack.amount);
        if (extraHours && hourly) add("Extra hours", `${extraHours} × ${formatINR(hourly.amount)}`, extraHours * hourly.amount);
        if (pack.includedKm && perKm) notes.push(`Distance beyond ${pack.includedKm} km is charged at ${formatINR(perKm.amount)} per km.`);
      }
    }
  } else {
    const fixed = input.destinationId
      ? usable.find(
          (r) =>
            r.type === "fixed_destination" &&
            String(r.destination) === String(input.destinationId) &&
            (!r.fromCity || placeIsIn(input.pickup, r.fromCity)),
        )
      : undefined;
    if (fixed) {
      priced = true;
      add("Fixed destination fare", "Includes distance and driver allowance", fixed.amount);
    } else if (perKm && input.distanceKm) {
      priced = true;
      let km = input.distanceKm * (input.tripType === "round_trip" ? 2 : 1);
      let detail = `${round(km)} km × ${formatINR(perKm.amount)}`;
      const minKm = input.tripType === "round_trip" ? pick("min_km_per_day") : undefined;
      if (minKm && km < minKm.amount * days) {
        km = minKm.amount * days;
        detail = `Minimum ${minKm.amount} km × ${days} day${days > 1 ? "s" : ""} × ${formatINR(perKm.amount)}`;
      }
      const base = pick("base_fare")?.amount ?? 0;
      const travel = km * perKm.amount;
      add("Base fare", "", base);
      add("Distance", detail, travel);
      const min = pick("minimum_charge")?.amount ?? 0;
      add("Minimum charge adjustment", `Minimum booking ${formatINR(min)}`, min - base - travel);
      const driver = pick("driver_allowance");
      if (driver) add("Driver allowance", `${days} day${days > 1 ? "s" : ""} × ${formatINR(driver.amount)}`, days * driver.amount);
    }
  }

  if (!priced) return { items: [], total: null, notes: ["We will confirm the price for this trip with you directly."] };

  const nightRule = pick("night_charge");
  if (nightRule && isNight(input.pickupTime, night)) add("Night charge", "Pickup during night hours", nightRule.amount);

  const waiting = pick("waiting_charge");
  if (waiting) {
    if (input.waitingHours) add("Waiting", `${input.waitingHours} h × ${formatINR(waiting.amount)}`, input.waitingHours * waiting.amount);
    else notes.push(`Waiting time, if any, is charged at ${formatINR(waiting.amount)} per hour.`);
  }

  const extras = usable.filter((r) => r.type === "extra_charge");
  for (const r of extras.filter((r) => r.mode === "flat")) add(r.name, "", r.amount);
  // Percentages apply to everything above them, and not to each other.
  const subtotal = items.reduce((sum, i) => sum + i.amount, 0);
  for (const r of extras.filter((r) => r.mode === "percent")) add(r.name, `${r.amount}%`, (subtotal * r.amount) / 100);

  return { items, total: items.reduce((sum, i) => sum + i.amount, 0), notes };
}
