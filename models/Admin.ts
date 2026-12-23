import { Schema } from "mongoose";
import { ADMIN_ROLES, type AdminRole } from "@/lib/constants";
import { getModel } from "./helpers";

export type AdminDoc = {
  name: string; email: string; passwordHash: string; role: AdminRole; isActive: boolean; sessionVersion: number; lastLoginAt?: Date;
};

const schema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ADMIN_ROLES, default: "manager" },
    isActive: { type: Boolean, default: true },
    /** Raised on password change, which signs out every other session. */
    sessionVersion: { type: Number, default: 0 },
    lastLoginAt: Date,
  },
  { timestamps: true },
);

export const Admin = getModel<AdminDoc>("Admin", schema);
