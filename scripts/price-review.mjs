#!/usr/bin/env node
/**
 * The owner's list of prices to check: every price on the website, when it was last checked, until which day it is
 * shown, and its English and Hindi page.
 *
 *   npm run prices:review                      counts, and what needs checking now
 *   npm run prices:review -- --csv out.csv     the whole list, for a spreadsheet
 *
 * It reads content/prices.json. To review what the owner's Google Sheet holds now, run scripts/pull-prices.mjs first.
 * It never writes a price or a date.
 */
import fs from "node:fs";
import { allProducts, categories } from "../content/products.ts";
import { formatDay, indiaDay, priceReview } from "../lib/prices.ts";

const SITE = "https://www.hmibrahim.net";
const SAYS = {
  verified: "Checked, date shown",
  due: "Check again soon",
  expired: "Too old, not shown",
  approximate: "No date: shown as approximate",
  none: "No price, asks for a quote",
};
const products = new Map(allProducts.map((p) => [p.slug, { name: p.name, category: categories.find((c) => c.slug === p.categorySlug)?.name }]));
const rows = priceReview().map((r) => ({ ...r, slug: r.code.split("#")[0], ...products.get(r.code.split("#")[0]) }));
const range = (r) => (r.low === null ? "" : r.low === r.high ? `₹${r.low}` : `₹${r.low}–${r.high}`);

const at = process.argv.indexOf("--csv");
if (at !== -1) {
  const cell = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
  const head = ["Category", "Product", "Code", "Low", "High", "Per", "Checked on", "Shown until", "Status", "English page", "Hindi page"];
  const body = rows.map((r) => [r.category, r.name, r.code, r.low, r.high, r.unit, r.checked, r.lastDay, SAYS[r.status], `${SITE}/products/${r.slug}`, `${SITE}/hi/products/${r.slug}`]);
  fs.writeFileSync(process.argv[at + 1], `\ufeff${[head, ...body].map((l) => l.map(cell).join(",")).join("\n")}\n`);
  console.log(`${rows.length} price lines written to ${process.argv[at + 1]}`);
}
console.log(`Prices on ${formatDay(indiaDay(), false)} (India time)`);
for (const [status, words] of Object.entries(SAYS)) console.log(`${String(rows.filter((r) => r.status === status).length).padStart(4)}  ${words}`);
for (const r of rows.filter((x) => x.status === "expired" || x.status === "due")) console.log(`  ${SAYS[r.status]}: ${r.name}, ${range(r)} per ${r.unit}, checked ${r.checked}, last day ${r.lastDay}`);
