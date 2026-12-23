import "server-only";
import { createHash } from "node:crypto";
import { RateLimit } from "@/models/RateLimit";
import { connectDB } from "./mongodb";

/** Uses the address set by the hosting proxy. Hashed, so raw IPs are never stored. */
export function clientKey(req: Request) {
  const ip = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  return createHash("sha256").update(ip).digest("hex").slice(0, 24);
}

/** Fixed-window counter in MongoDB, so the limit holds across server instances. */
export async function rateLimit(name: string, key: string, limit: number, windowSeconds: number) {
  await connectDB();
  const slot = Math.floor(Date.now() / 1000 / windowSeconds);
  const id = `${name}:${key}:${slot}`;
  const bump = () =>
    RateLimit.findOneAndUpdate(
      { key: id },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((slot + 1) * windowSeconds * 1000) } },
      { upsert: true, returnDocument: "after" },
    ).lean();
  // Two first requests can race on the unique key; the loser simply retries.
  const row = await bump().catch(bump);
  return (row?.count ?? 1) <= limit;
}
