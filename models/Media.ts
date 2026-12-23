import { Schema } from "mongoose";
import { getModel } from "./helpers";

/** Uploaded images, resized before storage. Kept in MongoDB so uploads survive on serverless hosts. */
const schema = new Schema(
  { data: { type: Buffer, required: true }, contentType: { type: String, required: true }, size: Number, uploadedBy: String },
  { timestamps: true },
);
export const Media = getModel<{ data: Buffer; contentType: string; size: number; uploadedBy: string }>("Media", schema);
