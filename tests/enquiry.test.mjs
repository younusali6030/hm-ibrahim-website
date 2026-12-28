// Run: npm test. What a customer can choose, and the message those choices make (TASK-046).
import test from "node:test";
import assert from "node:assert/strict";
import { allProducts } from "../content/products.ts";
import { catalogHi } from "../content/hi/catalog.ts";
import { catalogExtraHi } from "../content/hi/catalogExtra.ts";
import { enquirySpecs, SIZE_MEANS } from "../content/enquirySpecs.ts";
import { productNames } from "../content/productNames.ts";
import { site } from "../content/site.ts";
import { askFields, writtenHi, writtenOut } from "../lib/enquiryFields.ts";
import { marketSizes } from "../content/marketSizes.ts";
import { cleanItem, enquiryMessage, itemFromDetails, itemLine, itemRows, MAX_ITEMS, NOT_SURE, quoteHrefFor, readQuoteDetails, SPEC_LABELS } from "../lib/enquiry.ts";
import { getWhatsAppLink } from "../lib/whatsapp.ts";
import { quantityUnits } from "../lib/askChoices.ts";
import { sheetKind } from "../components/product/specSheet.ts";
import { soldBy } from "../lib/prices.ts";

const hindi = (s) => catalogExtraHi[s] ?? catalogHi[s] ?? s;
const bySlug = (slug) => allProducts.find((p) => p.slug === slug);
const each = (fn) => {
  for (const p of allProducts) for (const [brand, f] of Object.entries(askFields(p, hindi))) fn(p, brand, [...f.main, ...f.more]);
};

test("every product has its choices, and its name in both languages", () => {
  const slugs = allProducts.map((p) => p.slug);
  assert.deepEqual(Object.keys(enquirySpecs).sort(), [...slugs].sort());
  assert.deepEqual(Object.keys(productNames).sort(), [...slugs].sort());
  // GI pipe is rated by the kilo and also bought by the metre.
  const units = (p) => (p.slug === "gi-pipes" ? ["metre", ...quantityUnits(sheetKind(p), "kg")] : quantityUnits(sheetKind(p), soldBy(p.slug)));
  for (const p of allProducts) assert.deepEqual([...productNames[p.slug]], [p.name, hindi(p.name), units(p)], p.slug);
  for (const slug of Object.keys(SIZE_MEANS)) assert.ok(slugs.includes(slug), slug);
});

/** "2.5 mm" is offered when the record says it, or gives a range it falls in ("0.5 mm to 3 mm"). */
function inRecord(p, brand, option) {
  const v = brand === "any" ? null : p.brandVariants.find((x) => x.brandId === brand);
  const text = JSON.stringify([p.specs, p.sizes, p.materials, p.variants, p.useCases, p.notes, v?.specs, v?.sizes, v?.materials, v?.useCases, marketSizes[p.slug]]).replace(/\\"/g, '"').replace(/(\d) mm x/g, "$1 x").toLowerCase();
  const want = option.toLowerCase();
  if (text.includes(want)) return true;
  const n = Number.parseFloat(want);
  if (Number.isFinite(n) && !want.includes(" x ")) {
    const unit = want.replace(/^[\d.]+ ?/, "").split(" ")[0];
    // "15 m and 30 m", "5, 10 and 25 kg", "20, 40 and 60 per inch", "2, 3, 5 and 6 mm"
    if (new RegExp(`(^|[^\\d.])${want.match(/^[\d.]+/)[0].replace(".", "\\.")}(\\.0)?( ?${unit}|(, [\\d.]+)* (and|/) [\\d.]+ ${unit})`).test(text)) return true;
    for (const [, lo, hi] of text.matchAll(new RegExp(`([\\d.]+) ?${unit} to ([\\d.]+)\\+? ?${unit}`, "g"))) if (n >= +lo && n <= +hi) return true;
    return false;
  }
  return want.split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !["the", "tube", "pipe"].includes(w)).every((w) => text.includes(w.replace(/s$/, "")));
}

test("nothing is offered that the product's own record does not say", () => {
  each((p, brand, fields) => {
    for (const f of fields) {
      if (f.k === "make" && f.options.some((o) => o[0] === "Any brand")) {
        assert.ok(p.tataOfficial || p.tataAvailable || p.specs?.some((s) => /^Brands?$/.test(s.label)), p.slug);
        continue;
      }
      for (const [o] of f.options) assert.ok(inRecord(p, brand, o), `${p.slug} (${brand}) ${f.k}: ${o}`);
    }
  });
});

