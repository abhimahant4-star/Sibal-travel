# Sibal Travel

Taxi booking website and admin panel. Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, MongoDB with Mongoose.

## Set up

Needs Node 20.9 or later and a MongoDB database (Atlas or local).

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in `MONGODB_URI`, `AUTH_SECRET` and `NEXT_PUBLIC_SITE_URL`.
3. `npm run seed` adds sample content. It only fills empty collections and never overwrites anything.
4. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env.local`, then run `npm run admin:create`. Running it again resets that password.
5. `npm run dev`, then open the site, and `/admin` for the panel.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` / `build` / `start` | Develop, build, run the build |
| `npm test` | Fare calculation tests |
| `npm run test:e2e` | Full API and page tests. Needs `npm run build` first and a local MongoDB. Uses its own temporary database |
| `npm run lint` / `typecheck` | Static checks |

## How fares work

Every price is a rule in Admin, Pricing. `lib/pricing.ts` does the calculation and `lib/fare-service.ts` loads the rules; both run only on the server.

- The most specific active rule of each type wins: named vehicle, then category, then trip type, then newest. Extra charges all add up.
- One way: base fare + distance × rate, raised to the minimum charge, + driver allowance.
- Round trip: the same with double the distance, or minimum km per day × days if that is more.
- Local rental: the smallest package that covers the hours, + extra hours.
- A fixed destination price replaces base fare, distance and driver allowance.
- Night, waiting and extra charges are added last. Percentages apply to everything before them.

Distance comes from the first of these that is available:

1. The route's saved distance, when the pickup is in the base city (Settings, Booking).
2. Google Routes, when `GOOGLE_MAPS_API_KEY` is set.
3. The customer's own figure, which is marked for the admin to check.

If no rule covers a trip, the customer can still send the request and the admin sets the fare.

## Roles

- **Owner**: everything.
- **Manager**: bookings, leads, vehicles, routes, blog, services, reviews and FAQs. No pricing, settings or deleting.

## Before going live

- Replace the sample prices, distances, vehicles, photos and reviews.
- Add your phone, WhatsApp, email and address in Website content, Contact and footer. They are hidden until set.
- Set `NEXT_PUBLIC_SITE_URL` to the real address **before building**.
- Use a new `AUTH_SECRET`, and remove `ADMIN_PASSWORD` from the environment.
- For email alerts, set the `SMTP_*` values and turn alerts on in Settings, Notifications.
- Host behind a proxy that sets `X-Real-IP` or `X-Forwarded-For` itself (Vercel does). Rate limits rely on it.

## Where things are

```
app/(site)      public pages          app/admin       admin panel
app/api         public and admin APIs components      UI, grouped by area
lib             pricing, auth, validation, data access
models          MongoDB models        scripts, tests  seed, admin creation, tests
```

Uploaded images are resized and stored in MongoDB, so they work on hosts without permanent disk storage.
WhatsApp uses click-to-chat links: it opens a message ready to send, and nothing is sent automatically.
