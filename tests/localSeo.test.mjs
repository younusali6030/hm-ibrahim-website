// Local SEO: the shop's Google listing, one address everywhere, and products that were folded together.
import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";

const { shopMapUrl, shopDirectionsUrl } = await import("../lib/maps.ts");
const { site } = await import("../content/site.ts");
const { cleanItem } = await import("../lib/enquiry.ts");
const { indoreFaqs, outsideIndore } = await import("../content/indoreStory.ts");
const { indoreFaqsHi } = await import("../content/hi/indore.ts");
const { getProductBySlug, allProducts } = await import("../content/products.ts");
const read = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("every map button opens the shop's own Google listing", () => {
  assert.equal(new URL(shopMapUrl).searchParams.get("query_place_id"), site.googlePlaceId);
  assert.equal(new URL(shopDirectionsUrl()).searchParams.get("destination_place_id"), site.googlePlaceId);
  for (const f of ["components/visit/VisitUs.tsx", "components/home/ShopFront.tsx", "components/layout/Footer.tsx", "app/[lang]/contact/success/QuoteSuccessContent.tsx"])
    assert.ok(!read(f).includes("google.com/maps/search"), `${f} builds its own map link`);
});

test("the shop's own words never claim a second shop", () => {
  assert.equal(site.address.pincode, "452007");
  assert.ok(!/our (dewas|ujjain|pithampur|bhopal|mhow) (shop|branch|office)/i.test(read("content/indoreStory.ts")));
});

test("ordering from outside Indore says where the shop is, in both languages", () => {
  assert.match(outsideIndore.lead.en, /Siyaganj, Indore/);
  assert.match(outsideIndore.lead.hi, /सियागंज, इंदौर/);
  assert.equal(indoreFaqs.length, indoreFaqsHi.length);
  assert.ok(!/\d+\s*(hours?|days?|घंटे|दिन)/.test(JSON.stringify(outsideIndore)), "no delivery time is promised");
  for (const s of [...outsideIndore.steps, ...outsideIndore.links]) assert.ok(s.en && s.hi);
});

test("jhatka dori is jhatka wire: old links and saved lists still work", () => {
  assert.ok(!getProductBySlug("jhatka-dori"));
  const item = cleanItem({ slug: "jhatka-dori", specs: [{ k: "length", en: "200 m", hi: "200 m" }], amount: "3", unit: "roll" });
  assert.equal(item.slug, "jhatka-machine-fencing-wire");
  assert.equal(item.amount, "3");
  const config = read("next.config.mjs");
  for (const p of ["", "/hi"]) assert.ok(config.includes(`source: '${p}/products/jhatka-dori', destination: '${p}/products/jhatka-machine-fencing-wire', permanent: true`));
});

test("jhatka wire and clutch wire are in fencing", () => {
  for (const slug of ["jhatka-machine-fencing-wire", "clutch-wire"]) assert.equal(allProducts.find((p) => p.slug === slug).categorySlug, "fencing-material");
});