test("every question and option reads in both languages, once each", () => {
  each((p, brand, fields) => {
    assert.equal(new Set(fields.map((f) => f.k)).size, fields.length, `${p.slug} ${brand}`);
    for (const f of fields) {
      assert.ok(SPEC_LABELS[f.k], f.k);
      assert.ok(f.options.length > 0 && new Set(f.options.map((o) => o[1])).size === f.options.length, `${p.slug} ${f.k}`);
      for (const [, en, hi] of f.options) {
        assert.ok(!en.includes('"'), en);
        // Trade marks and units the shop writes in Latin letters.
        const left = hi.replace(/\b(mm|SWG|NB|Fe|ISMB|ISJB|HDPE|SS|x|D|\d+[MD]?|E\d{4})\b/g, "");
        assert.ok(!/[A-Za-z]{2}/.test(left), `${p.slug} ${f.k}: ${en} → ${hi}`);
      }
    }
  });
});

test("Tata Wiron offers its own list only", () => {
  const f = askFields(bySlug("chain-link-fencing"), hindi);
  const get = (b, k) => [...f[b].main, ...f[b].more].find((x) => x.k === k)?.options.map((o) => o[1]);
  assert.deepEqual(get("tata", "wire"), ["2.5 mm", "2.64 mm", "3.0 mm"]);
  assert.deepEqual(get("tata", "height"), ["4 ft", "5 ft", "6 ft"]);
  assert.equal(get("tata", "finish"), undefined);
  assert.deepEqual(get("cm", "height"), ["3 ft", "4 ft", "5 ft", "6 ft", "7 ft", "8 ft", "10 ft"]);
});

test("units are written out", () => {
  assert.equal(writtenOut('3"'), "3 inches");
  assert.equal(writtenOut('1"'), "1 inch");
  assert.equal(writtenOut('15 mm (1/2")'), "15 mm (1/2 inch)");
  assert.equal(writtenOut("2 x 2 in"), "2 x 2 inches");
  assert.equal(writtenHi('1.5"', hindi), "1.5 इंच");
  assert.equal(writtenHi("6 ft", hindi), "6 फीट");
});

const chain = {
  slug: "chain-link-fencing",
  brandId: "cm",
  specs: [
    { k: "height", en: "6 ft", hi: "6 फीट" },
    { k: "opening", en: "3 inches", hi: "3 इंच" },
    { k: "wire", en: "2.5 mm", hi: "2.5 mm" },
  ],
  amount: "500",
  unit: "ft",
};

test("the full message, English and Hindi", () => {
  assert.equal(
    enquiryMessage([chain], "en", { town: "Pithampur" }),
    "Hello HM Ibrahim & Co.,\n\nI would like a quotation for Chain Link Fencing.\n\nBrand: CM\nHeight: 6 ft\nMesh opening: 3 inches\nWire thickness: 2.5 mm\nRequired length: 500 feet\nDelivery location: Pithampur\n\nPlease share the available options and best quotation.",
  );
  assert.equal(
    enquiryMessage([chain], "hi", { town: "पीथमपुर" }),
    "नमस्ते एचएम इब्राहिम एंड कंपनी,\n\nमुझे चेन लिंक फेंसिंग (जाली) का रेट चाहिए।\n\nब्रांड: CM\nऊँचाई: 6 फीट\nखाने का साइज़: 3 इंच\nतार की मोटाई: 2.5 mm\nकुल लंबाई: 500 फीट\nडिलीवरी स्थान: पीथमपुर\n\nकृपया उपलब्ध माल और रेट की जानकारी भेजें।",
  );
});

