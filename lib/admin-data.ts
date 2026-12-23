import "server-only";
import { Booking } from "@/models/Booking";
import { Lead } from "@/models/Lead";
import { Vehicle } from "@/models/Vehicle";
import { BOOKING_STATUSES, LEAD_SOURCES, LEAD_STATUSES, TIME_ZONE, type BookingStatus } from "./constants";
import { connectDB } from "./mongodb";
import type { Booking as BookingType, Lead as LeadType } from "./types";
import { digits, escapeRegex, serialize, todayIST } from "./utils";

export type Query = Record<string, string | string[] | undefined>;
const PER_PAGE = 15;
const one = (q: Query, k: string) => (typeof q[k] === "string" ? (q[k] as string).trim().slice(0, 100) : "");
const oneOf = <T extends string>(list: readonly T[], v: string) => list.find((x) => x === v) ?? "";
const isDay = (v: string) => (/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) ? v : "");

function search(q: string, fields: string[], phoneField: string) {
  const rx = { $regex: escapeRegex(q), $options: "i" };
  const or: Record<string, unknown>[] = fields.map((f) => ({ [f]: rx }));
  // "98765 43210" finds "+91-98765-43210".
  const n = digits(q);
  if (n.length >= 4 && /^[\d\s+()-]+$/.test(q)) or.push({ [phoneField]: { $regex: n.split("").join("\\D*") } });
  return or;
}

export async function listBookings(query: Query) {
  await connectDB();
  const params = {
    q: one(query, "q"), status: oneOf(BOOKING_STATUSES, one(query, "status")), by: one(query, "by") === "created" ? "created" : "",
    from: isDay(one(query, "from")), to: isDay(one(query, "to")),
  };
  const filter: Record<string, unknown> = {};
  if (params.status) filter.status = params.status;
  if (params.q) filter.$or = search(params.q, ["bookingId", "customer.name", "customer.email", "pickup", "drop"], "customer.phone");
  if (params.from || params.to) {
    if (params.by === "created")
      filter.createdAt = { ...(params.from && { $gte: new Date(`${params.from}T00:00:00+05:30`) }), ...(params.to && { $lte: new Date(`${params.to}T23:59:59.999+05:30`) }) };
    else filter.pickupDate = { ...(params.from && { $gte: params.from }), ...(params.to && { $lte: params.to }) };
  }
  const total = await Booking.countDocuments(filter);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number.parseInt(one(query, "page")) || 1));
  const rows = serialize<BookingType[]>(await Booking.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * PER_PAGE).limit(PER_PAGE).lean());
  return { rows, total, page, pages, params };
}

const LEAD_SORT: Record<string, Record<string, 1 | -1>> = { "": { createdAt: -1, _id: -1 }, oldest: { createdAt: 1, _id: 1 }, name: { name: 1, _id: 1 } };
export async function listLeads(query: Query) {
  await connectDB();
  const sort = one(query, "sort");
  const params = {
    q: one(query, "q"), status: oneOf(LEAD_STATUSES, one(query, "status")), source: oneOf(LEAD_SOURCES, one(query, "source")),
    sort: Object.hasOwn(LEAD_SORT, sort) ? sort : "",
  };
  const filter: Record<string, unknown> = {};
  if (params.status) filter.status = params.status;
  if (params.source) filter.source = params.source;
  if (params.q) filter.$or = search(params.q, ["name", "email", "message"], "phone");
  const total = await Lead.countDocuments(filter);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number.parseInt(one(query, "page")) || 1));
  const rows = serialize<LeadType[]>(await Lead.find(filter).collation({ locale: "en" }).sort(LEAD_SORT[params.sort]).skip((page - 1) * PER_PAGE).limit(PER_PAGE).lean());
  return { rows, total, page, pages, params };
}

export async function dashboard() {
  await connectDB();
  const today = todayIST();
  const days = Array.from({ length: 30 }, (_, i) => new Date(Date.parse(today) - (29 - i) * 86_400_000).toISOString().slice(0, 10));
  const months = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(`${today.slice(0, 7)}-01T00:00:00Z`);
    d.setUTCMonth(d.getUTCMonth() - (11 - i));
    return d.toISOString().slice(0, 7);
  });
  const [byStatus, leads, vehicles, trend, revenue, recentBookings, recentLeads] = await Promise.all([
    Booking.aggregate<{ _id: BookingStatus; n: number }>([{ $group: { _id: "$status", n: { $sum: 1 } } }]),
    Lead.countDocuments(),
    Vehicle.countDocuments(),
    Booking.aggregate<{ _id: string; n: number }>([
      { $match: { createdAt: { $gte: new Date(`${days[0]}T00:00:00+05:30`) } } },
      { $group: { _id: { $dateToString: { date: "$createdAt", format: "%Y-%m-%d", timezone: TIME_ZONE } }, n: { $sum: 1 } } },
    ]),
    Booking.aggregate<{ _id: string; n: number }>([
      { $match: { status: "completed", pickupDate: { $gte: `${months[0]}-01` } } },
      { $group: { _id: { $substrBytes: ["$pickupDate", 0, 7] }, n: { $sum: { $ifNull: ["$finalFare", { $ifNull: ["$fare.total", 0] }] } } } },
    ]),
    Booking.find().sort({ createdAt: -1 }).limit(6).lean(),
    Lead.find().sort({ createdAt: -1 }).limit(6).lean(),
  ]);
  const statusCount = Object.fromEntries(BOOKING_STATUSES.map((s) => [s, byStatus.find((x) => x._id === s)?.n ?? 0])) as Record<BookingStatus, number>;
  const label = (iso: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", { ...options, timeZone: "UTC" }).format(new Date(iso));
  return {
    statusCount, totalBookings: byStatus.reduce((s, x) => s + x.n, 0), leads, vehicles,
    trend: days.map((d) => ({ label: label(d, { day: "numeric", month: "short" }), full: label(d, { day: "numeric", month: "long" }), value: trend.find((t) => t._id === d)?.n ?? 0 })),
    revenue: months.map((m) => ({ label: label(`${m}-01`, { month: "short" }), full: label(`${m}-01`, { month: "long", year: "numeric" }), value: revenue.find((r) => r._id === m)?.n ?? 0 })),
    recentBookings: serialize<BookingType[]>(recentBookings), recentLeads: serialize<LeadType[]>(recentLeads),
  };
}
