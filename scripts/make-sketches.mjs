/**
 * Turns the website's room photos into matching pencil drawings for the "drag from sketch to finished" slider.
 * Run again after replacing one of these photos:  node scripts/make-sketches.mjs
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "../public/site");
const ROOMS = ["dining", "kitchen", "bedroom", "contact"];
const PAPER = [250, 246, 239]; // brand-50
const INK = [62, 44, 30];

for (const name of ROOMS) {
  const src = path.join(dir, `${name}.jpg`);
  const { data: grey, info } = await sharp(src).greyscale().median(3).raw().toBuffer({ resolveWithObject: true });
  const raw = { raw: { width: info.width, height: info.height, channels: 1 } };
  const blur = async (sigma) => sharp(grey, raw).blur(sigma).toColourspace("b-w").raw().toBuffer();
  const [fine, broad] = await Promise.all([blur(2.2), blur(9)]);

  const { width: w, height: h } = info;
  const out = Buffer.alloc(w * h * 3);
  for (let i = 0; i < w * h; i++) {
    const g = grey[i] + 6;
    // pencil line = where a pixel is darker than its surroundings (thin lines + softer, wider strokes)
    const line = Math.min(1, g / (fine[i] + 6)) ** 3.2 * Math.min(1, g / (broad[i] + 6)) ** 1.1;
    // light diagonal hatching in the dark areas
    const x = i % w;
    const y = (i / w) | 0;
    const dark = Math.max(0, 1 - broad[i] / 120);
    const hatch = (x + y) % 7 < 2 ? 1 - dark * 0.42 : 1 - dark * 0.1;
    const v = Math.max(0, Math.min(1, (line - 0.12) / 0.8)) * hatch;
    for (let c = 0; c < 3; c++) out[i * 3 + c] = Math.round(INK[c] + (PAPER[c] - INK[c]) * v);
  }
  const file = path.join(dir, `sketch-${name}.jpg`);
  const { size } = await sharp(out, { raw: { width: w, height: h, channels: 3 } }).jpeg({ quality: 80, mozjpeg: true }).toFile(file);
  console.log(`sketch-${name}.jpg`, `${w}×${h}`, `${Math.round(size / 1024)} KB`);
}
