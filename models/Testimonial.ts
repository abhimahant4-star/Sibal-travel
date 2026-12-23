import { Schema } from "mongoose";
import type { Testimonial as TestimonialType } from "@/lib/types";
import { getModel } from "./helpers";

const schema = new Schema(
  {
    name: { type: String, required: true, maxlength: 80 },
    location: { type: String, default: "", maxlength: 80 },
    message: { type: String, required: true, maxlength: 600 },
    rating: { type: Number, default: 5, min: 1, max: 5 },
    photo: { type: String, default: "" },
    /** Private: only for matching a review to a trip. */
    phone: { type: String, default: "", maxlength: 20 },
    /** Posted by a customer and not yet looked at. */
    isPending: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);
schema.index({ isActive: 1, order: 1 });
export const Testimonial = getModel<Omit<TestimonialType, "_id">>("Testimonial", schema);
