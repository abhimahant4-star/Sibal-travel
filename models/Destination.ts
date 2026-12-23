import { Schema } from "mongoose";
import type { Destination as DestinationType } from "@/lib/types";
import { getModel } from "./helpers";

const schema = new Schema(
  {
    name: { type: String, required: true, maxlength: 80 },
    slug: { type: String, required: true, unique: true },
    region: { type: String, default: "", maxlength: 80 },
    image: { type: String, default: "" },
    summary: { type: String, default: "", maxlength: 240 },
    description: { type: String, default: "", maxlength: 5000 },
    /** One-way road distance from the base city in Settings → Booking. */
    distanceKm: { type: Number, default: null, min: 1 },
    travelTime: { type: String, default: "", maxlength: 60 },
    bestTime: { type: String, default: "", maxlength: 80 },
    imageCredit: { type: String, default: "", maxlength: 160 },
    places: {
      type: [new Schema({ name: { type: String, required: true }, text: { type: String, default: "" }, image: { type: String, default: "" }, credit: { type: String, default: "" } }, { _id: false })],
      default: [],
    },
    startingPrice: { type: Number, default: null, min: 0 },
    isPublished: { type: Boolean, default: false },
    isPopular: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);
schema.index({ isPublished: 1, order: 1 });
export const Destination = getModel<Omit<DestinationType, "_id">>("Destination", schema);
