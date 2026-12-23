import { after, NextResponse } from "next/server";
import { ApiError, parseBody, publicRoute } from "@/lib/api";
import { emailOwner } from "@/lib/notify";
import { leadSchema } from "@/lib/validations";
import { Lead } from "@/models/Lead";

export const POST = publicRoute({ name: "lead", max: 5, seconds: 900 }, async (req) => {
  const { website, ...input } = await parseBody(req, leadSchema);
  if (website) throw new ApiError(400, "We could not accept this request");
  await Lead.create(input);
  after(() =>
    emailOwner(`New enquiry from ${input.name}`, [`Name: ${input.name}`, `Phone: ${input.phone}`, `Email: ${input.email || "not given"}`, "", input.message]),
  );
  return NextResponse.json({ message: "Enquiry received" }, { status: 201 });
});
