import sharp from "sharp";
import { IMAGE_WIDTHS } from "@/lib/constants";
import { connectDB } from "@/lib/mongodb";
import { Media } from "@/models/Media";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f\d]{24}$/i.test(id)) return new Response("Not found", { status: 404 });
  await connectDB();
  const media = await Media.findById(id);
  if (!media) return new Response("Not found", { status: 404 });
  // Only the listed widths, so that nobody can make the server produce endless sizes.
  const width = IMAGE_WIDTHS.find((w) => String(w) === new URL(req.url).searchParams.get("w"));
  const data = width ? await sharp(media.data).resize({ width, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer() : media.data;
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": width ? "image/webp" : media.contentType,
      // Each upload gets a new id, so a stored image never changes. s-maxage lets the host's CDN keep it too.
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
