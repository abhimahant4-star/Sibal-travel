import type { SiteSettings } from "./types";

export const unsplash = (id: string, w = 1600) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

/**
 * Used until the owner saves their own values in the admin panel.
 * Contact details are deliberately blank: the site hides them until they are real.
 */
export const DEFAULT_SETTINGS: SiteSettings = {
  company: {
    name: "Sibal Travel",
    tagline: "Ride. Explore. Discover.",
    description: "Patiala taxi service for outstation trips, sightseeing and airport transfers.",
  },
  branding: { logo: "/logo/sibal-travel.png" },
  hero: {
    heading: "Your Journey, Our Responsibility.",
    subtitle: "Taxis from Patiala to Delhi, Shimla, Manali, Amritsar and beyond. See the fare before you book.",
    image: unsplash("1506905925346-21bda4d32df4", 2000),
  },
  about: {
    intro:
      "Sibal Travel is a taxi and travel company based in Patiala, Punjab. We handle everything from a short ride across town to a week in the mountains, with local rentals, outstation trips, airport transfers and sightseeing in between.",
    mission:
      "To make every trip easy to plan and comfortable to take, with a clear price before you book and a person to call when plans change.",
    vision: "To be the first number our customers think of whenever they need to be somewhere.",
    experience:
      "Hill roads, early flights, family holidays and wedding convoys all need something different. We plan the vehicle, the route and the timing around the trip you are actually taking.",
    image: unsplash("1449965408869-eaa3f722e40d", 1400),
    trustPoints: [
      { title: "A clear estimate first", text: "See each part of the fare before you send a booking request." },
      { title: "Confirmed by a person", text: "Our team checks every request before it becomes a booking." },
      { title: "A vehicle that fits", text: "Choose by seats, luggage and budget, from hatchbacks to group travel." },
      { title: "No account needed", text: "Send your trip details and keep your booking ID. That is all it takes." },
    ],
  },
  contact: { phone: "", whatsapp: "", email: "", address: "", mapQuery: "", hours: "" },
  social: { facebook: "", instagram: "", youtube: "", x: "" },
  footer: {
    text: "Taxis from Patiala to Delhi, the hills and beyond, planned around you.",
    copyright: "Sibal Travel. All rights reserved.",
  },
  notifications: { emailEnabled: false, email: "" },
  booking: {
    enabled: true,
    baseCity: "Patiala",
    idPrefix: "ST",
    minAdvanceHours: 2,
    maxAdvanceDays: 180,
    nightStart: "22:00",
    nightEnd: "06:00",
    fareNote:
      "This is an estimate. Tolls, parking and state taxes may be extra, and the final fare is confirmed by our team.",
  },
  website: {
    seoTitle: "Patiala Taxi Service to Delhi, Shimla and Manali | Sibal Travel",
    seoDescription:
      "Book a taxi from Patiala to Delhi, Shimla, Manali, Amritsar, Chandigarh and more. See your fare first, then book online, by phone or on WhatsApp.",
    showTestimonials: true,
    showFaqs: true,
    whatsappMessage: "Hello Sibal Travel, I would like to book a taxi from Patiala.",
  },
};
