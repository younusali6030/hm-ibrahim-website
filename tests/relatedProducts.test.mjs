import test from "node:test";
import assert from "node:assert/strict";
import { allProducts, categories } from "../content/products.ts";
import { categoryNames, catNameHi } from "../content/hi/names.ts";
import { relatedProducts } from "../content/relatedProducts.ts";

test("every product has its suggestions, all of them real, none of them itself or listed twice", () => {
  const slugs = new Set(allProducts.map((p) => p.slug));
  assert.deepEqual(Object.keys(relatedProducts).sort(), [...slugs].sort());
  for (const [slug, r] of Object.entries(relatedProducts))
    for (const list of [r.accessories, r.alternatives]) {
      assert.equal(new Set(list).size, list.length, slug);
      for (const s of list) assert.ok(slugs.has(s) && s !== slug, `${slug} -> ${s}`);
    }
});

test("the footer's list of ranges matches the catalogue", () => {
  assert.deepEqual(categoryNames, categories.map((c) => [c.slug, c.name]));
  assert.ok(categoryNames.every(([slug]) => catNameHi[slug]));
});
