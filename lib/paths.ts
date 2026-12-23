/** Public page addresses. They carry the search phrase of each page, so change one only together with a redirect in next.config.ts. */
export const PATHS = {
  about: "/taxi-company-in-patiala",
  services: "/taxi-service-in-patiala",
  fleet: "/car-rental-in-patiala",
  destinations: "/outstation-taxi-from-patiala",
  blog: "/patiala-travel-blog",
  reviews: "/patiala-taxi-reviews",
  contact: "/contact-taxi-in-patiala",
  booking: "/patiala-taxi-booking",
} as const;

const ROUTE = /^patiala-to-(.+)-taxi$/;
/** "shimla" becomes /patiala-to-shimla-taxi. */
export const routePath = (slug: string) => `/patiala-to-${slug}-taxi`;
export const routeSlug = (segment: string) => segment.match(ROUTE)?.[1];
export const isRoutePath = (path: string) => ROUTE.test(path.slice(1));
export const postPath = (slug: string) => `${PATHS.blog}/${slug}`;
