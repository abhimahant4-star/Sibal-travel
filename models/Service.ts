import { Schema } from "mongoose";
import { SERVICE_ICONS, TRIP_TYPES } from "@/lib/constants";
import type { Service as ServiceType } from "@/lib/types";
import { getModel } from "./helpers";

const schema = new Schema(
  {
    title: { type: String, required: true, maxlength: 80 },
    description: { type: String, default: "", maxlength: 600 },
    image: { type: String, default: "" },
    icon: { type: String, enum: SERVICE_ICONS, default: "car" },
    startingPrice: { type: Number, default: null, min: 0 },
    tripType: { type: String, enum: TRIP_TYPES, default: "one_way" },
    /** Sends the customer to the enquiry form instead of the booking form. */
    isEnquiry: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);
schema.index({ isActive: 1, order: 1 });
export const Service = getModel<Omit<ServiceType, "_id">>("Service", schema);
