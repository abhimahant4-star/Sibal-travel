import { NextResponse } from "next/server";
import { z } from "zod";
import { adminRoute, ApiError, parseBody, refreshSite } from "@/lib/api";
import { fieldErrors, settingsSchemas, type SettingsSection } from "@/lib/validations";
import { WebsiteSettings } from "@/models/WebsiteSettings";

const body = z.object({ section: z.enum(Object.keys(settingsSchemas) as [SettingsSection, ...SettingsSection[]]), data: z.unknown() });

export const PATCH = adminRoute(async (req) => {
  const { section, data } = await parseBody(req, body);
  const result = settingsSchemas[section].safeParse(data);
  if (!result.success) throw new ApiError(422, "Please check the highlighted fields", { errors: fieldErrors(result.error) });
  await WebsiteSettings.updateOne({ key: "site" }, { $set: { [section]: result.data } }, { upsert: true });
  refreshSite();
  return NextResponse.json({ message: "Changes saved" });
}, "owner");
