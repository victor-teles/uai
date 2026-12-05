/**
 * Writes the overview's catalog thumbnails to `public/thumbs/<id>-<theme>.webp` from
 * the share-image captures in `src/assets/og` (one dark and one light PNG per item,
 * written by `bun run og:capture <id>`).
 *
 * A capture keeps the transparent canvas around the component, so each thumbnail is
 * cropped to the drawn pixels first; otherwise small components shrink to a few
 * pixels inside the card. The output is git-ignored: `build`, `build:workers`, and
 * `dev` run this, and it skips thumbnails that are newer than their capture.
 */
import { mkdir, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dir, "..");
const SOURCE_DIR = path.join(ROOT, "src/assets/og");
const OUTPUT_DIR = path.join(ROOT, "public/thumbs");

/** Twice the largest card stage, so thumbnails stay sharp on dense screens. */
const MAX_WIDTH = 560;
const MAX_HEIGHT = 360;
/** Alpha below this is the soft edge of a drop shadow, not the component. */
const ALPHA_FLOOR = 24;
const PADDING = 12;

const modifiedAt = async (file: string) => {
  try {
    return (await stat(file)).mtimeMs;
  } catch {
    return 0;
  }
};

/** The bounding box of every pixel that is clearly drawn, with a little padding. */
async function drawnArea(file: string) {
  const { data, info } = await sharp(file)
    .ensureAlpha()
    .extractChannel("alpha")
    .raw()
    .toBuffer({ resolveWithObject: true });
  let [left, top, right, bottom] = [info.width, info.height, -1, -1];
  for (let y = 0; y < info.height; y += 1) {
    for (let x = 0; x < info.width; x += 1) {
      if ((data[y * info.width + x] ?? 0) <= ALPHA_FLOOR) continue;
      if (x < left) left = x;
      if (x > right) right = x;
      if (y < top) top = y;
      if (y > bottom) bottom = y;
    }
  }
  if (right < 0) return null;
  left = Math.max(0, left - PADDING);
  top = Math.max(0, top - PADDING);
  right = Math.min(info.width - 1, right + PADDING);
  bottom = Math.min(info.height - 1, bottom + PADDING);
  return { left, top, width: right - left + 1, height: bottom - top + 1 };
}

const captures = [...new Bun.Glob("*-{dark,light}.png").scanSync({ cwd: SOURCE_DIR })].sort();
await mkdir(OUTPUT_DIR, { recursive: true });

let written = 0;
for (const capture of captures) {
  const source = path.join(SOURCE_DIR, capture);
  const output = path.join(OUTPUT_DIR, capture.replace(/\.png$/, ".webp"));
  if ((await modifiedAt(output)) > (await modifiedAt(source))) continue;

  const area = await drawnArea(source);
  const image = area ? sharp(source).extract(area) : sharp(source);
  await image
    .resize({ width: MAX_WIDTH, height: MAX_HEIGHT, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 78, alphaQuality: 85 })
    .toFile(output);
  written += 1;
}

console.log(`Catalog thumbnails: ${written} written, ${captures.length - written} up to date.`);
