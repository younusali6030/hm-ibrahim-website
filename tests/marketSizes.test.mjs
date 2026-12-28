import assert from "node:assert/strict";
import test from "node:test";
import { allProducts } from "../content/products.ts";
import { marketSizes } from "../content/marketSizes.ts";
import { SPEC_LABELS } from "../lib/enquiry.ts";
import { indicativeRate, RATE_FOR } from "../lib/prices.ts";
import { ratePhrase } from "../lib/sizeTables.ts";
import { brandGuides } from "../content/brandGuides.ts";

const slugs = new Set(allProducts.map((p) => p.slug));
/** "4 mm" is on the page as a 4, or inside "3–6", in a column headed "Wire (mm)". */
const inColumn = (m, option) => {
  const [, n, unit] = option.match(/^([\d.]+) (mm)$/) ?? [];
  if (!unit) return false;
  return m.tables.some((t) => t.head.some((h, i) => h.en?.endsWith(`(${unit})`) && t.rows.some((r) => {
    const cell = typeof r[i] === "string" ? r[i] : r[i].en;
    return cell.split(/, /).some((part) => { const [lo, hi = lo] = part.split("–").map(Number); return +n >= lo && +n <= hi; });
  })));
};
const every = (m) => [m.lead, m.note, ...m.tables.flatMap((t) => [t.caption, ...t.head, ...t.rows.flat()]), ...(m.faqs ?? []).flatMap((f) => [f.q, f.a])].filter(Boolean);

test("market sizes belong to a product and are whole tables", () => {
  for (const [slug, m] of Object.entries(marketSizes)) {
    assert.ok(slugs.has(slug), `${slug} is not a product`);
    assert.ok(m.tables.length > 0, `${slug} has no table`);
    for (const t of m.tables) for (const r of t.rows) assert.equal(r.length, t.head.length, `${slug}: "${t.caption.en}" has a short or long row`);
  }
});

test("every sentence is in both languages", () => {
  for (const [slug, m] of Object.entries(marketSizes))
    for (const x of every(m)) {
      if (typeof x === "string") {
        assert.doesNotMatch(x, /[a-z]{4,}/, `${slug}: "${x}" needs Hindi`);
        continue;
      }
      assert.ok(x.en.trim() && x.hi.trim(), `${slug}: empty text`);
      assert.doesNotMatch(x.en, /[\u0900-\u097f]/, `${slug}: Hindi in the English text`);
    }
});

test("sizes to order are never called stock, and never carry a price", () => {
  for (const [slug, m] of Object.entries(marketSizes))
    for (const x of every(m)) {
      const text = typeof x === "string" ? x : `${x.en} ${x.hi}`;
      assert.doesNotMatch(text, /₹|\bRs\.?\s?\d|\brupees?\b|रुपये/i, `${slug}: price in "${text}"`);
      assert.doesNotMatch(text, /in stock|ready stock|always available|स्टॉक में है|तैयार स्टॉक/i, `${slug}: stock claim in "${text}"`);
    }
});

test("what a customer can choose is on the page", () => {
  for (const [slug, m] of Object.entries(marketSizes)) {
    const p = allProducts.find((q) => q.slug === slug);
    const page = JSON.stringify([p, every(m)]).replace(/\\"/g, '"').toLowerCase();
    for (const c of m.ask ?? []) {
      assert.ok(SPEC_LABELS[c.k], `${slug}: no label for ${c.k}`);
      for (const o of [...c.options, ...(c.tata ?? [])]) assert.ok(o === "Any brand" || page.includes(o.toLowerCase()) || inColumn(m, o), `${slug}: "${o}" can be chosen but is not on the page`);
    }
  }
});

test("a page that also sells a Tata line says whose rate it shows, and claims no dealership for the tools", () => {
  for (const p of allProducts) {
    const tata = p.specs?.some((s) => s.label === "Brand" && /Tata/.test(s.value));
    if (tata && indicativeRate(p.slug)) assert.ok(RATE_FOR[p.slug], `${p.slug}: whose rate is it?`);
  }
  for (const slug of Object.keys(RATE_FOR)) assert.match(ratePhrase(slug).en, /\((SR|regular|7 to 8 ft)\)$/, slug);
  const agrico = [...Object.values(brandGuides.tata.faqs), ...Object.values(marketSizes).flatMap((m) => m.faqs ?? [])].map((f) => f.a.en).filter((x) => x.includes("Agrico"));
  assert.ok(agrico.length > 0);
  for (const x of agrico) assert.doesNotMatch(x, /(authorised|appointed)[^.]*Agrico|Agrico[^.]*(authorised|appointed) dealer/i);
});
