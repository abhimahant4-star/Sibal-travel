import { Schema } from "mongoose";
import type { SiteSettings } from "@/lib/types";
import { getModel } from "./helpers";

/**
 * A single document (key: "site"). Each section is validated by Zod in
 * lib/validations.ts before it is written, and missing values fall back to defaults.
 */
const section = { type: Schema.Types.Mixed, default: undefined };
const schema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: "site" },
    company: section, branding: section, hero: section, about: section, contact: section,
    social: section, footer: section, notifications: section, booking: section, website: section,
  },
  { timestamps: true },
);
export const WebsiteSettings = getModel<{ key: string } & Partial<SiteSettings>>("WebsiteSettings", schema);
