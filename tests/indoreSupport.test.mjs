// Run: npm test. The "Before you order" links on the Indore pages (TASK-047).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { indoreSupport } from "../content/indoreSupport.ts";
import { indorePages } from "../content/indorePages.ts";
import { allProducts } from "../content/products.ts";
import { inHouseBrands } from "../content/brands.ts";

const root = path.resolve(import.meta.dirname, "..");
const has = (p) => fs.existsSync(path.join(root, p));

test("every Indore page has 2 to 6 support links, and every target exists in both languages", () => {
  assert.deepEqual(Object.keys(indoreSupport).sort(), Object.keys(indorePages).sort());
  for (const [slug, links] of Object.entries(indoreSupport)) {
    assert.ok(links.length >= 2 && links.length <= 6, `${slug}: ${links.length} links`);
    assert.equal(new Set(links.map((l) => l.href)).size, links.length, `${slug} repeats a link`);
    for (const { href, en, hi } of links) {
      const [, kind, target] = href.split("/");
      const ok = {
        blog: () => has(`content/blog/posts/${target}.md`) && has(`content/blog/posts-hi/${target}.md`),
        products: () => allProducts.some((p) => p.slug === target),
        indore: () => target !== slug && target in indorePages,
        brands: () => inHouseBrands.some((b) => b.id === target),
      }[kind];
      assert.ok(ok?.(), `${slug} links to ${href}`);
      assert.ok(en.length <= 60 && /[A-Za-z]/.test(en), `${slug}: ${en}`);
      assert.match(hi, /[\u0900-\u097F]/, `${slug}: ${hi}`);
    }
  }
});

test("support links never repeat a product tile already on the page", () => {
  for (const [slug, links] of Object.entries(indoreSupport)) {
    for (const { href } of links) assert.ok(!indorePages[slug].productSlugs.some((p) => href === `/products/${p}`), `${slug}: ${href}`);
  }
});

test("the TMT page, which Google shows most, points at the weight chart and the goods bought with sariya", () => {
  const to = indoreSupport["tmt-bars"].map((l) => l.href);
  for (const h of ["/blog/tmt-bar-weight-chart-size-guide-indore", "/products/binding-wire", "/products/concrete-cover-block"]) assert.ok(to.includes(h), h);
});