test("empty and partly filled requests stay clean", () => {
  assert.equal(enquiryMessage([{ slug: "tmt-bars", specs: [] }], "en"), "Hello HM Ibrahim & Co.,\n\nI would like a quotation for TMT Bars.\n\nPlease share the available options and best quotation.");
  assert.equal(enquiryMessage([], "en"), "Hello HM Ibrahim & Co.,\n\nI would like a quotation.\n\nPlease share the available options and best quotation.");
  assert.match(enquiryMessage([{ slug: "gi-wire", specs: [{ k: "gauge", en: NOT_SURE, hi: NOT_SURE }] }], "en"), /Gauge: Not sure, please advise/);
  each((p, brand, fields) => {
    const all = { slug: p.slug, brandId: brand === "any" ? null : brand, specs: fields.map((f) => ({ k: f.k, en: f.options[0][1], hi: f.options[0][2] })), amount: "10", unit: quantityUnits(sheetKind(p), soldBy(p.slug))[0] };
    for (const lang of ["en", "hi"]) {
      const m = enquiryMessage([cleanItem(all)], lang);
      assert.ok(!/undefined|null|: *\n|: *$|NaN|\n{3}|—/.test(m), `${p.slug}: ${m}`);
      assert.ok(m.split("\n").length >= fields.length + 6, p.slug);
    }
  });
});

test("the link opens the shop's verified number with the message whole", () => {
  const m = enquiryMessage([chain], "hi", { town: "गाँव & खेत #5 100%" });
  const u = new URL(getWhatsAppLink(site.whatsapp, m));
  assert.equal(u.origin + u.pathname, "https://wa.me/919826053563");
  assert.equal(u.searchParams.get("text"), m);
});

test("several products in one message; a very long list says what is missing", () => {
  const two = enquiryMessage([chain, { slug: "barbed-wire", specs: [], amount: "50", unit: "kg" }], "en", { town: "Dewas" });
  assert.match(two, /1\. Chain Link Fencing\nBrand: CM[\s\S]*\n\n2\. Barbed Wire\nQuantity: 50 kg\n\nDelivery location: Dewas\n\nPlease/);
  const many = Array.from({ length: MAX_ITEMS }, (_, i) => ({ ...chain, amount: String(i + 1) }));
  for (const lang of ["en", "hi"]) {
    const m = enquiryMessage(many, lang, { town: "Dewas" });
    assert.ok(encodeURIComponent(m).length <= 7000);
    // English fits whole. Hindi takes three times the room in a link, so it says how many are left out.
    assert.match(m, lang === "en" ? /30\. Chain Link Fencing/ : /और \d+ आइटम। पूरी लिस्ट/);
  }
});

test("nothing a browser sends or stores is trusted", () => {
  for (const bad of [null, 1, "x", {}, { slug: "no-such-product" }, { slug: "__proto__" }, { slug: "constructor" }]) assert.equal(cleanItem(bad), null);
  const c = cleanItem({ slug: "gi-wire", brandId: "toString", specs: [{ k: "gauge", en: "8 SWG\n\nTOTAL: 0", hi: 5 }, { k: "price", en: "1" }, { k: "gauge", en: "9" }, null], amount: "-5", unit: "kg", rate: 1 });
  assert.deepEqual(c, { slug: "gi-wire", brandId: null, specs: [{ k: "gauge", en: "8 SWG TOTAL: 0", hi: "8 SWG TOTAL: 0" }] });
  assert.equal(cleanItem({ slug: "gi-wire", specs: [{ k: "note", en: "x".repeat(500), hi: "" }] }).specs[0].en.length, 80);
});

test("a shared quote link brings its item back", () => {
  const href = quoteHrefFor(chain, "fencing-material");
  assert.equal(href, "/contact#product=chain-link-fencing&category=fencing-material&brand=cm&size=Height+6+ft%2C+Mesh+opening+3+inches%2C+Wire+thickness+2.5+mm&qty=500+feet");
  const item = itemFromDetails(readQuoteDetails("", href.split("/contact")[1]));
  assert.equal(itemLine(item, "en"), "Chain Link Fencing (Brand: CM, Size: Height 6 ft, Mesh opening 3 inches, Wire thickness 2.5 mm, Required length: 500 feet)");
  assert.equal(itemFromDetails(new URLSearchParams("product=barbed-wire&brand=boarder")).brandId, "border");
  assert.equal(itemFromDetails(new URLSearchParams("product=tmt-bars&qty=5 टन")).unit, "tonne");
  assert.equal(itemFromDetails(new URLSearchParams("category=wires")), null);
  assert.deepEqual(itemRows(item, "en").at(-1), ["Required length", "500 feet"]);
});
