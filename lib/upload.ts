import { api } from "./client";

const LIMIT = 4 * 1024 * 1024;

/** Phone photos are often over the upload limit, so large ones are scaled down in the browser first. */
export async function shrink(file: File): Promise<Blob> {
  if (file.size <= LIMIT * 0.9) return file;
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error(`${file.name} could not be read. Use a JPG, PNG or WebP image.`);
  }
  const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const type = file.type === "image/jpeg" ? "image/jpeg" : "image/webp";
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, type, 0.85));
  if (!blob || blob.size > LIMIT) throw new Error(`${file.name} is too large. Choose an image under 4 MB.`);
  return blob;
}

/** Uploads one image and returns its address on this site. */
export async function uploadImage(file: File) {
  const form = new FormData();
  form.set("file", await shrink(file), file.name);
  return (await api<{ url: string }>("/api/admin/upload", "POST", form)).url;
}
