import { Schema } from "mongoose";
import { FUEL_TYPES, VEHICLE_CATEGORIES } from "@/lib/constants";
import type { Vehicle as VehicleType } from "@/lib/types";
import { getModel } from "./helpers";

const schema = new Schema(
  {
    name: { type: String, required: true, maxlength: 80 },
    category: { type: String, enum: VEHICLE_CATEGORIES, required: true },
    image: { type: String, default: "" },
    description: { type: String, default: "", maxlength: 600 },
    passengers: { type: Number, required: true, min: 1, max: 60 },
    luggage: { type: Number, default: 0, min: 0, max: 60 },
    ac: { type: Boolean, default: true },
    fuelType: { type: String, enum: FUEL_TYPES, default: "" },
    startingPrice: { type: Number, default: null, min: 0 },
    isAvailable: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);
schema.index({ isActive: 1, category: 1, order: 1 });
export const Vehicle = getModel<Omit<VehicleType, "_id">>("Vehicle", schema);
