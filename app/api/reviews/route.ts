import { after, NextResponse } from "next/server";
import { ApiError, publicRoute, validate } from "@/lib/api";
import { readForm, storeImage } from "@/lib/image";
import { emailOwner } from "@/lib/notify";
import { reviewSchema } from "@/lib/validations";
import { Testimonial } from "@/models/Testimonial";

/**
 * Customer reviews are saved hidden, and appear once an admin approves them.
 * Sent as a form: "review" holds the fields as JSON, "photo" is an optional picture.
 */
export const POST = publicRoute({ name: "review", max: 5, seconds: 3600 }, async (req) => {
  const form = await readForm(req);
  let fields: unknown;
  try { fields = JSON.parse(String(form.get("review"))); } catch { throw new ApiError(400, "Invalid request"); }
  const { website, ...input } = validate(fields, reviewSchema);
  if (website) throw new ApiError(400, "We could not accept this request");
  // Last, so a photo is only stored with a review that is otherwise fine.
  const file = form.get("photo");
  const photo = file instanceof File && file.size ? await storeImage(file, "customer review", 400) : "";
  await Testimonial.create({ ...input, photo, isActive: false, isPending: true });
  after(() => emailOwner(`New ${input.rating}-star review from ${input.name}`, [`Name: ${input.name}`, `City: ${input.location || "not given"}`, `Phone: ${input.phone || "not given"}`, `Photo: ${photo ? "yes" : "no"}`, "", input.message, "", "Approve it in the admin panel, under Reviews."]));
  return NextResponse.json({ message: "Review received" }, { status: 201 });
});
