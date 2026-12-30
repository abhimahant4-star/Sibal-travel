import assert from "node:assert/strict";
import { execFileSync, spawn, type ChildProcess } from "node:child_process";
import { rmSync } from "node:fs";
import { after, before, describe, test } from "node:test";
import mongoose from "mongoose";
import sharp from "sharp";
import { countPhrase } from "../lib/seo-copy";

/** Drives the production build over HTTP, on its own port and a throwaway database. Run `npm run build` first. */
const PORT = 3190;
const BASE = `http://localhost:${PORT}`;
const DB = `sibal_travel_e2e_${process.pid}`;
const URI = `mongodb://127.0.0.1:27017/${DB}`;
const PASSWORD = "e2e-Password-1";
const env = { ...process.env, MONGODB_URI: URI, AUTH_SECRET: "e2e-secret-e2e-secret-e2e-secret-e2e", GOOGLE_MAPS_API_KEY: "", SMTP_HOST: "", NEXT_PUBLIC_SITE_URL: BASE };
const node = (script: string, extra = {}) => execFileSync(process.execPath, ["--import", "tsx", script], { env: { ...env, ...extra }, stdio: "pipe" });

let server: ChildProcess;
let owner = "";
let manager = "";
let ip = 0;
type Res = { status: number; body: Record<string, any>; headers: Headers }; // eslint-disable-line @typescript-eslint/no-explicit-any
async function call(path: string, method = "GET", data?: unknown, headers: Record<string, string> = {}): Promise<Res> {
  const res = await fetch(BASE + path, {
    method, redirect: "manual",
    // A fresh address per call keeps the rate limiter out of tests that are not about it.
    headers: { origin: BASE, "x-real-ip": `10.0.${ip >> 8}.${ip++ & 255}`, ...(data instanceof FormData ? {} : { "content-type": "application/json" }), ...headers },
    body: data instanceof FormData ? data : data === undefined ? undefined : JSON.stringify(data),
  });
  const text = await res.text();
  let body;
  try { body = JSON.parse(text); } catch { body = { text }; }
  return { status: res.status, body, headers: res.headers };
}
const as = (cookie: string) => (path: string, method = "GET", data?: unknown) => call(path, method, data, { cookie });
async function login(email: string, password = PASSWORD) {
  const r = await call("/api/admin/login", "POST", { email, password });
  return { ...r, cookie: r.headers.get("set-cookie")?.split(";")[0] ?? "" };
}
const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
const trip = { pickup: "Leela Bhawan, Patiala", drop: "Delhi", tripType: "one_way", pickupDate: day(5), pickupTime: "09:00", vehicleCategory: "Sedan" };
let phone = 9000000000;
const booking = (o = {}) => ({ ...trip, name: "Test Person", phone: String(phone++), email: "t@example.com", passengers: 2, requestId: crypto.randomUUID(), expectedTotal: 3500, ...o });
const col = (name: string) => mongoose.connection.collection(name);

