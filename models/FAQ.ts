import { Schema } from "mongoose";
import type { Faq } from "@/lib/types";
import { getModel } from "./helpers";

const schema = new Schema(
  {
    question: { type: String, required: true, maxlength: 200 },
    answer: { type: String, required: true, maxlength: 2000 },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);
schema.index({ isActive: 1, order: 1 });
export const FAQ = getModel<Omit<Faq, "_id">>("FAQ", schema);
