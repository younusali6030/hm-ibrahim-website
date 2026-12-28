// The size tables, the sentence under "Specifications" and the price question on every product page.
import test, { mock } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  ANGLE_KG, BARBED_G, GAUGE_MM, PIPE_KG, PIPE_MM, RODS, chainLinkKg, costOf, flatKg, indoreTable, indoreTableSlugs, meshKg, nailCount, openArea, ratePhrase, roundKg, sizeTable, sizeTableSlugs, squareBoundary,
  workedCost,
} from "../lib/sizeTables.ts";
import { SWG_MM } from "../lib/calculators.ts";
import { productAnswers } from "../content/productAnswers.ts";
import { allProducts } from "../content/products.ts";
import { indorePageSlugs, localPageForProductSlug, manufacturedProductSlugs } from "../content/indorePages.ts";
import { marketRateNow, marketWords } from "../content/marketRates.ts";
import { formatDay, priceRows } from "../lib/prices.ts";
import { rateList, rateListFaqs } from "../content/rateList.ts";
import prices from "../content/prices.json" with { type: "json" };

// The tables follow the calendar (lib/prices.ts); here it stands on the day of the newest market rate, so every price on
// record is shown. What happens as it grows old is in tests/prices.test.mjs.
mock.timers.enable({ apis: ["Date"], now: Math.max(...Object.values(prices.market).map((m) => Date.parse(m.asOf))) });

