// Run: npm test. TASK-037: one address per page. Details a link carries sit after "#", never after "?".
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { categories } from "../content/products.ts";
import { quoteLink, readQuoteDetails } from "../lib/enquiry.ts";
import { movedAddress, RANGE_PAGES } from "../lib/movedLinks.ts";

const root = path.resolve(import.meta.dirname, "..");
const open = (href) => {
  const u = new URL(href, "https://x.invalid");
  return Object.fromEntries(readQuoteDetails(u.search, u.hash));
};

test("a quote link gives the form exactly what was chosen", () => {
  assert.equal(quoteLink(), "/contact");
  assert.equal(quoteLink({ product: "", brand: null, category: undefined }), "/contact");
  const all = { product: "tmt-bars", category: "structural-items", brand: "Tata", size: '2" mesh, 5 ft & more', qty: "500 kg", location: "पीथमपुर" };
  assert.deepEqual(open(quoteLink(all)), all);
  assert.equal(new URL(quoteLink(all), "https://x.invalid").search, "", "nothing after ?");
});

test("old links and in-page anchors still read correctly", () => {
  assert.deepEqual(open("/contact?product=gi-wire&quantity=5"), { product: "gi-wire", quantity: "5" });
  assert.deepEqual(open("/contact?product=gi-wire#main"), { product: "gi-wire" });
  assert.deepEqual(open("/contact?product=gi-wire#product=binding-wire"), { product: "binding-wire" });
});

test("no page links to an address with details after ?", () => {
  const bad = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(ts|tsx|md)$/.test(e.name)) {
        fs.readFileSync(p, "utf8")
          .split("\n")
          .forEach((l, i) => {
            if (/["'`(]\/(hi\/)?(contact|products)(\?|\$\{[^}]*\?)/.test(l)) bad.push(`${path.relative(root, p)}:${i + 1}`);
          });
      }
    }
  };
  for (const d of ["app", "components", "content"]) walk(path.join(root, d));
  assert.deepEqual(bad, []);
});

test("old addresses move to the one real page and keep their details", () => {
  const go = (href) => {
    const u = new URL(href, "https://x.invalid");
    const m = movedAddress(u.pathname, u.searchParams);
    return m && `${m.pathname}${m.search ? `?${m.search}` : ""}${m.hash ? `#${m.hash}` : ""}`;
  };
  assert.equal(go("/contact?product=gi-wire&category=wires"), "/contact#product=gi-wire&category=wires");
  assert.equal(go("/hi/contact?brand=tata&utm_source=gbp"), "/hi/contact?utm_source=gbp#brand=tata");
  assert.equal(go("/products?category=wiremesh"), "/categories/wiremesh");
  assert.equal(go("/hi/products?category=chicken-mesh"), "/hi/categories/wiremesh");
  assert.equal(go("/products?category=wires&q=taar"), "/products#q=taar&category=wires");
  assert.equal(go("/products?category=nothing"), "/products#category=nothing");
  assert.equal(go("/products?category=constructor"), "/products#category=constructor");
  for (const same of ["/contact", "/contact?utm_source=gbp", "/contact?product=", "/contact/success?product=x", "/products/gi-wire?q=x", "/indore?q=x"]) assert.equal(go(same), null, same);
});

test("every range has its page in the old-link list", () => {
  const slugs = categories.map((c) => c.slug);
  for (const s of slugs) assert.equal(RANGE_PAGES[s], s, `${s} is missing from lib/movedLinks.ts`);
  for (const [from, to] of Object.entries(RANGE_PAGES)) assert.ok(slugs.includes(to), `${from} points at ${to}`);
});

test("an old /quote link reaches the form in one step, with its details", () => {
  const to = (p, q = "") => movedAddress(p, new URLSearchParams(q));
  assert.deepEqual(to("/quote"), { pathname: "/contact", search: "", hash: "" });
  assert.deepEqual(to("/quote", "product=gi-wire&utm_source=x"), { pathname: "/contact", search: "utm_source=x", hash: "product=gi-wire" });
  assert.deepEqual(to("/hi/quote", "product=gi-wire"), { pathname: "/hi/contact", search: "", hash: "product=gi-wire" });
});
