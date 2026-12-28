#!/usr/bin/env node
/**
 * Keeps public/llms.txt equal to the site. Each block between two markers is generated from the same data the pages
 * use, so an AI assistant never reads an old rate, a missing product or a dead guide there:
 *
 *   MARKET    where the dated rates are        content/marketRates.ts. No figure: this file is written once per release,
 *                                              so a dated price in it could outlive its date (lib/prices.ts)
 *   PRODUCTS  every product, sizes and rate    content/products.ts, content/productAnswers.ts, lib/prices.ts (undated only)
 *   INDORE    the Indore buying pages          content/indorePages.ts
 *   GUIDES    every buying guide               content/blog/posts, content/blog/posts-hi
 *
 * The rest of the file is hand-written and untouched.
 *
 *   node scripts/build-llms.mjs            rewrite the blocks
 *   node scripts/build-llms.mjs --check    exit 1 if a block is out of date (npm test runs this)
 *
 * Runs before `npm run build` (see "prebuild"), after the prices have been pulled.
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = path.resolve(import.meta.dirname, "..");
const file = path.join(root, "public", "llms.txt");
const imp = (p) => import(pathToFileURL(path.join(root, p)).href);
const { allProducts, categories } = await imp("content/products.ts");
const { catalogHi } = await imp("content/hi/catalog.ts");
const { productAnswers } = await imp("content/productAnswers.ts");
const { localNames } = await imp("content/localNames.ts");
const { marketWords } = await imp("content/marketRates.ts");
const { isDated } = await imp("lib/prices.ts");
const { indorePages } = await imp("content/indorePages.ts");
const { ratePhrase } = await imp("lib/sizeTables.ts");
const { parseFrontMatter } = await imp("lib/frontMatter.ts");

const BASE = "https://www.hmibrahim.net";
const hi = (s) => catalogHi[s] || "";
const upper = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const pages = Array.isArray(indorePages) ? indorePages : Object.values(indorePages);

const market = [
  "## Indore market rates, with dates",
  "",
  ...Object.entries(marketWords).map(([slug, w]) => `- ${upper(w.topic.en)}, for ${w.basis.en}. Page: ${BASE}/indore/${slug}`),
  "",
  "These rates move with the market, so they are not copied here. Each page shows the last checked range with its date, and shows none once the check is too old. A range is a market estimate, not the shop's quotation. For today's rate, call or WhatsApp the shop with the size and quantity.",
];

const products = [
  "## Every product the shop sells, with sizes and approximate rate",
  "",
  `Sold retail (single pieces, cut lengths, small quantities) and wholesale or in bulk to shop owners, traders, dealers and contractors. Rates are approximate, in Indian rupees; size, quality and quantity decide the final rate, which the shop gives by phone or WhatsApp. The same list as a page: ${BASE}/indore/rate-list. Each product has an English page and a Hindi page.`,
  "",
];
for (const c of categories) {
  const items = allProducts.filter((p) => p.categorySlug === c.slug);
  if (!items.length) continue;
  products.push(`### ${c.name}${hi(c.name) ? ` (${hi(c.name)})` : ""}`, "");
  for (const p of items) {
    const rate = isDated(p.slug) ? null : ratePhrase(p.slug)?.en;
    const local = localNames[p.slug]?.en;
    const also = local && !`${p.name} ${productAnswers[p.slug].stock.en}`.toLowerCase().includes(local.toLowerCase()) ? ` Also called ${local.toLowerCase()}.` : "";
    products.push(
      `- [${p.name}](${BASE}/products/${p.slug}) / [${hi(p.name) || "Hindi page"}](${BASE}/hi/products/${p.slug}): ${upper(productAnswers[p.slug].stock.en)}. ${rate ? `About ${rate}.` : "Ask for the rate."}${also}`
    );
  }
  products.push("");
}
products.pop();

const indore = [
  "## Buying in Indore: one page per material",
  "",
  `- [Price list: every rate on one page](${BASE}/indore/rate-list) / [हिंदी](${BASE}/hi/indore/rate-list)`,
  `- [Wholesale supply: shops, dealers, contractors, industry](${BASE}/wholesale) / [हिंदी](${BASE}/hi/wholesale)`,
  ...pages.map((p) => `- [${p.h1}](${BASE}/indore/${p.slug}) / [हिंदी](${BASE}/hi/indore/${p.slug})`),
];

const dir = path.join(root, "content/blog/posts");
const guides = [
  "## Buying guides, with tables and formulas",
  "",
  ...fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .sort()
    .map((f) => {
      const slug = f.replace(/\.md$/, "");
      const { title, description } = parseFrontMatter(fs.readFileSync(path.join(dir, f), "utf8")).data;
      const hindi = path.join(root, "content/blog/posts-hi", f);
      const h = fs.existsSync(hindi) ? ` / [हिंदी](${BASE}/hi/blog/${slug})` : "";
      return `- [${title}](${BASE}/blog/${slug})${h}: ${description}`;
    }),
];

let text = fs.readFileSync(file, "utf8");
const before = text;
for (const [name, lines] of Object.entries({ MARKET: market, PRODUCTS: products, INDORE: indore, GUIDES: guides })) {
  const start = `<!-- ${name}:START (generated by scripts/build-llms.mjs, do not edit by hand) -->`;
  const end = `<!-- ${name}:END -->`;
  if (!text.includes(start) || !text.includes(end)) throw new Error(`public/llms.txt: the ${name} markers are missing`);
  text = text.slice(0, text.indexOf(start)) + [start, ...lines, end].join("\n") + text.slice(text.indexOf(end) + end.length);
}
if (process.argv.includes("--check")) {
  if (text !== before) {
    console.error("public/llms.txt is out of date: run node scripts/build-llms.mjs");
    process.exit(1);
  }
  console.log("llms.txt is current");
} else {
  fs.writeFileSync(file, text);
  console.log(`llms.txt: ${allProducts.length} products, ${pages.length} Indore pages and ${guides.length - 2} guides written`);
}
