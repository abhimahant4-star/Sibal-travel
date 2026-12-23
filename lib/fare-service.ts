import "server-only";
import { Destination } from "@/models/Destination";
import { Pricing } from "@/models/Pricing";
import { Vehicle } from "@/models/Vehicle";
import { ApiError } from "./api";
import { readSettings } from "./data";
import { connectDB } from "./mongodb";
import { computeFare, placeIsIn } from "./pricing";
import type { DistanceSource, Fare, PricingRule, SiteSettings } from "./types";
import { serialize } from "./utils";
import type { EstimateInput } from "./validations";

/** Road distance from Google, when a server key is configured. Any failure falls through. */
async function googleDistance(from: string, to: string): Promise<number | null> {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch("https://routes.googleapis.com/directions/v2:computeRoutes", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Goog-Api-Key": key, "X-Goog-FieldMask": "routes.distanceMeters" },
      body: JSON.stringify({ origin: { address: from }, destination: { address: to }, travelMode: "DRIVE", regionCode: "IN" }),
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
    });
    if (!res.ok) {
      console.error("Google Routes request failed:", res.status);
      return null;
    }
    const meters = (await res.json())?.routes?.[0]?.distanceMeters;
    return typeof meters === "number" && meters > 0 ? Math.max(1, Math.round(meters / 1000)) : null;
  } catch (error) {
    console.error("Google Routes request failed:", error instanceof Error ? error.message : error);
    return null;
  }
}

export type Quote = {
  fare: Fare;
  distanceKm: number | null;
  distanceSource: DistanceSource;
  /** The form should ask the customer roughly how far the trip is. */
  needsDistance: boolean;
  vehicleName: string;
  settings: SiteSettings;
};

/**
 * Prices a trip from the rules active right now.
 * `trustDistance` is for admin edits, where the typed distance is the final word.
 */
export async function quoteTrip(
  input: EstimateInput & { waitingHours?: number; passengers?: number },
  { trustDistance = false }: { trustDistance?: boolean } = {},
): Promise<Quote> {
  await connectDB();
  const [settings, rules, vehicles, destinations] = await Promise.all([
    readSettings(),
    Pricing.find({ isActive: true }).lean(),
    Vehicle.find({ category: input.vehicleCategory, isActive: true, isAvailable: true }).lean(),
    input.tripType === "local_rental" ? [] : Destination.find({ isPublished: true }).select("name distanceKm").lean(),
  ]);

  const vehicle = input.vehicle ? vehicles.find((v) => String(v._id) === input.vehicle) : undefined;
  if (!trustDistance) {
    if (!vehicles.length) throw new ApiError(422, "That vehicle type is not available right now", { errors: { vehicleCategory: "Not available right now. Please choose another." } });
    if (input.vehicle && !vehicle) throw new ApiError(422, "That vehicle is not available right now", { errors: { vehicleCategory: "This vehicle is not available. Please choose another." } });
    const seats = vehicle?.passengers ?? Math.max(...vehicles.map((v) => v.passengers));
    if (input.passengers && input.passengers > seats)
      throw new ApiError(422, "Please choose a larger vehicle", { errors: { passengers: `This vehicle seats up to ${seats}` } });
  }

  // Longest name first, so "Port Blair" is preferred over a place called "Blair".
  const destination = [...destinations].sort((a, b) => b.name.length - a.name.length).find((d) => placeIsIn(input.drop, d.name));

  let distanceKm: number | null = null;
  let distanceSource: DistanceSource = "none";
  if (input.tripType !== "local_rental") {
    if (trustDistance && input.distanceKm) {
      [distanceKm, distanceSource] = [input.distanceKm, "admin"];
    } else if (destination?.distanceKm && placeIsIn(input.pickup, settings.booking.baseCity)) {
      [distanceKm, distanceSource] = [destination.distanceKm, "destination"];
    } else {
      const google = await googleDistance(input.pickup, input.drop);
      if (google) [distanceKm, distanceSource] = [google, "google"];
      else if (input.distanceKm) [distanceKm, distanceSource] = [input.distanceKm, "customer"];
    }
  }

  const fare = computeFare(
    { ...input, vehicleId: input.vehicle, destinationId: destination ? String(destination._id) : null, distanceKm },
    serialize<PricingRule[]>(rules),
    settings.booking,
  );
  return {
    fare, distanceKm, distanceSource, settings,
    needsDistance: input.tripType !== "local_rental" && fare.total === null && !distanceKm,
    vehicleName: vehicle?.name ?? "",
  };
}
