import { NextResponse } from "next/server";
import { adminRoute, ApiError, assertOwner, parseBody } from "@/lib/api";
import { leadUpdateSchema } from "@/lib/validations";
import { Lead } from "@/models/Lead";

type P = { id: string };
const checkId = (id: string) => {
  if (!/^[a-f\d]{24}$/i.test(id)) throw new ApiError(404, "Lead not found");
};

export const PATCH = adminRoute<P>(async (req, { params, admin }) => {
  checkId(params.id);
  const { status, note } = await parseBody(req, leadUpdateSchema);
  const { matchedCount } = await Lead.updateOne(
    { _id: params.id },
    {
      $set: { seenByAdmin: true, ...(status && { status }) },
      ...(note && { $push: { notes: { text: note, by: admin.name, at: new Date() } } }),
    },
  );
  if (!matchedCount) throw new ApiError(404, "Lead not found");
  return NextResponse.json({ message: note ? "Note added" : "Lead updated" });
});

export const DELETE = adminRoute<P>(async (_req, { params, admin }) => {
  assertOwner(admin);
  checkId(params.id);
  const { deletedCount } = await Lead.deleteOne({ _id: params.id });
  if (!deletedCount) throw new ApiError(404, "Lead not found");
  return NextResponse.json({ message: "Lead deleted" });
});