before(async () => {
  // Saved page data from an earlier run belongs to a database that no longer exists.
  rmSync(".next/cache/fetch-cache", { recursive: true, force: true });
  node("scripts/seed.ts");
  node("scripts/create-admin.ts", { ADMIN_EMAIL: "owner@example.com", ADMIN_PASSWORD: PASSWORD, ADMIN_NAME: "Owner", ADMIN_ROLE: "owner" });
  node("scripts/create-admin.ts", { ADMIN_EMAIL: "manager@example.com", ADMIN_PASSWORD: PASSWORD, ADMIN_NAME: "Manager", ADMIN_ROLE: "manager" });
  await mongoose.connect(URI);
  server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], { env, stdio: ["ignore", "ignore", "inherit"] });
  for (let i = 0; ; i++) {
    if (await fetch(BASE + "/robots.txt").then((r) => r.ok, () => false)) break;
    if (i > 100) throw new Error("Server did not start");
    await new Promise((r) => setTimeout(r, 200));
  }
  owner = (await login("owner@example.com")).cookie;
  manager = (await login("manager@example.com")).cookie;
  assert.ok(owner && manager, "both admins can sign in");
});
after(async () => {
  server?.kill();
  if (mongoose.connection.readyState === 1) await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe("public pages", () => {
  test("every page uses its search phrase, with one h1, a unique title and a good description", async () => {
    const routes = await col("destinations").find({ isPublished: true }).toArray();
    const posts = await col("blogposts").find({ isPublished: true }).toArray();
    const pages: [string, string][] = [
      ["/", "Patiala taxi"], ["/taxi-company-in-patiala", "taxi company in Patiala"], ["/taxi-service-in-patiala", "taxi service in Patiala"], ["/car-rental-in-patiala", "car rental in Patiala"], ["/outstation-taxi-from-patiala", "taxi from Patiala"],
      ["/patiala-travel-blog", "road trips from Patiala"], ["/patiala-taxi-reviews", "Sibal Travel reviews"], ["/contact-taxi-in-patiala", "taxi in Patiala"], ["/patiala-taxi-booking", "taxi booking in Patiala"],
      ...routes.map((r): [string, string] => [`/patiala-to-${r.slug}-taxi`, `Patiala to ${r.name} taxi`]),
      ...posts.map((p): [string, string] => [`/patiala-travel-blog/${p.slug}`, p.keyword]),
    ];
    const titles = new Set<string>();
    const report: string[] = [], few: string[] = [];
    for (const [path, phrase] of pages) {
      const html = (await call(path)).body.text as string;
      const pick = (re: RegExp) => (html.match(re)?.[1] ?? "").replace(/&amp;/g, "&").replace(/&#x27;/g, "'");
      const text = html.slice(html.indexOf("<main"), html.indexOf("</main>")).replace(/<(script|style|template)[\s\S]*?<\/\1>/g, " ").replace(/<!--.*?-->/g, "").replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'");
      const n = countPhrase(text, phrase), words = text.split(/\s+/).length, title = pick(/<title>(.*?)<\/title>/), description = pick(/name="description" content="([^"]*)"/);
      report.push(`${String(n).padStart(3)}x ${String(words).padStart(5)} words  ${title.length}/${description.length}  ${path}`);
      if (n < 10) few.push(`${path}: "${phrase}" is used ${n} times`);
      assert.equal(html.match(/<h1/g)?.length, 1, `${path}: h1`);
      assert.ok(title && !titles.has(title), `${path}: title "${title}"`);
      titles.add(title);
      assert.ok(description.length >= 70 && description.length <= 160, `${path}: description of ${description.length}`);
      assert.match(html, /<link rel="canonical"/);
      for (const [, json] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)) JSON.parse(json);
    }
    if (process.env.SEO_REPORT) console.log(report.join("\n"));
    assert.deepEqual(few, []);
  });
  test("all pages render, unknown pages are 404", async () => {
    const paths = ["/", "/taxi-company-in-patiala", "/taxi-service-in-patiala", "/car-rental-in-patiala", "/car-rental-in-patiala?category=SUV", "/outstation-taxi-from-patiala", "/outstation-taxi-from-patiala?q=zzz", "/patiala-to-agra-taxi", "/contact-taxi-in-patiala", "/patiala-taxi-reviews", "/patiala-travel-blog", "/patiala-travel-blog/one-way-round-trip-or-local-rental", "/patiala-taxi-booking", "/sitemap.xml", "/robots.txt", "/admin/login"];
    const results = await Promise.all(paths.map((p) => call(p)));
    results.forEach((r, i) => assert.equal(r.status, 200, paths[i]));
    assert.equal((await call("/nope")).status, 404);
    assert.equal((await call("/patiala-to-nope-taxi")).status, 404);
  });
  test("every image loads without the host's image service", async () => {
    const srcs = new Set<string>();
    for (const path of ["/", "/car-rental-in-patiala", "/taxi-service-in-patiala", "/taxi-company-in-patiala", "/patiala-taxi-reviews", "/patiala-travel-blog", "/photo-credits", "/patiala-taxi-booking", "/admin/login"]) {
      const html = (await call(path)).body.text as string;
      assert.ok(!html.includes("/_next/image"), path);
      for (const [, set] of html.matchAll(/(?:srcSet|src)="([^"]+)"/g))
        for (const part of set.split(", ")) if (/^\/(cars|logo|api\/media)\//.test(part)) srcs.add(part.split(" ")[0]);
    }
    assert.ok(srcs.size > 30, `only ${srcs.size} images`);
    for (const src of srcs) {
      const r = await fetch(BASE + src);
      assert.equal(r.status, 200, src);
      assert.match(r.headers.get("content-type") ?? "", /^image\//, src);
    }
  });
  test("the footer opens the admin panel in a new tab, behind the login", async () => {
    assert.match((await call("/")).body.text, /<a href="\/admin" target="_blank" rel="nofollow noopener"/);
    const r = await fetch(`${BASE}/admin`);
    assert.equal(new URL(r.url).pathname, "/admin/login");
  });
  test("old short addresses redirect for good", async () => {
    const moved = { "/services?a=1": "/taxi-service-in-patiala?a=1", "/destinations": "/outstation-taxi-from-patiala", "/destinations/agra": "/patiala-to-agra-taxi", "/blog/one-way-round-trip-or-local-rental": "/patiala-travel-blog/one-way-round-trip-or-local-rental", "/booking": "/patiala-taxi-booking" };
    for (const [from, to] of Object.entries(moved)) {
      const r = await fetch(BASE + from, { redirect: "manual" });
      assert.equal(r.status, 308, from);
      assert.equal((r.headers.get("location") ?? "").replace(BASE, ""), to);
    }
    const sitemap = (await call("/sitemap.xml")).body.text;
    assert.match(sitemap, /\/patiala-to-agra-taxi</);
    assert.ok(!sitemap.includes("/destinations"));
  });
  test("metadata and security headers", async () => {
    const { body, headers } = await call("/patiala-to-agra-taxi");
    assert.match(body.text, /<title>Patiala to Agra Taxi \| Sibal Travel<\/title>/);
    assert.match(body.text, /property="og:image"/);
    assert.match(headers.get("content-security-policy") ?? "", /frame-ancestors 'none'/);
  });
});

describe("routes from Patiala", () => {
  test("every route page shows its places and live fares", async () => {
    const routes = await col("destinations").find().toArray();
    assert.ok(routes.length >= 10);
    const pages = await Promise.all(routes.map((r) => call(`/patiala-to-${r.slug}-taxi`)));
    pages.forEach((p, i) => {
      assert.equal(p.status, 200, routes[i].name);
      assert.ok(routes[i].places.length >= 4 && p.body.text.includes(`Best places to visit in <!-- -->${routes[i].name}`), routes[i].name);
      assert.ok(p.body.text.includes(new Intl.NumberFormat("en-IN").format(100 + 11 * routes[i].distanceKm)), routes[i].name);
    });
    assert.match((await call("/")).body.text, /name="pickup"[^>]*value="Patiala"|value="Patiala"[^>]*name="pickup"/);
  });
  test("call and WhatsApp buttons follow the saved numbers", async () => {
    const save = (phone: string, whatsapp: string) => as(owner)("/api/admin/settings", "PATCH", { section: "contact", data: { phone, whatsapp, email: "", address: "", mapQuery: "", hours: "" } });
    const before = (await call("/patiala-to-shimla-taxi")).body.text;
    assert.ok(!before.includes("wa.me/") && !before.includes("tel:"));
    assert.equal((await save("+91 90000 00000", "9000000001")).status, 200);
    const page = (await call("/patiala-to-shimla-taxi")).body.text;
    assert.match(page, /href="tel:\+919000000000"/);
    assert.match(page, /wa\.me\/919000000001\?text=[^"]*Patiala%20to%20Shimla/);
    assert.equal((await save("", "")).status, 200);
  });
  test("places can be edited, and a nameless place is refused", async () => {
    const { _id, createdAt: _c, updatedAt: _u, __v, slug: _s, ...kasauli } = (await col("destinations").findOne({ slug: "kasauli" }))!; // eslint-disable-line @typescript-eslint/no-unused-vars
    const url = `/api/admin/content/destinations/${_id}`;
    const bad = await as(manager)(url, "PUT", { ...kasauli, places: [{ name: "", text: "x" }] });
    assert.deepEqual([bad.status, bad.body.errors["places.0.name"]], [422, "Enter the name of the place"]);
    assert.equal((await as(manager)(url, "PUT", { ...kasauli, places: [...kasauli.places, { name: "Sunset Point", text: "Evening views." }] })).status, 200);
    assert.match((await call("/patiala-to-kasauli-taxi")).body.text, /Sunset Point/);
  });
});

describe("fares", () => {
  const quote = (o = {}) => call("/api/fare-estimate", "POST", { ...trip, ...o });
  test("fixed price, saved distance, unknown distance, customer distance", async () => {
    assert.equal((await quote()).body.fare.total, 3500);
    const shimla = await quote({ drop: "Mall Road, Shimla" });
    assert.equal(shimla.body.distanceSource, "destination");
    assert.equal(shimla.body.fare.total, 100 + 180 * 13);
    assert.equal((await quote({ drop: "Nowhere" })).body.needsDistance, true);
    const own = await quote({ drop: "Nowhere", distanceKm: 50 });
    assert.deepEqual([own.body.distanceSource, own.body.fare.total], ["customer", 750]);
  });
  test("a customer cannot shorten a known route", async () => assert.equal((await quote({ drop: "Shimla", distanceKm: 1 })).body.distanceKm, 180));
  test("bad input is refused", async () => {
    assert.equal((await quote({ pickupDate: "2026-02-31" })).status, 422);
    assert.equal((await quote({ tripType: "round_trip" })).body.errors.returnDate, "Choose a return date");
    assert.equal((await quote({ pickup: { $gt: "" } })).status, 422);
  });
});

describe("booking", () => {
  test("creates a private, unconfirmed booking", async () => {
    const r = await call("/api/bookings", "POST", booking({ requirements: "<script>x</script>Child seat" }));
    assert.equal(r.status, 201);
    assert.match(r.body.bookingId, /^ST-\d{6}-[2-9A-HJ-NP-Z]{5}$/);
    const doc = await col("bookings").findOne({ bookingId: r.body.bookingId });
    assert.equal(doc?.status, "new");
    assert.equal(doc?.fare.total, 3500);
    assert.ok(!doc?.requirements.includes("<"));
    const page = await call(r.body.url);
    assert.equal(page.status, 200);
    assert.match(page.body.text, /not confirmed yet/);
    assert.equal((await call(`/booking-confirmation/${r.body.bookingId}`)).status, 404);
    assert.equal((await call(`/booking-confirmation/${r.body.bookingId}?key=guess`)).status, 404);
  });
  test("a tampered fare is refused", async () => {
    const r = await call("/api/bookings", "POST", booking({ expectedTotal: 1 }));
    assert.deepEqual([r.status, r.body.code, r.body.quote.fare.total], [409, "FARE_CHANGED", 3500]);
  });
  test("five simultaneous clicks make one booking", async () => {
    const b = booking();
    const all = await Promise.all(Array.from({ length: 5 }, () => call("/api/bookings", "POST", b)));
    assert.equal(new Set(all.map((r) => r.body.bookingId)).size, 1);
    assert.equal(await col("bookings").countDocuments({ requestId: b.requestId }), 1);
  });
  test("the same trip sent again is refused", async () => {
    const b = booking();
    assert.equal((await call("/api/bookings", "POST", b)).status, 201);
    assert.equal((await call("/api/bookings", "POST", { ...b, requestId: crypto.randomUUID() })).body.code, "DUPLICATE");
  });
  test("past dates, too many passengers, bots and other sites are refused", async () => {
    assert.equal((await call("/api/bookings", "POST", booking({ pickupDate: day(-2) }))).status, 422);
    assert.ok((await call("/api/bookings", "POST", booking({ passengers: 9 }))).body.errors.passengers);
    assert.equal((await call("/api/bookings", "POST", booking({ website: "spam" }))).status, 400);
    assert.equal((await call("/api/bookings", "POST", booking(), { origin: "https://evil.example" })).status, 403);
  });
});

describe("admin access", () => {
  test("every admin API refuses visitors", async () => {
    const routes: [string, string][] = [["/api/admin/settings", "PATCH"], ["/api/admin/upload", "POST"], ["/api/admin/profile", "PATCH"], ["/api/admin/password", "POST"], ["/api/admin/notifications", "GET"], ["/api/admin/bookings/x", "PATCH"], ["/api/admin/bookings/x", "PUT"], ["/api/admin/bookings/x", "DELETE"], ["/api/admin/leads/x", "PATCH"], ["/api/admin/leads/x", "DELETE"], ["/api/admin/content/vehicles", "POST"], ["/api/admin/content/vehicles/x", "PUT"], ["/api/admin/content/vehicles/x", "DELETE"], ["/api/admin/logout", "POST"]];
    for (const [path, method] of routes) {
      assert.equal((await call(path, method, method === "GET" ? undefined : {})).status, 401, path);
      assert.equal((await call(path, method, method === "GET" ? undefined : {}, { cookie: "sibal_admin=forged" })).status, 401, path);
    }
  });
  test("admin pages send visitors to sign in, and render for the owner", async () => {
    const pages = ["dashboard", "bookings", "leads", "vehicles", "destinations", "blog", "reviews", "pricing", "content", "content?tab=services", "settings", "settings?tab=booking"].map((p) => `/admin/${p}`);
    for (const r of await Promise.all(pages.map((p) => call(p)))) assert.match(r.headers.get("location") ?? "", /\/admin\/login$/);
    (await Promise.all(pages.map((p) => as(owner)(p)))).forEach((r, i) => assert.equal(r.status, 200, pages[i]));
  });
  test("wrong password fails, session cookie is protected, passwords are hashed", async () => {
    assert.equal((await login("owner@example.com", "wrong")).status, 401);
    assert.equal((await login("nobody@example.com")).status, 401);
    const set = (await login("owner@example.com")).headers.get("set-cookie") ?? "";
    assert.match(set, /HttpOnly/i); assert.match(set, /Secure/i); assert.match(set, /SameSite=lax/i);
    assert.match((await col("admins").findOne({ email: "owner@example.com" }))?.passwordHash, /^\$2[aby]\$12\$/);
  });
  test("a manager cannot change prices or settings, or delete", async () => {
    const m = as(manager);
    assert.equal((await m("/api/admin/content/pricing", "POST", { name: "x", type: "base_fare", amount: 1 })).status, 403);
    assert.equal((await m("/api/admin/settings", "PATCH", { section: "social", data: {} })).status, 403);
    assert.equal((await m("/api/admin/bookings/x", "DELETE")).status, 403);
    assert.equal((await m("/api/admin/content/faqs/000000000000000000000000", "DELETE")).status, 403);
  });
  test("cross-site admin requests are refused", async () => assert.equal((await call("/api/admin/content/faqs", "POST", {}, { cookie: owner, origin: "https://evil.example" })).status, 403));
  test("repeated sign-in attempts are limited", async () => {
    const statuses = [];
    for (let i = 0; i < 11; i++) statuses.push((await call("/api/admin/login", "POST", { email: "x@example.com", password: "x" }, { "x-real-ip": "10.9.9.9" })).status);
    assert.deepEqual([statuses[9], statuses[10]], [401, 429]);
  });
});

describe("admin work", () => {
  test("bookings: status, edit with recalculated fare, final fare, revenue, delete", async () => {
    const o = as(owner);
    const { bookingId, url } = (await call("/api/bookings", "POST", booking({ name: "Zebra Findme" }))).body;
    assert.equal((await o(`/api/admin/bookings/${bookingId}`, "PATCH", { status: "confirmed" })).status, 200);
    assert.match((await call(url)).body.text, /Your booking is confirmed/);
    assert.equal((await o(`/api/admin/bookings/${bookingId}`, "PATCH", { status: "hacked" })).status, 422);
    const edit = { ...trip, drop: "Shimla", distanceKm: 100, name: "Zebra Findme", phone: "9876543210", email: "t@example.com", passengers: 2, waitingHours: 2, finalFare: 1700, adminNotes: "secret-note" };
    assert.equal((await o(`/api/admin/bookings/${bookingId}`, "PUT", edit)).status, 200);
    const doc = await col("bookings").findOne({ bookingId });
    assert.equal(doc?.fare.total, 100 + 1300 + 200);
    assert.equal(doc?.statusHistory.length, 2);
    const customer = (await call(url)).body.text;
    assert.match(customer, /1,700/);
    assert.ok(!customer.includes("secret-note"));
    assert.match((await o(`/admin/bookings/${bookingId}`)).body.text, /secret-note/);
    assert.match((await o("/admin/bookings?q=98765+43210")).body.text, new RegExp(bookingId));
    assert.ok(!(await o("/admin/bookings?q=zebra&status=cancelled")).body.text.includes(bookingId));
    assert.match((await o(`/admin/bookings?q=zebra&from=${day(4)}&to=${day(6)}`)).body.text, new RegExp(bookingId));
    assert.equal((await o(`/api/admin/bookings/${bookingId}`, "DELETE")).status, 200);
    assert.equal((await call(url)).status, 404);
  });
  test("leads: saved, status, notes, search", async () => {
    const o = as(owner);
    assert.equal((await call("/api/leads", "POST", { name: "Lead One", phone: "9811111111", message: "Kashmir (3 days)" })).status, 201);
    assert.equal((await call("/api/leads", "POST", { name: "", phone: "1", message: "" })).status, 422);
    const lead = await col("leads").findOne({ name: "Lead One" });
    assert.equal((await o(`/api/admin/leads/${lead?._id}`, "PATCH", { status: "interested", note: "Call Monday" })).status, 200);
    const now = await col("leads").findOne({ _id: lead?._id });
    assert.deepEqual([now?.status, now?.notes[0].text, now?.notes[0].by], ["interested", "Call Monday", "Owner"]);
    assert.match((await o("/admin/leads?q=(3+days")).body.text, /Lead One/);
    assert.equal((await o(`/api/admin/leads/${lead?._id}`, "DELETE")).status, 200);
  });
  test("reviews: posted hidden, approved, phone stays private", async () => {
    const o = as(owner);
    const review = { name: "Zoya Rider", location: "Patiala", phone: "9822222222", rating: 4, message: "Smooth ride <b>to Shimla</b>" };
    const png = await sharp({ create: { width: 900, height: 600, channels: 3, background: "#075b36" } }).png().toBuffer();
    const post = (data: object, photo?: Buffer) => {
      const form = new FormData();
      form.set("review", JSON.stringify(data));
      if (photo) form.set("photo", new File([new Uint8Array(photo)], "me.png"));
      return call("/api/reviews", "POST", form);
    };
    const files = () => col("media").countDocuments();
    const start = await files();
    const shown = async () => (await Promise.all(["/patiala-taxi-reviews", "/"].map((p) => call(p)))).map((r) => r.body.text);
    assert.equal((await post({ ...review, rating: 0 }, png)).body.errors.rating, "Choose a rating");
    assert.equal((await post({ ...review, website: "spam" }, png)).status, 400);
    assert.equal((await post(review, Buffer.from("not an image"))).status, 422);
    assert.equal((await post(review, Buffer.alloc(5_000_000))).status, 413);
    assert.equal((await call("/api/reviews", "POST", { ...review })).status, 400);
    assert.equal(await files(), start, "refused reviews leave no photo behind");
    assert.equal((await post({ ...review, isActive: true, isPending: false, photo: "/logo/x.png" }, png)).status, 201);
    const doc = await col("testimonials").findOne({ name: "Zoya Rider" });
    assert.deepEqual([doc?.isActive, doc?.isPending, doc?.message], [false, true, "Smooth ride to Shimla"]);
    const saved = await col("media").findOne({ uploadedBy: "customer review" });
    assert.equal(doc?.photo, `/api/media/${saved?._id}`);
    assert.deepEqual(await sharp(saved!.data.buffer).metadata().then((m) => [m.format, m.width, m.height]), ["webp", 400, 400]);
    for (const page of await shown()) assert.ok(!page.includes("Zoya Rider"));
    assert.equal((await o("/api/admin/notifications")).body.reviews, 1);
    assert.match((await o("/admin/reviews")).body.text, /waiting for approval/);
    assert.equal((await call(`/api/admin/content/testimonials/${doc?._id}`, "PATCH", { isActive: true })).status, 401);
    assert.equal((await as(manager)(`/api/admin/content/testimonials/${doc?._id}`, "PATCH", { isActive: true })).status, 200);
    for (const page of await shown()) { assert.match(page, /Zoya Rider/); assert.ok(page.includes(String(saved?._id))); assert.ok(!page.includes("9822222222")); }
    for (const [query, width] of [["?w=480", 400], ["?w=7", 400], ["", 400]] as const) {
      const r: Response = await fetch(`${BASE}${doc?.photo}${query}`);
      assert.deepEqual([r.status, r.headers.get("content-type"), (await sharp(await r.arrayBuffer()).metadata()).width], [200, "image/webp", width], query);
      assert.match(r.headers.get("cache-control") ?? "", /s-maxage/);
    }
    assert.equal((await o("/api/admin/notifications")).body.reviews, 0);
    const edit = (photo: string) => o(`/api/admin/content/testimonials/${doc?._id}`, "PUT", { name: "Zoya Rider", message: "Edited", rating: 4, photo });
    assert.equal((await edit(doc?.photo)).status, 200);
    assert.equal(await files(), start + 1, "an unchanged photo is kept");
    assert.equal((await edit("")).status, 200);
    assert.equal(await files(), start, "a removed photo is deleted");
    assert.equal((await post({ ...review, name: "Second Rider" }, png)).status, 201);
    const second = await col("testimonials").findOne({ name: "Second Rider" });
    assert.equal((await o(`/api/admin/content/testimonials/${second?._id}`, "DELETE")).status, 200);
    assert.equal(await files(), start, "a deleted review takes its photo with it");
    assert.equal((await o(`/api/admin/content/testimonials/${doc?._id}`, "DELETE")).status, 200);
  });
  test("a price change reaches the next estimate, and can be switched off", async () => {
    const o = as(owner);
    const q = async () => (await call("/api/fare-estimate", "POST", { ...trip, vehicleCategory: "SUV", drop: "Shimla" })).body.fare.total;
    const first = await q();
    const { id } = (await o("/api/admin/content/pricing", "POST", { name: "Festival fee", type: "extra_charge", amount: 500 })).body;
    assert.equal(await q(), first + 500);
    await o(`/api/admin/content/pricing/${id}`, "PATCH", { isActive: false });
    assert.equal(await q(), first);
    assert.equal((await o(`/api/admin/content/pricing/${id}`, "DELETE")).status, 200);
  });
  test("content changes show on the public site at once", async () => {
    const o = as(owner);
    await call("/car-rental-in-patiala");
    const v = { name: "Zephyr Test Car", category: "SUV", passengers: 5 };
    const { id } = (await o("/api/admin/content/vehicles", "POST", v)).body;
    assert.match((await call("/car-rental-in-patiala")).body.text, /Zephyr Test Car/);
    await o(`/api/admin/content/vehicles/${id}`, "PATCH", { isActive: false });
    assert.ok(!(await call("/car-rental-in-patiala")).body.text.includes("Zephyr Test Car"));
    assert.equal((await o(`/api/admin/content/vehicles/${id}`, "PUT", { ...v, image: "https://evil.example/x.png" })).status, 422);
    assert.equal((await o(`/api/admin/content/vehicles/${id}`, "DELETE")).status, 200);
    const contact = { phone: "+91 98765 00000", whatsapp: "9876500000", email: "", address: "", mapQuery: "", hours: "" };
    assert.ok(!(await call("/")).body.text.includes("wa.me"));
    assert.equal((await o("/api/admin/settings", "PATCH", { section: "contact", data: contact })).status, 200);
    assert.match((await call("/")).body.text, /wa\.me\/919876500000/);
    assert.equal((await o("/api/admin/settings", "PATCH", { section: "social", data: { facebook: "javascript:alert(1)", instagram: "", youtube: "", x: "" } })).status, 422);
  });
  test("a destination used by a price cannot be deleted", async () => {
    const delhi = await col("destinations").findOne({ slug: "delhi" });
    assert.equal((await as(owner)(`/api/admin/content/destinations/${delhi?._id}`, "DELETE")).status, 409);
  });
  test("uploads: images are converted, anything else is refused", async () => {
    const form = (data: Uint8Array<ArrayBuffer>, name: string) => { const f = new FormData(); f.set("file", new File([data], name)); return f; };
    const png = new Uint8Array(await sharp({ create: { width: 30, height: 20, channels: 3, background: "#075b36" } }).png().toBuffer());
    const up = await as(owner)("/api/admin/upload", "POST", form(png, "a.png"));
    assert.equal(up.status, 201);
    assert.equal((await fetch(BASE + up.body.url)).headers.get("content-type"), "image/webp");
    const text = (s: string) => new Uint8Array(new TextEncoder().encode(s));
    assert.equal((await as(owner)("/api/admin/upload", "POST", form(text("not an image"), "a.png"))).status, 422);
    assert.equal((await as(owner)("/api/admin/upload", "POST", form(text('<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>'), "a.svg"))).status, 422);
  });
  test("blog: draft stays private, publish, edit keeps the link, delete", async () => {
    const o = as(owner);
    const post = { title: "Zephyr Valley Guide", content: "Intro text.\n\n## Best time\n\n- **March** to May\n\n[bad](javascript:alert(1)) <img src=x onerror=alert(1)>", category: "Guides" };
    assert.equal((await call("/api/admin/content/blog", "POST", post)).status, 401);
    assert.equal((await o("/api/admin/content/blog", "POST", { title: "x", content: "" })).status, 422);
    const { id } = (await o("/api/admin/content/blog", "POST", post)).body;
    const url = "/patiala-travel-blog/zephyr-valley-guide";
    assert.equal((await call(url)).status, 404);
    assert.ok(!(await call("/patiala-travel-blog")).body.text.includes("Zephyr Valley"));
    await o(`/api/admin/content/blog/${id}`, "PATCH", { isPublished: true });
    const page = await call(url);
    assert.equal(page.status, 200);
    assert.match(page.body.text, /<h2[^>]*>.*?Best time/);
    assert.match(page.body.text, /<strong[^>]*>March/);
    assert.ok(!/href="javascript:|<img src=x/i.test(page.body.text));
    assert.match((await call("/patiala-travel-blog?category=Guides")).body.text, /Zephyr Valley Guide/);
    assert.match((await call("/sitemap.xml")).body.text, /zephyr-valley-guide/);
    const first = await col("blogposts").findOne({ slug: "zephyr-valley-guide" });
    assert.ok(first?.publishedAt && first.excerpt.startsWith("Intro text."));
    assert.equal((await o(`/api/admin/content/blog/${id}`, "PUT", { ...post, title: "Renamed Guide", isPublished: true })).status, 200);
    assert.match((await call(url)).body.text, /Renamed Guide/);
    assert.deepEqual((await col("blogposts").findOne({ slug: "zephyr-valley-guide" }))?.publishedAt, first.publishedAt);
    const twin = (await o("/api/admin/content/blog", "POST", post)).body.id;
    assert.ok(await col("blogposts").findOne({ slug: "zephyr-valley-guide-2" }));
    assert.equal((await as(manager)(`/api/admin/content/blog/${id}`, "DELETE")).status, 403);
    for (const x of [id, twin]) assert.equal((await o(`/api/admin/content/blog/${x}`, "DELETE")).status, 200);
    assert.equal((await call(url)).status, 404);
  });
  test("changing a password signs out other sessions", async () => {
    const [a, b] = [(await login("manager@example.com")).cookie, (await login("manager@example.com")).cookie];
    assert.equal((await as(a)("/api/admin/password", "POST", { currentPassword: "nope", newPassword: "another-Pass-2" })).status, 422);
    assert.equal((await as(a)("/api/admin/password", "POST", { currentPassword: PASSWORD, newPassword: "short1" })).status, 422);
    assert.equal((await as(a)("/api/admin/password", "POST", { currentPassword: PASSWORD, newPassword: "another-Pass-2" })).status, 200);
    assert.equal((await as(b)("/api/admin/notifications")).status, 401);
    assert.equal((await login("manager@example.com")).status, 401);
    assert.equal((await login("manager@example.com", "another-Pass-2")).status, 200);
  });
});
