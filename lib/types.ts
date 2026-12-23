import type {
  AdminRole, BookingStatus, LeadSource, LeadStatus, PricingType, TripType, VehicleCategory,
} from "./constants";

/** Shapes as they look after `serialize()`: ids and dates are strings. */
type Doc = { _id: string; createdAt: string; updatedAt: string };

export type Vehicle = Doc & {
  name: string; category: VehicleCategory; image: string; description: string;
  passengers: number; luggage: number; ac: boolean; fuelType: string;
  startingPrice: number | null; isAvailable: boolean; isActive: boolean; isFeatured: boolean; order: number;
};

export type Place = { name: string; text: string; image: string; credit: string };

export type Destination = Doc & {
  name: string; slug: string; region: string; image: string; summary: string; description: string;
  distanceKm: number | null; startingPrice: number | null; imageCredit: string; travelTime: string; bestTime: string; places: Place[];
  isPublished: boolean; isPopular: boolean; order: number;
};

export type Service = Doc & {
  title: string; description: string; image: string; icon: string; startingPrice: number | null;
  tripType: TripType; isEnquiry: boolean; isActive: boolean; order: number;
};

export type Testimonial = Doc & {
  name: string; location: string; message: string; rating: number; photo: string; phone: string; isPending: boolean; isActive: boolean; order: number;
};
/** What visitors may see. */
export type PublicTestimonial = Omit<Testimonial, "phone" | "isPending">;

export type Faq = Doc & { question: string; answer: string; isActive: boolean; order: number };

export type BlogPost = Doc & {
  title: string; slug: string; excerpt: string; content: string; image: string; category: string; author: string; keyword: string;
  isPublished: boolean; publishedAt: string | null;
};
/** What lists need: everything except the full text. */
export type BlogSummary = Omit<BlogPost, "content"> & { minutes: number };

export type PricingRule = Doc & {
  name: string; type: PricingType; amount: number; mode: "flat" | "percent";
  vehicleCategory: VehicleCategory | ""; vehicle: string | null; tripType: TripType | "";
  destination: string | null; fromCity: string; includedHours: number | null; includedKm: number | null;
  isActive: boolean;
};

export type FareItem = { label: string; detail: string; amount: number };
export type DistanceSource = "destination" | "google" | "customer" | "admin" | "none";
export type Fare = {
  items: FareItem[];
  /** null means no active rule covers this trip, so the admin must quote it. */
  total: number | null;
  notes: string[];
};

export type Booking = Doc & {
  bookingId: string; requestId: string;
  customer: { name: string; phone: string; email: string };
  pickup: string; drop: string; tripType: TripType; pickupDate: string; pickupTime: string; returnDate: string;
  vehicleCategory: VehicleCategory; vehicle: string | null; vehicleName: string; passengers: number;
  rentalHours: number | null; waitingHours: number;
  distanceKm: number | null; distanceSource: DistanceSource;
  requirements: string; fare: Fare; finalFare: number | null; status: BookingStatus;
  statusHistory: { status: BookingStatus; at: string; by: string }[];
  adminNotes: string; seenByAdmin: boolean;
};

export type Lead = Doc & {
  name: string; phone: string; email: string; message: string; source: LeadSource; status: LeadStatus;
  notes: { text: string; by: string; at: string }[]; seenByAdmin: boolean;
};

export type AdminUser = { _id: string; name: string; email: string; role: AdminRole };

export type SiteSettings = {
  company: { name: string; tagline: string; description: string };
  branding: { logo: string };
  hero: { heading: string; subtitle: string; image: string };
  about: {
    intro: string; mission: string; vision: string; experience: string; image: string;
    trustPoints: { title: string; text: string }[];
  };
  contact: { phone: string; whatsapp: string; email: string; address: string; mapQuery: string; hours: string };
  social: { facebook: string; instagram: string; youtube: string; x: string };
  footer: { text: string; copyright: string };
  notifications: { emailEnabled: boolean; email: string };
  booking: {
    enabled: boolean; baseCity: string; idPrefix: string; minAdvanceHours: number; maxAdvanceDays: number;
    nightStart: string; nightEnd: string; fareNote: string;
  };
  website: { seoTitle: string; seoDescription: string; showTestimonials: boolean; showFaqs: boolean; whatsappMessage: string };
};
