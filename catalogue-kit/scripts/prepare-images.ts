/**
 * Card-ready image crops from a focal point (portable).
 *
 *   npx tsx catalogue-kit/scripts/prepare-images.ts <manifest.json> <outDir>
 *
 * manifest.json:
 *   { "images": [ { "src": "path/to/image.png",
 *                   "focal": { "x": 0.4, "y": 0.35 },
 *                   "safeArea": { "x": 0.2, "y": 0.1, "w": 0.5, "h": 0.6 },   // optional
 *                   "overrides": { "1:1": { "x": 0.5, "y": 0.4, "zoom": 1.5 } } // optional
 *                 } ] }
 *
 * For each image it writes one crop per card shape (4:3, 16:10, 1:1, 9:19.5)
 * as <outDir>/<name>.<shape>.webp, plus <outDir>/crops.json listing every
 * crop and the edit record. The original image is never changed.
 *
 * Bounded by design (SAFETY.md Rule 1): at most 50 images per run, exactly
 * four outputs per image, and it refuses inputs that are themselves crops or
 * that sit inside the output folder, so its output can't become its input.
 *
 * Needs `sharp` installed in the repository (dev dependency).
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, extname, join, relative, resolve } from "node:path";

const MAX_IMAGES = 50;
const SHAPES = { "4:3": [1200, 900], "16:10": [1600, 1000], "1:1": [1000, 1000], "9:19.5": [780, 1690] } as const;
type Shape = keyof typeof SHAPES;
type Rect = { x: number; y: number; w: number; h: number };
type Entry = { src: string; focal: { x: number; y: number }; safeArea?: Rect; overrides?: Partial<Record<Shape, { x: number; y: number; zoom: number }>> };

const [manifestPath, outDirArg] = process.argv.slice(2);
if (!manifestPath || !outDirArg) {
  console.log("Usage: prepare-images.ts <manifest.json> <outDir>");
  process.exit(2);
}
const outDir = resolve(outDirArg);

let sharp: any;
try {
  sharp = createRequire(join(process.cwd(), "package.json"))("sharp");
} catch {
  console.log("sharp is not installed here. Install it as a dev dependency: npm install --save-dev sharp");
  process.exit(2);
}

const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as { images: Entry[] };
const images = manifest.images ?? [];
if (images.length > MAX_IMAGES) {
  console.log(`Refusing: ${images.length} images is more than ${MAX_IMAGES} per run.`);
  process.exit(1);
}
for (const im of images) {
  const abs = resolve(im.src);
  if (!relative(outDir, abs).startsWith("..")) {
    console.log(`Refusing: ${im.src} is inside the output folder; outputs must never become inputs.`);
    process.exit(1);
  }
  if (/\.(4x3|16x10|1x1|9x19\.5)\.webp$/i.test(im.src)) {
    console.log(`Refusing: ${im.src} looks like a crop this tool made.`);
    process.exit(1);
  }
  if (!existsSync(abs)) {
    console.log(`Missing image: ${im.src}`);
    process.exit(1);
  }
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** The largest rectangle of the given aspect, scaled by 1/zoom, centred on the focal point, kept inside the image, and shifted to include the safe area where it fits. */
export function cropRect(W: number, H: number, aspect: number, focal: { x: number; y: number }, zoom = 1, safe?: Rect): Rect & { safeFits: boolean } {
  let w = W, h = W / aspect;
  if (h > H) { h = H; w = H * aspect; }
  w /= zoom; h /= zoom;
  let x = clamp(focal.x * W - w / 2, 0, W - w);
  let y = clamp(focal.y * H - h / 2, 0, H - h);
  let safeFits = true;
  if (safe) {
    const s = { x: safe.x * W, y: safe.y * H, w: safe.w * W, h: safe.h * H };
    if (s.w > w || s.h > h) safeFits = false;
    else {
      if (s.x < x) x = s.x;
      if (s.x + s.w > x + w) x = s.x + s.w - w;
      if (s.y < y) y = s.y;
      if (s.y + s.h > y + h) y = s.y + s.h - h;
      x = clamp(x, 0, W - w);
      y = clamp(y, 0, H - h);
    }
  }
  return { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h), safeFits };
}

mkdirSync(outDir, { recursive: true });
const date = new Date().toISOString().slice(0, 10);
const record: unknown[] = [];
let warnings = 0;
for (const im of images) {
  const meta = await sharp(im.src).metadata();
  const W = meta.width!, H = meta.height!;
  const name = basename(im.src, extname(im.src));
  const crops: Record<string, string> = {};
  for (const shape of Object.keys(SHAPES) as Shape[]) {
    const [ow, oh] = SHAPES[shape];
    const o = im.overrides?.[shape];
    const r = cropRect(W, H, ow / oh, o ? { x: o.x, y: o.y } : im.focal, o?.zoom ?? 1, im.safeArea);
    if (!r.safeFits) {
      warnings++;
      console.log(`  warn: ${im.src} ${shape}: the safe area doesn't fit; check it in the placement editor`);
    }
    const file = join(outDir, `${name}.${shape.replace(":", "x")}.webp`);
    await sharp(im.src).extract({ left: r.x, top: r.y, width: r.w, height: r.h }).resize(ow, oh, { fit: "fill" }).webp({ quality: 85 }).toFile(file);
    crops[shape] = relative(process.cwd(), file);
  }
  record.push({ src: im.src, size: [W, H], focal: im.focal, safeArea: im.safeArea, crops, edits: [{ op: "crop", date, by: "prepare-images" }, { op: "resize", date, by: "prepare-images" }] });
  console.log(`  ${im.src}: ${Object.keys(crops).length} crops`);
}
writeFileSync(join(outDir, "crops.json"), JSON.stringify({ generatedBy: "prepare-images", date, images: record }, null, 2) + "\n");
console.log(`Done: ${images.length} image(s), ${images.length * 4} crop(s), ${warnings} warning(s). Record: ${relative(process.cwd(), join(outDir, "crops.json"))}`);
