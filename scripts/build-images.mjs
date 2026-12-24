#!/usr/bin/env node
/**
 * Makes the picture sizes the website shows, one WebP per picture for every width in next.config.mjs, in public/img.
 *
 *   node scripts/build-images.mjs
 *
 * Runs in `npm run build`; public/img is not in git. lib/imageLoader.ts decides the file names for both sides, so a page
 * can only ask for a file this script makes. Finished files are kept in .next/cache, which Vercel saves between builds.
 * A picture that cannot be read stops the build, and Vercel keeps the website that is already live.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";
import nextConfig from "../next.config.mjs";
import imageLoader from "../lib/imageLoader.ts";

// As close to the originals as the pictures Vercel made before (measured on 12 photos), and every browser can read them.
const WEBP = { quality: 60, effort: 6, alphaQuality: 60 };
const root = path.join(import.meta.dirname, "..");
const pub = path.join(root, "public");
const cache = path.join(root, nextConfig.distDir, "cache", "img");
const widths = [...nextConfig.images.imageSizes, ...nextConfig.images.deviceSizes];
const started = Date.now();
let made = 0;

/** Every picture in public, except the share images (read whole by other sites) and the sizes made here. */
const pictures = fs
  .readdirSync(pub, { recursive: true })
  .map((f) => `/${f.split(path.sep).join("/")}`)
  .filter((src) => !/^\/(img|og)\//.test(src) && imageLoader({ src, width: 1 }) !== src);

async function prepare(src) {
  const file = fs.readFileSync(path.join(pub, src));
  const key = crypto.createHash("sha256").update(JSON.stringify(WEBP)).update(file).digest("hex").slice(0, 32);
  const own = (await sharp(file).metadata()).autoOrient.width;
  for (const width of widths) {
    // Never enlarged: a wider size than the original is the original's own width.
    const kept = path.join(cache, `${key}-${Math.min(width, own)}.webp`);
    if (!fs.existsSync(kept)) {
      const part = `${kept}.${crypto.randomUUID()}`;
      await sharp(file).autoOrient().resize({ width: Math.min(width, own) }).webp(WEBP).toFile(part);
      fs.renameSync(part, kept);
      made++;
    }
    const target = path.join(pub, imageLoader({ src, width }));
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(kept, target);
  }
}

fs.rmSync(path.join(pub, "img"), { recursive: true, force: true });
fs.mkdirSync(cache, { recursive: true });
sharp.concurrency(1);
const waiting = [...pictures];
await Promise.all(
  Array.from({ length: os.availableParallelism() }, async () => {
    while (waiting.length) {
      const src = waiting.pop();
      await prepare(src).catch((e) => {
        console.error(`Pictures NOT made. ${src}: ${e.message}`);
        process.exit(1);
      });
    }
  }),
);
console.log(`pictures: ${pictures.length} in ${widths.length} sizes, ${made} files made, ${Math.round((Date.now() - started) / 1000)} s`);
