/*
 * The Admission KV → web-ready webp in public/theadmission/.
 *   node scripts/optimize-admission.mjs
 *
 * Sources live outside the repo in ../TheAdmission/KV (never edited). Most of
 * those "SVG" files are PNGs wrapped in an <image> or a <pattern> (the centre
 * eye is 8.5 MB, the title 6 MB), so each one is rendered by sharp (librsvg)
 * at the size the page needs and saved as webp with its transparency.
 * The two side eyes are real vectors and are inlined as React SVG instead.
 */
import sharp from "sharp";
import { mkdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const KV = "../TheAdmission/KV";
const OUT = "public/theadmission";
mkdirSync(OUT, { recursive: true });

/** [source, output, width, webp quality] */
const JOBS = [
  ["rethink-center-eye.svg", "eye-center.webp", 1100, 76],
  ["rethink-rethink-title.svg", "title-rethink.webp", 1400, 80],
  ["rethink-scales.svg", "scales.webp", 900, 78],
  // named "character", not "linh": the first render (without upper arms) was cached under that name
  ["rethink-character-silhouette.svg", "character.webp", 420, 80],
  ["rethink-bird-left.svg", "bird-left.webp", 260, 80],
  ["rethink-bird-right.svg", "bird-right.webp", 320, 80],
  ["rethink-flying-papers-left.svg", "papers-left.webp", 1100, 74],
  ["rethink-flying-papers-right.svg", "papers-right.webp", 1100, 74],
];

/**
 * The character file has the forearms and hands but not the UPPER arms the
 * avatar shows (pale grey, sleeve hem to elbow). They are drawn in here, behind
 * the body, in the colour sampled from Avatar.png (#9a9a95 → #898985).
 */
const UPPER_ARMS =
  '<defs><linearGradient id="adm-arm" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#9a9a95"/><stop offset="1" stop-color="#898985"/></linearGradient></defs>' +
  // the top edge follows the slanted sleeve hem, so no grey shows above it
  '<polygon points="20,541 100,557 132,557 132,828 20,828" fill="url(#adm-arm)"/>' +
  '<polygon points="495,541 415,557 383,557 383,828 495,828" fill="url(#adm-arm)"/>';
const PATCH = { "rethink-character-silhouette.svg": (svg) => svg.replace(/(<svg[^>]*>)/, `$1${UPPER_ARMS}`) };

let total = 0;
for (const [src, out, width, q] of JOBS) {
  const file = path.join(OUT, out);
  // density high enough that the render is at least `width` px before downscale
  const meta = await sharp(path.join(KV, src)).metadata();
  const density = Math.min(400, Math.ceil((72 * width) / (meta.width || width)) * 1.5);
  const input = PATCH[src] ? Buffer.from(PATCH[src](readFileSync(path.join(KV, src), "utf8"))) : path.join(KV, src);
  const info = await sharp(input, { density, limitInputPixels: false })
    .resize({ width, withoutEnlargement: false })
    .webp({ quality: q, alphaQuality: 85, effort: 5 })
    .toFile(file);
  total += statSync(file).size;
  console.log(`${out.padEnd(20)} ${info.width}x${info.height}  ${(info.size / 1024).toFixed(0)} KB`);
}

// share image (1200x630) cropped from the Facebook cover, and the square avatar for the page backdrop
const cover = path.join(KV, "Avatar and Cover", "Facebook.png");
const avatar = path.join(KV, "Avatar and Cover", "Avatar.png");
await sharp(cover).resize({ width: 1200, height: 630, fit: "cover", position: "centre" }).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(OUT, "og.jpg"));
await sharp(avatar).resize({ width: 1200 }).webp({ quality: 72 }).toFile(path.join(OUT, "avatar.webp"));
for (const f of ["og.jpg", "avatar.webp"]) {
  const s = statSync(path.join(OUT, f)).size;
  total += s;
  console.log(`${f.padEnd(20)} ${(s / 1024).toFixed(0)} KB`);
}
console.log(`total ${(total / 1024).toFixed(0)} KB`);
