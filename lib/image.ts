import "server-only";
import sharp from "sharp";
import { Media } from "@/models/Media";
import { ApiError } from "./api";

const MAX_BYTES = 4 * 1024 * 1024;
const FORMATS = ["jpeg", "png", "webp", "avif", "heif"];

/** Reads a form that carries an image, refusing oversized requests before loading them. */
export async function readForm(req: Request) {
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES + 100_000) throw new ApiError(413, "Choose an image under 4 MB");
  const form = await req.formData().catch(() => null);
  if (!form) throw new ApiError(400, "Invalid request");
  return form;
}

/** Saves an uploaded image and returns its address. `square` crops it to that many pixels. */
export async function storeImage(file: File, uploadedBy: string, square?: number) {
  if (file.size > MAX_BYTES) throw new ApiError(413, "Choose an image under 4 MB");
  // Re-encoding proves it is an image and strips metadata such as location. SVG is refused: it can carry scripts.
  let data: Buffer;
  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 60_000_000 });
    if (!FORMATS.includes((await image.metadata()).format ?? "")) throw new Error("format");
    const sized = square ? image.rotate().resize(square, square, { fit: "cover", position: "attention" }) : image.rotate().resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true });
    data = await sized.webp({ quality: 82 }).toBuffer();
  } catch {
    throw new ApiError(422, "That file could not be read. Use a JPG, PNG or WebP image.");
  }
  const media = await Media.create({ data, contentType: "image/webp", size: data.length, uploadedBy });
  return `/api/media/${media._id}`;
}
