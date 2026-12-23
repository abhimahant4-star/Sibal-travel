import { NextResponse } from "next/server";
import { adminRoute, assertOwner, parseBody, refreshSite } from "@/lib/api";
import { getResource, prepare, afterSave } from "@/lib/resources";

export const POST = adminRoute<{ resource: string }>(async (req, { params, admin }) => {
  const { model, schema, label, ownerOnly } = getResource(params.resource);
  if (ownerOnly) assertOwner(admin);
  const data = await prepare(params.resource, await parseBody(req, schema));
  const doc = await model.create(data);
  await afterSave(params.resource, String(doc._id));
  refreshSite();
  return NextResponse.json({ message: `${label} added`, id: String(doc._id) }, { status: 201 });
});
