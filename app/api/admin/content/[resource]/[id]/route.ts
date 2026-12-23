import { NextResponse } from "next/server";
import { z } from "zod";
import { adminRoute, ApiError, assertOwner, parseBody, refreshSite } from "@/lib/api";
import { assertDeletable, getResource, prepare, afterSave, dropUnusedPhoto, reviewPhoto } from "@/lib/resources";

type P = { resource: string; id: string };
const checkId = (id: string) => {
  if (!/^[a-f\d]{24}$/i.test(id)) throw new ApiError(404, "Not found");
};
const toggleSchema = z.partialRecord(z.enum(["isActive", "isAvailable", "isPublished"]), z.boolean());

export const PUT = adminRoute<P>(async (req, { params, admin }) => {
  const { model, schema, label, ownerOnly } = getResource(params.resource);
  if (ownerOnly) assertOwner(admin);
  checkId(params.id);
  const data = await prepare(params.resource, await parseBody(req, schema), params.id);
  const photo = await reviewPhoto(params.resource, params.id);
  const { matchedCount } = await model.updateOne({ _id: params.id }, { $set: data }, { runValidators: true });
  if (!matchedCount) throw new ApiError(404, `${label} not found`);
  await dropUnusedPhoto(photo);
  await afterSave(params.resource, params.id);
  refreshSite();
  return NextResponse.json({ message: `${label} saved` });
});

/** Quick on/off switches from the list view. */
export const PATCH = adminRoute<P>(async (req, { params, admin }) => {
  const { model, label, ownerOnly } = getResource(params.resource);
  if (ownerOnly) assertOwner(admin);
  checkId(params.id);
  const changes = Object.entries(await parseBody(req, toggleSchema)).filter(([key]) => model.schema.path(key));
  if (!changes.length) throw new ApiError(422, "Nothing to update");
  const { matchedCount } = await model.updateOne({ _id: params.id }, { $set: Object.fromEntries(changes) });
  if (!matchedCount) throw new ApiError(404, `${label} not found`);
  await afterSave(params.resource, params.id);
  refreshSite();
  return NextResponse.json({ message: `${label} updated` });
});

export const DELETE = adminRoute<P>(async (_req, { params, admin }) => {
  const { model, label } = getResource(params.resource);
  assertOwner(admin);
  checkId(params.id);
  await assertDeletable(params.resource, params.id);
  const photo = await reviewPhoto(params.resource, params.id);
  const { deletedCount } = await model.deleteOne({ _id: params.id });
  if (!deletedCount) throw new ApiError(404, `${label} not found`);
  await dropUnusedPhoto(photo);
  refreshSite();
  return NextResponse.json({ message: `${label} deleted` });
});
