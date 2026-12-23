import { ResourceManager } from "@/components/admin/resource-manager";
import { PageHead } from "@/components/admin/ui";
import { requireAdminPage } from "@/lib/auth";
import type { Testimonial as TestimonialType } from "@/lib/types";
import { serialize } from "@/lib/utils";
import { Testimonial } from "@/models/Testimonial";

export default async function Reviews() {
  const admin = await requireAdminPage();
  // Waiting for approval first, then newest.
  const rows = serialize<TestimonialType[]>(await Testimonial.find().sort({ isPending: -1, createdAt: -1 }).lean());
  const waiting = rows.filter((r) => r.isPending).length;
  return (
    <>
      <PageHead title="Reviews" text={waiting ? `${waiting} review${waiting > 1 ? "s are" : " is"} waiting for you. Switch a review on to show it on the website.` : "Reviews customers post on the website arrive here for you to approve."} />
      <ResourceManager name="testimonials" rows={rows} canDelete={admin.role === "owner"} />
    </>
  );
}
