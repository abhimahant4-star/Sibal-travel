import { ResourceManager } from "@/components/admin/resource-manager";
import { PageHead } from "@/components/admin/ui";
import { requireAdminPage } from "@/lib/auth";
import type { BlogPost as BlogPostType } from "@/lib/types";
import { serialize } from "@/lib/utils";
import { BlogPost } from "@/models/BlogPost";

export default async function Blog() {
  const admin = await requireAdminPage();
  const rows = serialize<BlogPostType[]>(await BlogPost.find().sort({ createdAt: -1 }).lean());
  return (
    <>
      <PageHead title="Blog" text="Write travel tips, route guides and news. A post stays a draft until you switch it to published." />
      <ResourceManager name="blog" rows={rows} canDelete={admin.role === "owner"} />
    </>
  );
}
