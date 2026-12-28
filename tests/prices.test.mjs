// Run: npm test. Guards when a price may be shown (lib/prices.ts, TASK-045).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import prices from "../content/prices.json" with { type: "json" };
import { ageInDays, CURRENT_DAYS, DUE_DAYS, formatDay, freshness, indiaDay, indicativeRate, isDated, MARKET_OF, marketRate, nextPriceChange, priceDay, priceReview, priceRows, PRODUCT_SHOWN_DAYS, SHOWN_DAYS, soldBy } from "../lib/prices.ts";
import { indoreTable, indoreTableSlugs, ratePhrase, sizeTable, workedCost } from "../lib/sizeTables.ts";
import { parseIndicativeRate } from "../lib/indicativeRate.ts";
import { allProducts } from "../content/products.ts";

const root = path.resolve(import.meta.dirname, "..");
const DAY = 86400000;
/** A moment in India: ist("2026-12-31", "23:59"). */
const ist = (day, time = "12:00") => Date.parse(`${day}T${time}:00+05:30`);
const ago = (n, day = "2026-12-27") => new Date(Date.parse(day) - n * DAY).toISOString().slice(0, 10);

test("a day starts at midnight in India, not in London", () => {
  assert.equal(indiaDay(Date.parse("2026-12-26T18:29:59Z")), "2026-12-26");
  assert.equal(indiaDay(Date.parse("2026-12-26T18:30:00Z")), "2026-12-27");
  assert.equal(ageInDays("2026-12-26", ist("2026-12-26", "23:59")), 0);
  assert.equal(ageInDays("2026-12-26", ist("2026-12-27", "00:00")), 1);
});

test("checked today, a week ago, last month, too long ago", () => {
  const now = ist("2026-12-27");
  const state = (n) => freshness(ago(n), now);
  assert.equal(state(0), "current");
  assert.equal(state(CURRENT_DAYS), "current");
  assert.equal(state(CURRENT_DAYS + 1), "past");
  assert.equal(state(SHOWN_DAYS), "past");
  assert.equal(state(SHOWN_DAYS + 1), "expired");
  // The change comes at the Indian midnight that ends the last allowed day.
  assert.equal(freshness("2026-12-20", ist("2026-12-27", "23:59")), "current");
  assert.equal(freshness("2026-12-20", ist("2026-12-28", "00:00")), "past");
});

test("no date, a wrong date and a future date all count as not checked", () => {
  const now = ist("2026-12-27");
  for (const bad of [undefined, null, "", "soon", "2026-13-01", "2026-02-30", "27/12/2026", "2026-12", "2026-12-28", "2099-01-01"]) {
    assert.equal(ageInDays(bad, now), null, String(bad));
    assert.equal(freshness(bad, now), "expired", String(bad));
  }
  assert.equal(freshness("2026-12-27", ist("2026-12-26", "23:59")), "expired", "tomorrow's date is not a check yet");
});

test("month ends, the year end and 29 February are counted in days", () => {
  assert.equal(ageInDays("2026-11-30", ist("2026-12-01", "00:01")), 1);
  assert.equal(ageInDays("2026-12-31", ist("2027-01-01", "00:00")), 1);
  assert.equal(freshness("2026-12-31", ist("2027-01-07")), "current");
  assert.equal(freshness("2026-12-31", ist("2027-01-08")), "past");
  assert.equal(freshness("2026-12-31", ist("2027-02-14")), "past");
  assert.equal(freshness("2026-12-31", ist("2027-02-15")), "expired");
  assert.equal(ageInDays("2028-02-28", ist("2028-03-01")), 2);
});

test("a market rate keeps the owner's date and figures whatever the day, then goes", () => {
  for (const [slug, m] of Object.entries(prices.market)) {
    const t = ist(m.asOf);
    assert.deepEqual(marketRate(slug, t), { ...m, state: "current" });
    assert.deepEqual(marketRate(slug, t + 30 * DAY), { ...m, state: "past" });
    assert.equal(marketRate(slug, t + (SHOWN_DAYS + 1) * DAY), null);
    assert.equal(marketRate(slug, t - DAY), null, "not before the day it was checked");
  }
  assert.equal(marketRate("no-such-page"), null);
});

