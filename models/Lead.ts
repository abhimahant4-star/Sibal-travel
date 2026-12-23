import { Schema } from "mongoose";
import { LEAD_SOURCES, LEAD_STATUSES } from "@/lib/constants";
import { getModel } from "./helpers";

const schema = new Schema(
  {
    name: { type: String, required: true, maxlength: 80 },
    phone: { type: String, required: true, maxlength: 20 },
    email: { type: String, default: "", lowercase: true, maxlength: 120 },
    message: { type: String, required: true, maxlength: 2000 },
    source: { type: String, enum: LEAD_SOURCES, default: "contact_form" },
    status: { type: String, enum: LEAD_STATUSES, default: "new" },
    notes: [{ _id: false, text: { type: String, maxlength: 1000 }, by: String, at: Date }],
    seenByAdmin: { type: Boolean, default: false },
  },
  { timestamps: true },
);
schema.index({ status: 1, createdAt: -1 });
schema.index({ createdAt: -1 });

export type LeadDoc = { name: string; phone: string; email: string; message: string; status: string; createdAt: Date };
export const Lead = getModel<LeadDoc>("Lead", schema);
