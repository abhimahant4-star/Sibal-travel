import { Schema } from "mongoose";
import { getModel } from "./helpers";

const schema = new Schema({ key: { type: String, required: true, unique: true }, count: { type: Number, default: 0 }, expiresAt: { type: Date, required: true } });
schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export const RateLimit = getModel<{ key: string; count: number; expiresAt: Date }>("RateLimit", schema);