test("dated product prices run out with their date; undated ones are the shop's approximate range", () => {
  const t = ist(prices.market["tmt-bars"].asOf);
  assert.equal(priceRows("tmt-bars", t)[0].checked, prices.market["tmt-bars"].asOf);
  assert.deepEqual(priceRows("tmt-bars", t + 46 * DAY), []);
  assert.equal(indicativeRate("tmt-bars", t + 46 * DAY), "Contact us for the price.");
  assert.equal(parseIndicativeRate(indicativeRate("tmt-bars", t + 46 * DAY)), null, "no Product schema without a price");
  assert.match(indicativeRate("tmt-bars", t), new RegExp(`checked on ${formatDay(prices.market["tmt-bars"].asOf, false)}`));
  assert.equal(soldBy("tmt-bars"), "kg");
  assert.deepEqual(["tmt-bars", "chain-link-fencing", "ms-perforated-sheet", "gi-perforated-sheet", "ms-angles"].map(isDated), [true, true, true, true, false]);
  assert.equal(priceRows("ms-angles", t + 4000 * DAY)[0].checked, undefined);

  // A "Checked on" date in the sheet gives any product the same end.
  const row = prices.products["ms-angles"][0];
  row.checked = "2026-12-01";
  try {
    assert.equal(priceRows("ms-angles", ist("2026-12-01") + PRODUCT_SHOWN_DAYS * DAY).length, 1);
    assert.equal(priceRows("ms-angles", ist("2026-12-01") + (PRODUCT_SHOWN_DAYS + 1) * DAY).length, 0);
  } finally {
    delete row.checked;
  }
});

test("goods with a market rate run out with it, whatever date their own row carries", () => {
  for (const [slug, market] of Object.entries(MARKET_OF)) {
    const row = prices.products[slug][0];
    const asOf = prices.market[market].asOf;
    const t = ist(asOf);
    const without = nextPriceChange(t + 46 * DAY);
    const day = new Date(t + 30 * DAY).toISOString().slice(0, 10);
    row.checked = day;
    try {
      assert.equal(priceRows(slug, t)[0].checked, asOf, slug);
      assert.deepEqual(priceRows(slug, t + (SHOWN_DAYS + 1) * DAY), [], `${slug} outlived the ${market} page`);
      assert.equal(marketRate(market, t + (SHOWN_DAYS + 1) * DAY), null);
      assert.equal(priceReview(t).find((r) => r.code === slug).checked, asOf);
      assert.equal(nextPriceChange(t + 46 * DAY), without, "a date that is not used causes no rebuild");
    } finally {
      delete row.checked;
    }
  }
});

test("one checked line does not make the other line of a product look checked", () => {
  const rows = prices.products["pigeon-spikes"];
  assert.ok(rows.length > 1, "this product has two price lines");
  const was = rows.map((r) => r.checked);
  const now = ist("2026-12-27");
  try {
    rows.forEach((r) => delete r.checked);
    assert.equal(priceDay("pigeon-spikes", now), null);
    rows[0].checked = "2026-12-20";
    assert.equal(priceDay("pigeon-spikes", now), null);
    assert.doesNotMatch(indicativeRate("pigeon-spikes", now), /checked on/);
    rows[1].checked = "2026-12-05";
    assert.equal(priceDay("pigeon-spikes", now), "2026-12-05", "the oldest of the two");
    assert.match(indicativeRate("pigeon-spikes", now), /checked on 5 Dec 2026/);
  } finally {
    rows.forEach((r, i) => (was[i] ? (r.checked = was[i]) : delete r.checked));
  }
});

test("a date that cannot be read hides the price and breaks nothing", () => {
  const row = prices.products["ms-angles"][0];
  const was = row.checked;
  const now = ist("2026-12-27");
  delete row.checked;
  const next = nextPriceChange(now);
  row.checked = "not a date";
  try {
    assert.deepEqual(priceRows("ms-angles", now), []);
    assert.equal(nextPriceChange(now), next);
    const line = priceReview(now).find((r) => r.code === "ms-angles");
    assert.deepEqual([line.status, line.lastDay], ["expired", null]);
  } finally {
    if (was) row.checked = was;
    else delete row.checked;
  }
});

