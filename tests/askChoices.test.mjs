import test from "node:test";
import assert from "node:assert/strict";
import { allProducts } from "../content/products.ts";
import { productAliases } from "../content/productAliases.ts";
import { localNames } from "../content/localNames.ts";
import { sheetKind } from "../components/product/specSheet.ts";
import { quantityUnits, quantityWords, sizeGroups, sizeWords } from "../lib/askChoices.ts";
import { enquiryMessage, quoteHrefFor } from "../lib/enquiry.ts";
import { parseIndicativeRate } from "../lib/indicativeRate.ts";

const groupsOf = (slug) => {
  const p = allProducts.find((x) => x.slug === slug);
  return sizeGroups(p.sizes, sheetKind(p));
};

test("every size offered is in the product's own list", () => {
  for (const p of allProducts) {
    const source = (p.sizes ?? []).join(" | ").replace(/(\d) mm x/g, "$1 x");
    for (const g of sizeGroups(p.sizes, sheetKind(p))) for (const o of g.options) assert.ok(source.includes(o), `${p.slug}: ${o}`);
  }
});

test("size lists are split by what they measure", () => {
  assert.deepEqual(groupsOf("tmt-bars").map((g) => [g.key, g.options.length]), [["size", 8]]);
  assert.deepEqual(groupsOf("chain-link-fencing").map((g) => g.key), ["opening", "height"]);
  assert.deepEqual(groupsOf("frp-bars").map((g) => g.key), ["size", "length"]);
  assert.deepEqual(groupsOf("binding-wire"), [{ key: "gauge", options: ["16 SWG", "18 SWG"] }]);
  assert.deepEqual(groupsOf("sponge"), []);
  assert.deepEqual(groupsOf("barbed-wire").map((g) => g.options), [["5 kg", "10 kg", "20 kg", "25 kg"]]);
});

test("the unit a rate is quoted in can always be ordered", () => {
  for (const p of allProducts) {
    const unit = parseIndicativeRate(p.indicativeRate)?.unit ?? null;
    const units = quantityUnits(sheetKind(p), unit);
    if (unit) assert.ok(units.includes(unit), p.slug);
    assert.equal(new Set(units).size, units.length, p.slug);
  }
});

test("the message carries only what was chosen", () => {
  const base = { productSlug: "tmt-bars", categorySlug: "structural-items", productName: "TMT Bars" };
  assert.equal(enquiryMessage(base, "en"), "Hi, I need TMT Bars. What is today's rate?");
  const picked = { ...base, size: sizeWords({ size: "12 mm" }, "en"), quantity: quantityWords("500", "kg", "en") };
  assert.equal(enquiryMessage(picked, "en"), "Hi, I need TMT Bars, 12 mm, 500 kg. What is today's rate?");
  assert.equal(quoteHrefFor(picked), "/contact?product=tmt-bars&category=structural-items&size=12+mm&qty=500+kg");
  assert.equal(quoteHrefFor(base), "/contact?product=tmt-bars&category=structural-items");
  assert.equal(sizeWords({ height: "5 ft", opening: '2"' }, "en"), '2" mesh, 5 ft high');
  assert.equal(quantityWords("1", "roll", "en"), "1 roll");
  assert.equal(quantityWords("5", "roll", "hi"), "5 रोल");
  for (const bad of ["", "0", ".", "abc"]) assert.equal(quantityWords(bad, "kg", "en"), "");
});

test("local names are confirmed aliases of the same product", () => {
  for (const [slug, n] of Object.entries(localNames)) {
    assert.ok(allProducts.some((p) => p.slug === slug), slug);
    const known = (productAliases[slug] ?? []).map((a) => a.toLowerCase());
    assert.ok(known.includes(n.en.toLowerCase()), `${slug}: ${n.en}`);
    assert.ok(known.includes(n.hi), `${slug}: ${n.hi}`);
  }
});
