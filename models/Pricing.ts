import { Schema } from "mongoose";
import { PRICING_TYPES, TRIP_TYPES, VEHICLE_CATEGORIES } from "@/lib/constants";
import type { PricingRule } from "@/lib/types";
import { getModel } from "./helpers";

/** One document is one rule. Empty targeting fields mean "applies to all". */
const schema = new Schema(
  {
    name: { type: String, required: true, maxlength: 100 },
    type: { type: String, enum: PRICING_TYPES, required: true },
    amount: { type: Number, required: true, min: 0 },
    mode: { type: String, enum: ["flat", "percent"], default: "flat" },
    vehicleCategory: { type: String, enum: ["", ...VEHICLE_CATEGORIES], default: "" },
    vehicle: { type: Schema.Types.ObjectId, ref: "Vehicle", default: null },
    tripType: { type: String, enum: ["", ...TRIP_TYPES], default: "" },
    destination: { type: Schema.Types.ObjectId, ref: "Destination", default: null },
    fromCity: { type: String, default: "", maxlength: 80 },
    includedHours: { type: Number, default: null },
    includedKm: { type: Number, default: null },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);
schema.index({ isActive: 1, type: 1 });
export const Pricing = getModel<Omit<PricingRule, "_id">>("Pricing", schema);