test("a price already on record goes everywhere at once, in both languages", (t) => {
  const last = Math.max(...Object.values(prices.market).map((m) => Date.parse(m.asOf)));
  t.mock.timers.enable({ apis: ["Date"], now: last + 6.5 * 3600 * 1000 });
  const text = () => JSON.stringify([
    ["tmt-bars", "chain-link-fencing-jaali", "perforated-sheets"].map((s) => [s in prices.market && marketRate(s), indoreTable(s)]),
    ["tmt-bars", "chain-link-fencing", "ms-perforated-sheet"].map((s) => [ratePhrase(s), sizeTable(s), workedCost(s), indicativeRate(s)]),
  ]);
  assert.match(text(), /₹/);
  t.mock.timers.setTime(last + 60 * DAY);
  assert.doesNotMatch(text(), /₹/, "a figure outlived its date");
  // Tables that mix several products lose the dated ones only, and never print a gap in a sentence.
  for (const slug of indoreTableSlugs) {
    const table = indoreTable(slug);
    for (const lang of ["en", "hi"]) assert.doesNotMatch(`${table.title[lang]} ${table.lead[lang]} ${table.note[lang]}`, /–(?!\d)|null|undefined|NaN|\{/, `${slug} ${lang}`);
  }
});

test("every product on the site takes its price from prices.json", () => {
  const slugs = new Set(allProducts.map((p) => p.slug));
  for (const slug of Object.keys(prices.products)) assert.ok(slugs.has(slug), slug);
  // One door: nothing but lib/prices.ts and the scripts that fill the file may read it.
  const files = ["app", "components", "content", "lib"].flatMap((d) => fs.readdirSync(path.join(root, d), { recursive: true }).map((f) => path.join(d, String(f))));
  const readers = files.filter((f) => /\.tsx?$/.test(f) && /prices\.json"/.test(fs.readFileSync(path.join(root, f), "utf8")));
  assert.deepEqual(readers, [path.join("lib", "prices.ts")]);
});

test("pages are rebuilt often enough for a price to leave on time", () => {
  const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
  assert.match(read("app/[lang]/layout.tsx"), /await refreshWhenPricesChange\(\);/);
  assert.match(read("app/api/find/[lang]/route.ts"), /await refreshWhenPricesChange\(\);/);
  assert.match(read("next.config.mjs"), /outputFileTracingIncludes: \{ '\/\*\*': \['\.\/content\/blog\/posts\/\*\.md', '\.\/content\/blog\/posts-hi\/\*\.md'\] \}/);
});

test("the file written once per release holds no dated price", () => {
  const llms = read("public/llms.txt");
  function read(p) { return fs.readFileSync(path.join(root, p), "utf8"); }
  for (const slug of allProducts.map((p) => p.slug).filter(isDated)) assert.match(llms.split("\n").find((l) => l.includes(`/products/${slug})`)), /Ask for the rate\./, slug);
  assert.doesNotMatch(llms.slice(llms.indexOf("MARKET:START"), llms.indexOf("MARKET:END")), /₹|\b20\d\d\b/);
});

test("a rebuild is due exactly when a price changes state, and at no other moment", () => {
  const all = () => [...Object.keys(prices.market).map((s) => (t) => JSON.stringify(marketRate(s, t))), ...Object.keys(prices.products).map((s) => (t) => JSON.stringify(priceRows(s, t)))];
  const look = (t) => all().map((f) => f(t)).join("|");
  const row = prices.products["ms-angles"][0];
  const was = row.checked;
  row.checked = "2026-12-28";
  try {
    let t = ist("2026-12-28", "00:00");
    let changes = 0;
    for (let next = nextPriceChange(t); next !== null; next = nextPriceChange(t)) {
      assert.equal(new Date(next + 5.5 * 3600 * 1000).toISOString().slice(11), "00:00:00.000Z", "always midnight in India");
      assert.equal(look(next - 1), look(t), "nothing changes before it");
      assert.notEqual(look(next), look(t), "something changes at it");
      t = next;
      changes += 1;
    }
    assert.ok(changes >= 1 && changes < 60, `${changes} changes`);
    assert.equal(look(t), look(t + 4000 * DAY), "nothing changes after the last one");
  } finally {
    if (was) row.checked = was;
    else delete row.checked;
  }
});

test("the owner's review list names what to check, and never invents a date", () => {
  const row = prices.products["ms-angles"][0];
  const was = row.checked;
  const one = (t) => priceReview(t).find((r) => r.code === "ms-angles");
  try {
    delete row.checked;
    assert.deepEqual(one(ist("2026-12-28")), { code: "ms-angles", low: row.low, high: row.high, unit: "kg", checked: null, lastDay: null, status: "approximate" });
    row.checked = "2026-12-28";
    assert.equal(one(ist("2026-12-28")).status, "verified");
    assert.equal(one(ist("2026-12-28")).lastDay, "2027-03-28");
    assert.equal(one(ist("2027-03-28") - DUE_DAYS * DAY).status, "due");
    assert.equal(one(ist("2027-03-28", "23:59")).status, "due");
    assert.equal(priceRows("ms-angles", ist("2027-03-28", "23:59")).length, 1);
    assert.equal(one(ist("2027-03-29", "00:00")).status, "expired");
    assert.equal(priceRows("ms-angles", ist("2027-03-29", "00:00")).length, 0);
  } finally {
    if (was) row.checked = was;
    else delete row.checked;
  }
  assert.equal(priceReview().length, Object.values(prices.products).flat().length, "every price line is on the list");
});

test("the sheet's Status column counts the same days as the website", () => {
  for (const f of ["docs/price-sheet/update-website-button.gs", "scripts/price-sheet.py"]) {
    const s = fs.readFileSync(path.join(root, f), "utf8");
    assert.match(s, new RegExp(`PRODUCT_DAYS = ${PRODUCT_SHOWN_DAYS}\\b`), f);
    assert.match(s, new RegExp(`MARKET_DAYS = ${SHOWN_DAYS}\\b`), f);
    assert.match(s, new RegExp(`DUE_DAYS = ${DUE_DAYS}\\b`), f);
    const goods = s.match(/MARKET_GOODS = [[{]([^\]}]+)[\]}]/)[1].match(/[a-z-]{3,}/g);
    assert.deepEqual(goods.sort(), Object.keys(MARKET_OF).sort(), `${f}: goods that follow the market tab`);
  }
});