const root = path.resolve(import.meta.dirname, "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const slugs = allProducts.map((p) => p.slug);
/** Every string of a table with its language, as the page prints it. */
const words = (t, lang) => {
  const say = (x) => (typeof x === "string" ? x : x[lang]);
  return [t.title, t.lead, t.example, t.note, ...t.grids.flatMap((g) => [g.caption, ...g.head, ...g.rows.flat()])].filter(Boolean).map(say);
};

test("every size table belongs to a page, is complete and is in both languages", () => {
  for (const slug of sizeTableSlugs) assert.ok(slugs.includes(slug), `${slug} is not a product`);
  for (const slug of indoreTableSlugs) assert.ok(indorePageSlugs.includes(slug), `${slug} is not an Indore page`);
  for (const [slug, t] of [...sizeTableSlugs.map((s) => [s, sizeTable(s)]), ...indoreTableSlugs.map((s) => [`indore/${s}`, indoreTable(s)])]) {
    for (const lang of ["en", "hi"]) {
      for (const w of words(t, lang)) {
        assert.ok(w, `${slug}: empty ${lang} text`);
        assert.doesNotMatch(w, /NaN|undefined|null|Infinity/, `${slug}: ${w}`);
      }
      assert.match([t.title.hi, t.lead.hi, t.note.hi].join(" "), /[\u0900-\u097F]/, `${slug} has no Hindi`);
    }
    for (const g of t.grids) for (const row of g.rows) assert.equal(row.length, g.head.length, `${slug}: a row does not fill the table`);
  }
});

test("weights agree with the standards, the guides and the calculators", () => {
  for (const [swg, mm] of GAUGE_MM) assert.equal(SWG_MM[swg], mm, `${swg} SWG`);
  assert.equal(roundKg(12).toFixed(3), "0.889");
  assert.equal((roundKg(12) * 12).toFixed(1), "10.7");
  assert.ok(Math.abs(flatKg(50, 6) - 2.355) < 1e-9);
  assert.equal(meshKg(25, 2.5).toFixed(2), "2.81");
  assert.equal(Math.round(openArea(3, 5) * 100), 33);
  assert.ok(chainLinkKg(50, 3) > chainLinkKg(75, 3));
  // IS 808: 50 x 50 x 6 is 4.5 kg a metre; a thicker angle of the same size is never lighter.
  assert.deepEqual(ANGLE_KG.find(([size]) => size === "50 x 50")[1], [2.3, 3.0, 3.8, 4.5, null, null]);
  for (const [size, row] of ANGLE_KG) {
    const w = row.filter((x) => x !== null);
    assert.deepEqual(w, [...w].sort((a, b) => a - b), size);
  }
  assert.ok(BARBED_G.length >= 3);
  // One acre in a square is about 254 m round.
  assert.equal(Math.round(squareBoundary(1)), 254);
  // The nails guide prints the same counts.
  const guide = read("content/blog/posts/nails-guide-wire-nails-roofing-nails-concrete-nails.md");
  for (const [inches, thin, thick] of [[1, 1.63, 2.03], [2, 2.64, 3.25], [3, 3.25, 4.06], [4, 4.06, 4.88]]) {
    const row = guide.split("\n").find((l) => l.startsWith(`| ${inches} inch |`));
    const said = `${nailCount(inches, thick).toLocaleString("en-IN")} to ${nailCount(inches, thin).toLocaleString("en-IN")}`;
    assert.ok(row?.includes(said), `${inches} inch: the guide should say ${said}, it says ${row}`);
  }
});

test("a cost is shown only where the shop's rate fits the weight of the steel", () => {
  assert.equal(costOf({ low: 52, high: 62 }, 27), "₹1,400–1,670");
  assert.equal(costOf({ low: 50, high: 50 }, 2), "₹100");
  // Per-metre and per-sq-m rates that do not match the steel in the product: weights only, until the owner checks them.
  for (const slug of ["gi-pipes", "ms-wiremesh", "gi-wiremesh", "crimp-wiremesh", "gi-weldmesh", "ms-weldmesh", "pvc-coated-weldmesh", "gi-perforated-sheet", "ms-perforated-sheet"]) {
    const t = sizeTable(slug);
    assert.equal(t.example, undefined, slug);
    for (const lang of ["en", "hi"]) assert.doesNotMatch(words(t, lang).join(" "), /₹/, slug);
  }
  // A cost always comes with the line that calls it a guide, not a quote.
  for (const slug of sizeTableSlugs) {
    const t = sizeTable(slug);
    if (JSON.stringify(t.grids).includes("₹")) {
      assert.match(t.note.en, /It is a guide, not a quote/, slug);
      assert.match(t.note.hi, /कोटेशन नहीं/, slug);
    }
  }
});

test("the Indore tables date the market rate they use and match the guides", () => {
  for (const slug of indoreTableSlugs) {
    const t = indoreTable(slug);
    for (const lang of ["en", "hi"]) {
      const r = t.grids.some((g) => g.head.some((h) => /^Cost at the/.test(h.en))) && marketRateNow(slug);
      // A cost from a dated rate says the day in the sentence, over the column and under the table.
      if (r) for (const w of [t.lead, t.note, ...t.grids.map((g) => g.head.at(-1))]) assert.ok(w[lang].includes(formatDay(r.asOf, lang === "hi")), `${slug}: ${w[lang]}`);
    }
    if (JSON.stringify(t.grids).includes("₹")) assert.match(t.note.en, /a guide, not a quote/, slug);
  }
  const guide = read("content/blog/posts/tmt-bar-weight-chart-size-guide-indore.md");
  for (const [mm, sut] of RODS) assert.ok(guide.split("\n").some((l) => l.startsWith(`| ${mm} mm |`) && l.endsWith(`| ${sut} |`)), `${mm} mm is ${sut} sut`);
  assert.equal(PIPE_MM.length, PIPE_KG.length);
});

test("the rate list says what the market rates are, and each worked cost stands on its own", () => {
  const rates = Object.keys(marketWords).map((slug) => ({ name: slug, rate: `₹${prices.market[slug].low}–${prices.market[slug].high}`, date: prices.market[slug].asOf }));
  const [en, hi] = [false, true].map((h) => rateListFaqs(rates, "+91 1", h));
  assert.equal(en.length, hi.length);
  for (const faqs of [en, hi]) for (const { rate, date } of rates) assert.ok(faqs[0].answer.includes(rate) && faqs[0].answer.includes(date));
  for (const h of [false, true]) assert.doesNotMatch(rateListFaqs([], "+91 1", h)[0].answer, /₹|\(\)/);
  assert.doesNotMatch(rateList.title.en + rateList.title.hi, /\d/, "no month or price in the title: the rates have different dates");
  for (const p of allProducts) {
    const w = workedCost(p.slug);
    if (!w) continue;
    assert.match(w.en, /^[A-Z\d₹].*₹.*\.$/, p.slug);
    assert.match(w.hi, /₹.*।$/, p.slug);
    assert.doesNotMatch(w.en + w.hi, /that rate|इस रेट/, p.slug);
  }
});

test("the rate in words is the price list, nothing else", () => {
  for (const p of allProducts) {
    const rows = priceRows(p.slug);
    const said = ratePhrase(p.slug);
    assert.equal(!!said, rows.length > 0, p.slug);
    for (const r of rows) for (const n of [r.low, r.high]) for (const lang of ["en", "hi"]) assert.ok(said[lang].includes(n.toLocaleString("en-IN")), `${p.slug} ${lang}: ${n}`);
  }
});

test("every product has its own answer and price question in both languages", () => {
  assert.deepEqual(Object.keys(productAnswers).sort(), [...slugs].sort());
  for (const part of ["stock", "ask"]) {
    for (const lang of ["en", "hi"]) {
      const said = Object.values(productAnswers).map((a) => a[part][lang]);
      assert.equal(new Set(said).size, said.length, `two products share a ${part} text (${lang})`);
    }
  }
  for (const [slug, a] of Object.entries(productAnswers)) {
    assert.doesNotMatch(JSON.stringify(a), /₹|Rs\b/, `${slug}: rates come from content/prices.json`);
    assert.match(a.stock.hi + a.ask.hi, /[\u0900-\u097F]/, slug);
    assert.match(a.ask.en, /\?$/, slug);
    assert.match(a.ask.hi, /\?$/, slug);
    // Both languages give the same sizes.
    const nums = (s) => [...new Set(s.replace(/18 x 16/g, "").match(/\d+(\.\d+)?/g) ?? [])].sort().join(" ");
    assert.equal(nums(a.stock.hi), nums(a.stock.en), `${slug}: sizes differ between the languages`);
  }
});

test("the answers respect who owns the Indore term and who makes the product", () => {
  for (const [slug, a] of Object.entries(productAnswers)) {
    const owned = !!localPageForProductSlug[slug];
    if (owned) {
      assert.doesNotMatch(a.ask.en, /Indore/, `${slug}: /indore/${localPageForProductSlug[slug]} owns that term`);
      assert.doesNotMatch(a.ask.hi, /इंदौर/, slug);
    }
    const makes = /^makes /.test(a.stock.en);
    assert.equal(makes, manufacturedProductSlugs.includes(slug), `${slug}: "makes" is only for what the shop makes`);
    assert.equal(/खुद बनाई हुई|खुद बनाया हुआ/.test(a.stock.hi), makes, slug);
  }
});

test("sizes in the answers are on the product's own record", () => {
  for (const p of allProducts) {
    const record = JSON.stringify([p.sizes, p.specs, p.variants, p.notes, p.shortDesc, p.useCases, p.brandVariants]).replace(/,(?=\d{3})/g, "");
    // Feet and inches are often stored the other way round ("0.9 m (3 ft)"), so only bare figures are compared.
    for (const n of new Set(productAnswers[p.slug].stock.en.match(/\d+(\.\d+)?/g) ?? [])) {
      assert.ok(new RegExp(`(^|[^\\d.])${n.replace(".", "\\.")}(\\.0)?([^\\d]|$)`).test(record), `${p.slug}: ${n} is not on the product record`);
    }
  }
});
