// Usage: [ONLY=slug1,slug2] SRC_DIR="<HM pictures>/Product Photos/Clean Product Photos" node scripts/media/build-front-photos.mjs   (needs `sharp`)
// The first photo of each product, from the owner's clean photo folder (content/media/front-photos.json).
// Every one comes out the same way: 4:3, pure white behind it, the whole product inside an even margin, so the cover
// crops used by the cards, the search, the quote slip and the gallery never cut the product. Never enlarged.
// A product can have more than one: give each extra photo its own "name". It becomes the file name.
// Writes public/products/front/<name or slug>.webp and a tiny placeholder into content/media/blur.json.
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
const sharp = createRequire(import.meta.url)(process.env.SHARP_PATH || "sharp");
const root = path.resolve(import.meta.dirname, "../..");
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), "utf8"));
const list = read("content/media/front-photos.json");
const blur = read("content/media/blur.json");
const only = process.env.ONLY ? new Set(process.env.ONLY.split(",")) : null;
const outDir = path.join(root, "public/products/front");
fs.mkdirSync(outDir, { recursive: true });
const WHITE = { r: 255, g: 255, b: 255 };
const MAX_W = 1200;

/** Raw RGB with the near-white backdrop lifted to pure white (each channel scaled by the backdrop's own level). */
async function onWhite(file, inset = 0) {
  const { width, height } = await sharp(file).metadata();
  const { data, info } = await sharp(file).extract({ left: inset, top: inset, width: width - 2 * inset, height: height - 2 * inset }).flatten({ background: WHITE }).toColourspace("srgb").removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const edge = [[], [], []];
  const take = (x, y) => {
    const i = (y * w + x) * 3;
    if (Math.min(data[i], data[i + 1], data[i + 2]) > 215) for (let c = 0; c < 3; c++) edge[c].push(data[i + c]);
  };
  for (let x = 0; x < w; x++) (take(x, 2), take(x, h - 3));
  for (let y = 0; y < h; y++) (take(2, y), take(w - 3, y));
  const gain = edge.map((v) => 255 / ((v.length ? v.sort((a, b) => a - b)[Math.floor(v.length * 0.1)] : 255) - 2));
  for (let i = 0; i < data.length; i++) data[i] = Math.min(255, Math.round(data[i] * gain[i % 3]));
  return { data, w, h };
}

/** Bounds of what is not backdrop, ignoring specks. */
function bounds({ data, w, h }) {
  const cols = new Uint32Array(w);
  const rows = new Uint32Array(h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 3;
      if (Math.min(data[i], data[i + 1], data[i + 2]) < 232) (cols[x]++, rows[y]++);
    }
  const on = (n) => n > 2;
  return { x0: cols.findIndex(on), x1: w - 1 - [...cols].reverse().findIndex(on), y0: rows.findIndex(on), y1: h - 1 - [...rows].reverse().findIndex(on) };
}

for (const { slug, name = slug, src, fit, inset, flush, crop } of list) {
  if (only && !only.has(slug)) continue;
  // A path from the site root is a shop photo already in public/.
  const file = src.startsWith("/") ? path.join(root, "public", src) : path.join(process.env.SRC_DIR, src);
  const out = path.join(outDir, name + ".webp");
  let img;
  if (fit === "cover") {
    img = sharp(file).rotate();
    if (crop) img = img.extract({ left: crop[0], top: crop[1], width: crop[2], height: crop[3] });
    img = img.resize({ width: MAX_W, height: (MAX_W * 3) / 4, fit: "cover", withoutEnlargement: true });
  } else {
    const raw = await onWhite(file, inset);
    const { x0, x1, y0, y1 } = bounds(raw);
    const cw = x1 - x0 + 1;
    const ch = y1 - y0 + 1;
    // A product the photo itself cuts off stays against that edge, so the cut never floats in white.
    // A soft shadow reaching the edge does not count: at least a twentieth of that edge must be the product itself.
    const dark = (n, at) => Array.from({ length: n }, (_, k) => at(k)).filter(([x, y]) => raw.data[(y * raw.w + x) * 3] < 190).length > n / 20;
    const cut = flush
      ? { l: flush.includes("l"), r: flush.includes("r"), t: flush.includes("t"), b: flush.includes("b") }
      : { l: dark(raw.h, (k) => [1, k]), r: dark(raw.h, (k) => [raw.w - 2, k]), t: dark(raw.w, (k) => [k, 1]), b: dark(raw.w, (k) => [k, raw.h - 2]) };
    const W = Math.round(Math.max(cw / 0.88, (ch / 0.86) * (4 / 3)));
    const H = Math.round((W * 3) / 4);
    const left = cut.r && !cut.l ? W - cw : cut.l && !cut.r ? 0 : Math.round((W - cw) / 2);
    const top = cut.b && !cut.t ? H - ch : cut.t && !cut.b ? 0 : Math.round((H - ch) / 2);
    const piece = await sharp(raw.data, { raw: { width: raw.w, height: raw.h, channels: 3 } }).extract({ left: x0, top: y0, width: cw, height: ch }).png().toBuffer();
    const whole = await sharp({ create: { width: W, height: H, channels: 3, background: WHITE } }).composite([{ input: piece, left, top }]).png().toBuffer();
    img = sharp(whole).resize({ width: MAX_W, withoutEnlargement: true });
    console.log(name, `${W}x${H}`, "cut:", Object.entries(cut).filter(([, v]) => v).map(([k]) => k).join("") || "-");
  }
  await img.webp({ quality: 82, effort: 5 }).toFile(out);
  blur[`/products/front/${name}.webp`] = "data:image/webp;base64," + (await sharp(out).resize(16).blur(0.5).webp({ quality: 40 }).toBuffer()).toString("base64");
}
fs.writeFileSync(path.join(root, "content/media/blur.json"), JSON.stringify(blur, null, 1));
