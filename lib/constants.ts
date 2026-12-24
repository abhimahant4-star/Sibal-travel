/** Client-safe constants shared by the UI, validation and models. */

export const TRIP_TYPES = ["one_way", "round_trip", "local_rental"] as const;
export type TripType = (typeof TRIP_TYPES)[number];
export const TRIP_LABELS: Record<TripType, string> = {
  one_way: "One Way",
  round_trip: "Round Trip",
  local_rental: "Local Rental",
};

export const VEHICLE_CATEGORIES = ["Hatchback", "Sedan", "SUV", "MUV", "Luxury", "Tempo Traveller"] as const;
export type VehicleCategory = (typeof VEHICLE_CATEGORIES)[number];

export const FUEL_TYPES = ["", "Petrol", "Diesel", "CNG", "Hybrid", "Electric"] as const;

export const BOOKING_STATUSES = ["new", "pending", "confirmed", "completed", "cancelled"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];
export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  new: "New Booking",
  pending: "Pending",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const LEAD_STATUSES = ["new", "contacted", "interested", "converted", "not_interested"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];
export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  new: "New",
  contacted: "Contacted",
  interested: "Interested",
  converted: "Converted",
  not_interested: "Not Interested",
};

export const LEAD_SOURCES = ["contact_form", "package_enquiry"] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];
export const LEAD_SOURCE_LABELS: Record<LeadSource, string> = {
  contact_form: "Contact form",
  package_enquiry: "Package enquiry",
};

export const PRICING_TYPES = [
  "base_fare",
  "per_km",
  "minimum_charge",
  "min_km_per_day",
  "driver_allowance",
  "night_charge",
  "waiting_charge",
  "local_rental",
  "extra_hour",
  "fixed_destination",
  "extra_charge",
] as const;
export type PricingType = (typeof PRICING_TYPES)[number];

export const PRICING_META: Record<PricingType, { label: string; unit: string; help: string }> = {
  base_fare: { label: "Base fare", unit: "₹ per trip", help: "Flat amount added to one-way and round trips." },
  per_km: {
    label: "Per-kilometre rate",
    unit: "₹ per km",
    help: "Set separate one-way and round-trip rates by choosing a trip type. For local rentals this is the extra-km rate.",
  },
  minimum_charge: { label: "Minimum booking charge", unit: "₹ per trip", help: "Base fare plus distance never falls below this." },
  min_km_per_day: { label: "Minimum km per day", unit: "km per day", help: "Round trips are billed for at least this distance each day." },
  driver_allowance: { label: "Driver allowance", unit: "₹ per day", help: "Added for each day. Not added to fixed destination prices." },
  night_charge: { label: "Night charge", unit: "₹ per trip", help: "Added when pickup falls inside the night hours in Settings → Booking." },
  waiting_charge: { label: "Waiting charge", unit: "₹ per hour", help: "Shown to customers, and billed when you enter waiting hours on a booking." },
  local_rental: { label: "Local rental package", unit: "₹ per package", help: "A package with included hours and km, e.g. 8 hours / 80 km." },
  extra_hour: { label: "Local extra hour", unit: "₹ per hour", help: "Billed when a rental runs past the largest package." },
  fixed_destination: { label: "Fixed destination price", unit: "₹ per trip", help: "Replaces base, distance and driver allowance for one destination." },
  extra_charge: { label: "Extra charge", unit: "₹ or %", help: "Any other charge, such as tax or an airport fee. Every matching one is added." },
};

export const ADMIN_ROLES = ["owner", "manager"] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

export const SERVICE_ICONS = ["car", "route", "plane", "arrow", "repeat", "clock", "camera", "map"] as const;

export const TIME_ZONE = "Asia/Kolkata";
/** Widths kept ready for our own images. Anything wider gets the original. */
export const IMAGE_WIDTHS = [480, 960];
export const IMAGE_HOST = "images.unsplash.com";
/** Freely licensed photos of places. Each needs its credit shown. */
export const COMMONS_HOSTS = ["thumb.wikimedia.org", "upload.wikimedia.org"];
