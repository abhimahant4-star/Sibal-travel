/** Writes the small sizes of the photos in public/cars, and a light logo. Run it after adding a photo there: npx tsx scripts/resize-photos.ts */
import { mkdirSync, readdirSync } from "node:fs";
import sharp from "sharp";
import { IMAGE_WIDTHS } from "../lib/constants";

async function main() {
  for (const width of IMAGE_WIDTHS) {
    mkdirSync(`public/cars/${width}`, { recursive: true });
    for (const file of readdirSync("public/cars").filter((f) => f.endsWith(".webp")))
      await sharp(`public/cars/${file}`).resize({ width, withoutEnlargement: true }).webp({ quality: 78 }).toFile(`public/cars/${width}/${file}`);
  }
  await sharp("public/logo/sibal-travel.png").resize({ width: 440 }).webp({ quality: 90 }).toFile("public/logo/sibal-travel-440.webp");
}
main();
