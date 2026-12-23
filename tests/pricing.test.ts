import assert from "node:assert/strict";
import { test } from "node:test";
import { computeFare, isNight, placeIsIn, tripDays, type FareInput } from "../lib/pricing";
import type { PricingRule } from "../lib/types";

const night = { nightStart: "22:00", nightEnd: "06:00" };
let n = 0;
const rule = (r: Partial<PricingRule>): PricingRule => ({
  _id: String(++n), createdAt: "", updatedAt: String(n).padStart(4, "0"), name: r.type ?? "", type: "per_km", amount: 0, mode: "flat",
  vehicleCategory: "", vehicle: null, tripType: "", destination: null, fromCity: "", includedHours: null, includedKm: null, isActive: true, ...r,
});
const trip = (t: Partial<FareInput> = {}): FareInput => ({
  tripType: "one_way", vehicleCategory: "Sedan", pickup: "Delhi", distanceKm: 100, pickupDate: "2026-01-10", pickupTime: "10:00", ...t,
});
const total = (t: Partial<FareInput>, r: PricingRule[]) => computeFare(trip(t), r, night).total;

test("base plus distance", () => assert.equal(total({}, [rule({ amount: 12 }), rule({ type: "base_fare", amount: 200 })]), 1400));
test("no per-km rule means no price", () => assert.equal(total({}, [rule({ type: "base_fare", amount: 200 })]), null));
test("no distance means no price", () => assert.equal(total({ distanceKm: null }, [rule({ amount: 12 })]), null));
test("inactive rules are ignored", () => assert.equal(total({}, [rule({ amount: 12 }), rule({ type: "base_fare", amount: 200, isActive: false })]), 1200));
test("category beats general, vehicle beats category", () => {
  const r = [rule({ amount: 15, vehicle: "v1" }), rule({ amount: 12, vehicleCategory: "Sedan" }), rule({ amount: 10 })];
  assert.equal(total({}, r), 1200);
  assert.equal(total({ vehicleId: "v1" }, r), 1500);
  assert.equal(total({ vehicleCategory: "SUV" }, r), 1000);
});
test("newest wins between equal rules", () => assert.equal(total({}, [rule({ amount: 10 }), rule({ amount: 11 })]), 1100));
test("minimum charge tops up, and only when needed", () => {
  const r = [rule({ amount: 10 }), rule({ type: "minimum_charge", amount: 800 })];
  assert.equal(total({ distanceKm: 20 }, r), 800);
  assert.equal(total({ distanceKm: 100 }, r), 1000);
});
test("round trip doubles distance, applies daily minimum and driver days", () => {
  const r = [rule({ amount: 10 }), rule({ type: "min_km_per_day", amount: 250 }), rule({ type: "driver_allowance", amount: 300 })];
  assert.equal(total({ tripType: "round_trip", returnDate: "2026-01-12" }, r), 7500 + 900);
  assert.equal(total({ tripType: "round_trip", returnDate: "2026-01-10", distanceKm: 300 }, r), 6000 + 300);
});
test("fixed destination replaces distance and driver, honours origin and trip type", () => {
  const r = [rule({ amount: 10 }), rule({ type: "driver_allowance", amount: 300 }), rule({ type: "fixed_destination", amount: 3500, destination: "d1", tripType: "one_way", fromCity: "Delhi" })];
  assert.equal(total({ destinationId: "d1" }, r), 3500);
  assert.equal(total({ destinationId: "d1", distanceKm: null }, r), 3500);
  assert.equal(total({ destinationId: "d1", pickup: "Mumbai" }, r), 1300);
  assert.equal(total({ destinationId: "d2" }, r), 1300);
  assert.equal(total({ destinationId: "d1", tripType: "round_trip", returnDate: "2026-01-10" }, r), 2300);
});
test("night charge follows pickup time", () => {
  const r = [rule({ amount: 10 }), rule({ type: "night_charge", amount: 250 })];
  assert.equal(total({ pickupTime: "23:30" }, r), 1250);
  assert.equal(total({ pickupTime: "05:59" }, r), 1250);
  assert.equal(total({ pickupTime: "06:00" }, r), 1000);
});
test("local rental picks the smallest package that fits, then extra hours", () => {
  const p = { type: "local_rental" as const, tripType: "local_rental" as const };
  const r = [rule({ ...p, amount: 1200, includedHours: 4 }), rule({ ...p, amount: 2000, includedHours: 8 }), rule({ type: "extra_hour", amount: 150 })];
  const t = { tripType: "local_rental" as const, distanceKm: null };
  assert.equal(total({ ...t, rentalHours: 3 }, r), 1200);
  assert.equal(total({ ...t, rentalHours: 5 }, r), 2000);
  assert.equal(total({ ...t, rentalHours: 10 }, r), 2300);
  assert.equal(total({ ...t, rentalHours: 10 }, r.slice(0, 2)), null);
});
test("waiting is billed only when entered", () => {
  const r = [rule({ amount: 10 }), rule({ type: "waiting_charge", amount: 100 })];
  assert.equal(total({}, r), 1000);
  assert.equal(total({ waitingHours: 3 }, r), 1300);
});
test("extras stack and percentages apply once to the subtotal", () => {
  const x = { type: "extra_charge" as const };
  const r = [rule({ amount: 10 }), rule({ ...x, amount: 100 }), rule({ ...x, amount: 5, mode: "percent" }), rule({ ...x, amount: 10, mode: "percent" })];
  assert.equal(total({}, r), 1100 + 55 + 110);
});
test("line items always add up to the total", () => {
  const f = computeFare(trip({ distanceKm: 33.3 }), [rule({ amount: 11.7 }), rule({ type: "extra_charge", amount: 5, mode: "percent" })], night);
  assert.equal(f.items.reduce((s, i) => s + i.amount, 0), f.total);
});
test("helpers", () => {
  assert.ok(placeIsIn("IGI Airport, New Delhi", "Delhi"));
  assert.ok(!placeIsIn("Delhi Road, Meerut", "Delhi"));
  assert.ok(!placeIsIn("Anywhere", ""));
  assert.equal(tripDays("2026-01-31", "2026-02-01"), 2);
  assert.ok(!isNight("12:00", { nightStart: "00:00", nightEnd: "00:00" }));
  assert.ok(isNight("02:00", { nightStart: "01:00", nightEnd: "05:00" }));
});
