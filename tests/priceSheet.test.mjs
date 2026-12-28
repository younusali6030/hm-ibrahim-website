// Run: npm test. Guards the owner's price sheet (scripts/price-rules.mjs, docs/price-sheet/README.md).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { codeOf, printPrices, readPriceSheet } from "../scripts/price-rules.mjs";
import { allProducts } from "../content/products.ts";
import { parseIndicativeRate } from "../lib/indicativeRate.ts";
import { indicativeRate, priceRows } from "../lib/prices.ts";

const text = fs.readFileSync(path.join(import.meta.dirname, "..", "content", "prices.json"), "utf8");
const current = JSON.parse(text);
const TODAY = "2099-01-01";

/** The sheet as it would be if nobody had touched it, with one cell changed when asked. */
function sheet(edit = {}, marketEdit = {}) {
  const prices = [["Product", "Low", "High", "Per", "Code", "Checked on"]];
  for (const [slug, rows] of Object.entries(current.products))
    rows.forEach((r, i) => {
      const e = { low: r.low ?? "", high: r.high ?? "", unit: r.unit, ...edit[codeOf(slug, i)] };
      if (!e.drop) prices.push([slug, e.low, e.high, e.unit, codeOf(slug, i), r.checked ?? ""]);
    });
  const market = [["Low", "High", "Checked on", "Code"]];
  for (const [slug, r] of Object.entries(current.market)) {
    const e = { ...r, ...marketEdit[slug] };
    market.push([e.low, e.high, e.asOf, slug]);
  }
  return { prices, market };
}
const read = (s) => readPriceSheet(s, current, TODAY);
const refused = (s, why) => {
  const r = read(s);
  assert.equal(r.prices, null);
  assert.ok(r.problems.some((p) => why.test(p)), r.problems.join("; "));
};

test("an untouched sheet changes nothing, down to the file's text", () => {
  const r = read(sheet());
  assert.deepEqual(r.problems, []);
  assert.deepEqual(r.changed, []);
  assert.equal(printPrices(r.prices), text);
});

test("new prices, a new unit, ₹ and commas, one fixed price and an emptied price all go through", () => {
  const r = read(sheet({ "ms-angles": { low: 54, high: "₹64" }, "sr-sledge-hammer": { low: 500, high: "1,300" }, "gi-weldmesh": { low: 90, high: 90, unit: "kg" }, "gi-wire": { low: "", high: "" } }));
  assert.deepEqual(r.problems, []);
  assert.deepEqual([r.prices.products["ms-angles"][0].low, r.prices.products["ms-angles"][0].high], [54, 64]);
  assert.equal(r.prices.products["sr-sledge-hammer"][0].high, 1300);
  assert.equal(r.prices.products["gi-weldmesh"][0].unit, "kg");
  assert.equal(r.prices.products["gi-wire"][0].low, null);
  assert.equal(r.changed.length, 4);
});

test("typing mistakes are refused, and nothing is half updated", () => {
  refused(sheet({ "ms-angles": { high: "" } }), /number in both/);
  refused(sheet({ "ms-angles": { low: "call" } }), /number in both/);
  refused(sheet({ "ms-angles": { low: 70, high: 60 } }), /Low is more than High/);
  refused(sheet({ "ms-angles": { low: 52.5 } }), /whole rupees/);
  refused(sheet({ "ms-angles": { low: 0 } }), /whole rupees/);
  refused(sheet({ "ms-angles": { low: 520, high: 620 } }), /check the zeros/);
  refused(sheet({ "ms-angles": { unit: "tonne" } }), /"Per" must be one of/);
  refused(sheet({ "pigeon-spikes": { unit: "piece" } }), /must stay metre/);
  refused(sheet({ "pigeon-spikes#2": { low: "", high: "" } }), /fill all its price rows/);
});

test("lost, doubled or unknown rows and renamed headings are refused", () => {
  refused(sheet({ "ms-angles": { drop: true } }), /ms-angles: row is missing/);
  // A price the website had first ("new") waits for its row; the build goes on with the figure in git.
  const waiting = read(sheet({ "rbt-wire": { drop: true } }));
  assert.deepEqual(waiting.problems, []);
  assert.deepEqual(waiting.prices.products["rbt-wire"], current.products["rbt-wire"]);
  const twice = sheet();
  twice.prices.push(twice.prices[1]);
  refused(twice, /there twice/);
  const extra = sheet();
  extra.prices.push(["New", 1, 2, "kg", "new-thing"]);
  refused(extra, /new-thing: not a product/);
  const renamed = sheet();
  renamed.prices[0][1] = "Lowest";
  refused(renamed, /heading missing: Low/);
  refused({ prices: [], market: [] }, /heading missing/);
});

test("market rates: dates from the sheet are read, future dates refused", () => {
  const r = read(sheet({}, { "tmt-bars": { low: 56, high: 74, asOf: 46387 } }));
  assert.deepEqual(r.problems, []);
  assert.deepEqual(r.prices.market["tmt-bars"], { asOf: "2026-12-31", low: 56, high: 74 });
  refused(sheet({}, { "tmt-bars": { asOf: "2099-02-01" } }), /not in the future/);
  refused(sheet({}, { "tmt-bars": { asOf: "soon" } }), /must be a date/);
});

test('an optional "Checked on" column dates a product price; without it nothing changes', () => {
  const dated = (v) => {
    const s = sheet();
    s.prices.find((r) => r[4] === "ms-angles")[5] = v;
    return s;
  };
  assert.deepEqual(read(dated("")).changed, []);
  assert.equal(read(dated("2026-12-20")).prices.products["ms-angles"][0].checked, "2026-12-20");
  assert.equal(read(dated(46376)).prices.products["ms-angles"][0].checked, "2026-12-20");
  refused(dated("last week"), /ms-angles: "Checked on" must be a date/);
  refused(dated("2099-02-01"), /not in the future/);
});

test("every product line on the site says what prices.json says", () => {
  for (const p of allProducts) {
    const rows = current.products[p.slug];
    assert.equal(Boolean(indicativeRate(p.slug)), Boolean(rows), p.slug);
    if (!rows) continue;
    const filled = priceRows(p.slug);
    const want = filled.length ? { low: Math.min(...filled.map((r) => r.low)), high: Math.max(...filled.map((r) => r.high)), unit: rows[0].unit } : null;
    assert.deepEqual(parseIndicativeRate(indicativeRate(p.slug)), want, p.slug);
  }
});
