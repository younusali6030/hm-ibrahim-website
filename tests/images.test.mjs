import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import nextConfig from "../next.config.mjs";
import imageLoader from "../lib/imageLoader.ts";

const root = path.join(import.meta.dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");

test("pictures come from the sizes made at build time, not from Vercel's resizing, which has a monthly limit", () => {
  assert.equal(nextConfig.images.loader, "custom");
  assert.ok(fs.existsSync(path.join(root, nextConfig.images.loaderFile)));
  assert.match(JSON.parse(read("package.json")).scripts.prebuild, /build-images\.mjs/);
  assert.equal(imageLoader({ src: "/products/ms-holepass.png", width: 828 }), "/img/828/products/ms-holepass.png.webp");
  for (const as of ["/placeholder-product.svg", "https://example.com/a.jpg"]) assert.equal(imageLoader({ src: as, width: 828 }), as);
});

test("every picture named in the code and the guides is a file in public, with the same capitals", () => {
  const files = new Set(fs.readdirSync(path.join(root, "public"), { recursive: true }).map((f) => `/${f.split(path.sep).join("/")}`));
  const missing = [];
  for (const dir of ["app", "components", "content", "lib"]) {
    for (const f of fs.readdirSync(path.join(root, dir), { recursive: true })) {
      if (!/\.(tsx?|md)$/.test(f)) continue;
      for (const [, src] of read(path.join(dir, f)).matchAll(/["'`(\s](\/[\w./-]+\.(?:jpe?g|png|webp|avif))["'`)\s]/g)) {
        if (!files.has(src)) missing.push(`${dir}/${f}: ${src}`);
      }
    }
  }
  assert.deepEqual(missing, []);
});
