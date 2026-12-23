import { Schema } from "mongoose";
import type { BlogPost as BlogPostType } from "@/lib/types";
import { getModel } from "./helpers";

const schema = new Schema(
  {
    title: { type: String, required: true, maxlength: 140 },
    /** Set once, from the first title, so shared links keep working after an edit. */
    slug: { type: String, required: true, unique: true },
    excerpt: { type: String, default: "", maxlength: 300 },
    content: { type: String, required: true, maxlength: 30000 },
    image: { type: String, default: "" },
    category: { type: String, default: "", maxlength: 40 },
    /** The search phrase the post is written for. */
    keyword: { type: String, default: "", maxlength: 80 },
    author: { type: String, default: "", maxlength: 80 },
    isPublished: { type: Boolean, default: false },
    /** The first time the post went live. */
    publishedAt: { type: Date, default: null },
  },
  { timestamps: true },
);
schema.index({ isPublished: 1, publishedAt: -1 });
export const BlogPost = getModel<Omit<BlogPostType, "_id" | "publishedAt"> & { publishedAt: Date | null }>("BlogPost", schema);
