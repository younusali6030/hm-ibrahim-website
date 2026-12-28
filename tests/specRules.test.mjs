// Run: npm test. Which choices go together, on all products and all the way to the server (TASK-048).
import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";
import { allProducts } from "../content/products.ts";
import { marketSizes } from "../content/marketSizes.ts";
import { OWN_WORDS, SPEC_RULES } from "../content/specRules.ts";
import { askFields } from "../lib/enquiryFields.ts";
import { cleanItem, enquiryMessage, itemFromDetails, itemLine, NOT_SURE, quoteHrefFor } from "../lib/enquiry.ts";
import { limits, settle } from "../lib/specRules.ts";
import { addItem, clearItems, editOnPage, getList, parseList, readChoices, updateItem } from "../lib/quoteList.ts";
import { readSubmission } from "../lib/quoteLead.ts";

const memory = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, String(v)), removeItem: (k) => void m.delete(k) };
};
beforeEach(() => {
  globalThis.localStorage = memory();
  globalThis.sessionStorage = memory();
  globalThis.window = { location: { hostname: "x", pathname: "/", href: "https://x/" }, dispatchEvent: () => true, addEventListener() {}, removeEventListener() {} };
  clearItems();
});

const fieldsOf = (slug) => askFields(allProducts.find((p) => p.slug === slug), (s) => s);
const flat = (f) => [...f.main, ...f.more];
const spec = (k, en, more) => ({ k, en, hi: en, ...more });
const item = (slug, brandId, picks) => ({ slug, brandId, specs: Object.entries(picks).map(([k, en]) => spec(k, en)) });
const left = (slug, brandId, picks) => Object.fromEntries(cleanItem(item(slug, brandId, picks)).specs.map((s) => [s.k, s.en]));
/** What the card offers for a question, after the brand and the answers given. Null: not asked. */
const offered = (slug, brand, picks, k) => {
  const f = flat(fieldsOf(slug)[brand ?? "any"]).find((x) => x.k === k);
  const { hidden, only } = limits(slug, brand, picks);
  if (!f || hidden.has(k)) return null;
  const o = f.options.map((x) => x[1]).filter((x) => !only[k] || only[k].includes(x));
  return o.length || f.own ? o : null;
};
const form = (list) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries({ name: "Test", phone: "9826053563", list: JSON.stringify(list), language: "en" })) fd.set(k, v);
  return readSubmission(fd).submission.items;
};

/* The three reported faults --------------------------------------------------------------------------- */

test("Tata Wiron chain link: 2.64 mm is not made in 4 x 4 inch", () => {
  assert.deepEqual(offered("chain-link-fencing", "tata", { opening: "4 x 4 inches" }, "wire"), ["2.5 mm", "3.0 mm"]);
  for (const o of ["2 x 2 inches", "3 x 3 inches"]) assert.deepEqual(offered("chain-link-fencing", "tata", { opening: o }, "wire"), ["2.5 mm", "2.64 mm", "3.0 mm"]);
  assert.deepEqual(left("chain-link-fencing", "tata", { opening: "4 x 4 inches", wire: "2.64 mm" }), { opening: "4 x 4 inches" });
  assert.equal(left("chain-link-fencing", "tata", { opening: "3 x 3 inches", wire: "2.64 mm" }).wire, "2.64 mm");
});

test("RBT wire: a straight roll has no coil diameter, a coil has no roll length", () => {
  assert.equal(offered("rbt-wire", null, { form: "Straight roll" }, "coilDiameter"), null);
  assert.equal(offered("rbt-wire", null, { form: "Coil" }, "bundle"), null);
  assert.deepEqual(left("rbt-wire", null, { form: "Straight roll", coilDiameter: "450 mm", bundle: "100 m" }), { form: "Straight roll", bundle: "100 m" });
  assert.deepEqual(left("rbt-wire", null, { form: "Coil", coilDiameter: "600 mm", bundle: "100 m" }), { form: "Coil", coilDiameter: "600 mm" });
  assert.deepEqual(left("rbt-wire", null, { coilDiameter: "600 mm", bundle: "100 m" }), { coilDiameter: "600 mm" }, "no form chosen");
});

test("hammers: 5M, 10M and 15M are SR's marks, the kilos are Tata's list", () => {
  assert.equal(offered("sr-sledge-hammer", null, { make: "Tata" }, "size"), null);
  assert.equal(offered("sr-sledge-hammer", null, { make: "SR" }, "weight"), null);
  assert.deepEqual(offered("sr-sledge-hammer", null, { make: "SR" }, "size"), ["5M", "10M", "15M"]);
  assert.deepEqual(left("sr-sledge-hammer", null, { make: "Tata", size: "5M", weight: "4.54 kg" }), { make: "Tata", weight: "4.54 kg" });
  assert.deepEqual(left("sr-sledge-hammer", null, { make: "SR", size: "5M", weight: "4.54 kg" }), { make: "SR", size: "5M" });
  assert.deepEqual(offered("sr-sledge-hammer", null, { make: "Tata", weight: "1.81 kg" }, "type"), ["Double face"]);
});

/* The rules themselves ------------------------------------------------------------------------------- */

test("every rule names real products, questions and options, in question order", () => {
  for (const [slug, rules] of Object.entries(SPEC_RULES)) {
    const byBrand = fieldsOf(slug);
    const all = Object.values(byBrand).flatMap(flat);
    const options = (k) => new Set(all.filter((f) => f.k === k).flatMap((f) => f.options.map((o) => o[1])));
    const order = Object.values(byBrand).map((f) => flat(f).map((x) => x.k));
    const seen = new Set();
    for (const r of rules) {
      for (const [k, v] of Object.entries({ ...r.when, ...r.only })) for (const o of v) assert.ok(options(k).has(o), `${slug} ${k}: "${o}" is not an option`);
      const targets = [...Object.keys(r.only ?? {}), ...(r.hide ?? [])];
      for (const t of targets) {
        assert.ok(options(t).size > 0, `${slug}: ${t} is never asked`);
        assert.ok(!seen.has(t), `${slug}: ${t} is limited after a rule already used it`);
        for (const from of Object.keys(r.when ?? {})) for (const o of order) if (o.includes(from) && o.includes(t)) assert.ok(o.indexOf(from) < o.indexOf(t), `${slug}: ${from} is asked after ${t}`);
      }
      for (const k of Object.keys(r.when ?? {})) seen.add(k);
    }
  }
  for (const [slug, ks] of Object.entries(OWN_WORDS)) for (const k of ks) assert.ok(Object.values(fieldsOf(slug)).some((f) => f.main.find((x) => x.own)?.k === k), `${slug} ${k}`);
});

test("all 58 products, every brand and every pair: what the card offers is what the list and the server keep", () => {
  assert.equal(allProducts.length, 58);
  let pairs = 0;
  let refused = 0;
  for (const p of allProducts) {
    const byBrand = fieldsOf(p.slug);
    for (const [b, fields] of Object.entries(byBrand)) {
      const brand = b === "any" ? null : b;
      const fs = flat(fields);
      for (const f of fs) {
        const shown = offered(p.slug, brand, {}, f.k);
        assert.ok(shown, `${p.slug} ${b} ${f.k} can never be asked`);
        assert.equal(shown.length, f.options.length, `${p.slug} ${b} ${f.k}: an option is refused before anything is chosen`);
      }
      for (let i = 0; i < fs.length; i++) for (let j = i + 1; j < fs.length; j++) for (const [, x] of fs[i].options) {
        const open = offered(p.slug, brand, { [fs[i].k]: x }, fs[j].k) ?? [];
        for (const [, y] of fs[j].options) {
          pairs++;
          const kept = left(p.slug, brand, { [fs[i].k]: x, [fs[j].k]: y });
          assert.equal(kept[fs[i].k], x, `${p.slug} ${b}: the earlier answer ${x} was lost`);
          assert.equal(kept[fs[j].k] === y, open.includes(y), `${p.slug} ${b}: ${x} + ${y}`);
          if (!open.includes(y)) refused++;
        }
      }
    }
  }
  assert.ok(pairs > 3000 && refused > 200, `${pairs} ${refused}`);
});

test("another brand: only what that brand comes in is kept, whatever was chosen before", () => {
  for (const p of allProducts) {
    const byBrand = fieldsOf(p.slug);
    for (const [a, from] of Object.entries(byBrand)) for (const [b, to] of Object.entries(byBrand)) {
      if (a === b) continue;
      for (const f of flat(from)) for (const [, v] of f.options) {
        const kept = settle(p.slug, b === "any" ? null : b, { [f.k]: v })[f.k];
        const exists = flat(to).find((x) => x.k === f.k)?.options.some((o) => o[1] === v) ?? false;
        assert.equal(kept === v, exists, `${p.slug} ${a} → ${b}: ${f.k} ${v}`);
      }
    }
  }
});

test("settling twice changes nothing, and the order the answers arrive in does not matter", () => {
  for (const slug of Object.keys(SPEC_RULES)) for (const [b, fields] of Object.entries(fieldsOf(slug))) {
    const brand = b === "any" ? null : b;
    const fs = flat(fields);
    for (let n = 0; n < 12; n++) {
      const picks = Object.fromEntries(fs.map((f, i) => [f.k, f.options[(n * (i + 1) + i) % f.options.length][1]]));
      const once = settle(slug, brand, picks);
      assert.deepEqual(settle(slug, brand, once), once);
      assert.deepEqual(settle(slug, brand, Object.fromEntries(Object.entries(picks).reverse())), once);
    }
  }
});

test("the rules say what the tables on the page say", () => {
  const rows = (slug, caption) => marketSizes[slug].tables.find((t) => t.caption.en.startsWith(caption)).rows.map((r) => r.map((c) => (typeof c === "string" ? c : c.en)));
  const inches = (v) => v.replace(/(\S+)"/, (_, n) => `${n} ${Number(n) > 1 ? "inches" : "inch"}`);
  for (const [opening, , wires] of rows("chain-link-fencing", "Openings")) {
    const o = offered("chain-link-fencing", "cm", { opening: inches(opening) }, "wire").filter((w) => w !== "3.5 mm");
    assert.deepEqual(o, wires.split(", ").map((w) => `${w} mm`), opening);
  }
  for (const slug of ["gi-weldmesh", "ms-weldmesh"]) for (const [opening, , wires] of rows(slug, "Weldmesh by job")) {
    const made = wires.split(", ").flatMap((w) => { const [lo, hi = lo] = w.split("–").map(Number); return [2, 2.5, 3, 4, 5, 6].filter((x) => x >= lo && x <= hi); });
    const all = flat(fieldsOf(slug).any).find((f) => f.k === "wire").options.map((x) => x[1]);
    assert.deepEqual(offered(slug, null, { opening }, "wire"), made.map((w) => `${w} mm`).filter((w) => all.includes(w)), `${slug} ${opening}`);
  }
  for (const [opening, heights] of rows("pvc-coated-weldmesh", "Openings")) assert.deepEqual(offered("pvc-coated-weldmesh", null, { opening }, "height"), heights.split(", "));
  for (const [make, , grades] of rows("tmt-bars", "TMT brands")) for (const g of ["Fe 500", "Fe 550", "Fe 500D", "Fe 550D"]) {
    const says = make === "SAIL" || grades.split(/, | \(/).includes(g);
    assert.equal(offered("tmt-bars", null, { grade: g }, "make").includes(make), says, `${make} ${g}`);
  }
  for (const [head, ends] of rows("sr-pickaxe-geti", "Tata Agrico")) assert.equal(offered("sr-pickaxe-geti", null, { make: "Tata", weight: head }, "type").length, ends.includes(" or ") ? 2 : 1, head);
});

/* What a customer writes ------------------------------------------------------------------------------ */

test("Not sure and the customer's own words are kept", () => {
  assert.deepEqual(left("chain-link-fencing", "tata", { opening: "4 x 4 inches", wire: NOT_SURE }), { opening: "4 x 4 inches", wire: NOT_SURE });
  assert.equal(offered("rbt-wire", null, { form: NOT_SURE }, "coilDiameter").length, 2);
  // Written by hand, "3 ft" is a request to Tata; picked, it is left over from another brand.
  const own = cleanItem({ slug: "chain-link-fencing", brandId: "tata", specs: [spec("height", "3 ft", { own: true }), spec("note", "2.64 mm if you can get it")] });
  assert.deepEqual(own.specs.map((s) => s.en), ["3 ft", "2.64 mm if you can get it"]);
  assert.deepEqual(left("chain-link-fencing", "tata", { height: "3 ft" }), {});
  assert.equal(left("chain-link-fencing", "tata", { height: "4.5 ft" }).height, "4.5 ft");
  assert.deepEqual(left("ms-pipes", null, { shape: "Square tube", size: "25 mm" }), { shape: "Square tube" });
  assert.equal(left("ms-pipes", null, { shape: "Square tube", size: "40 x 40 mm, 2 mm wall" }).size, "40 x 40 mm, 2 mm wall");
  assert.deepEqual(offered("ms-pipes", null, { shape: "Square tube" }, "size"), [], "asked, in the customer's words");
  // The wire calculator writes the gauge out in full.
  assert.equal(left("binding-wire", null, { gauge: "18 SWG (1.22 mm)" }).gauge, "18 SWG (1.22 mm)");
  // "own" is no way round the rules for a question that is only picked.
  assert.deepEqual(cleanItem({ slug: "rbt-wire", specs: [spec("form", "Straight roll"), spec("coilDiameter", "450 mm", { own: true })] }).specs.map((s) => s.k), ["form"]);
});

/* The same answer everywhere --------------------------------------------------------------------------- */

const wrong = [
  item("chain-link-fencing", "tata", { height: "5 ft", opening: "4 x 4 inches", wire: "2.64 mm" }),
  item("rbt-wire", null, { form: "Straight roll", type: "Short blade", coilDiameter: "450 mm" }),
  item("sr-sledge-hammer", null, { make: "Tata", size: "5M" }),
];
const bad = /2\.64 mm|450 mm|5M/;

test("page, saved list, WhatsApp, link, form and server give one answer", () => {
  const stored = parseList(JSON.stringify({ v: 1, ts: Date.now(), town: "", items: wrong })).items;
  assert.equal(stored.length, 3);
  for (const it of wrong) addItem(it, "t");
  assert.deepEqual(getList().items.map((i) => i.specs), stored.map((i) => i.specs), "added now or saved last week");
  const server = form(wrong);
  assert.doesNotMatch(server, bad, "a tampered or old page");
  assert.equal(server, form(getList().items));
  assert.equal(server, stored.map((i, n) => `${n + 1}. ${itemLine(i, "en")}`).join("\n"));
  for (const lang of ["en", "hi"]) assert.doesNotMatch(enquiryMessage(stored, lang), bad);
  for (const i of stored) assert.doesNotMatch(itemLine(itemFromDetails(new URLSearchParams(quoteHrefFor(i).split("#")[1])), "en"), bad);
});

test("editing a saved line: the change is settled, and hand-written words come back as such", () => {
  addItem(item("chain-link-fencing", "tata", { opening: "3 x 3 inches", wire: "2.64 mm" }), "t");
  updateItem(getList().items[0].id, item("chain-link-fencing", "tata", { opening: "4 x 4 inches", wire: "2.64 mm" }), "t");
  assert.deepEqual(getList().items[0].specs.map((s) => s.en), ["4 x 4 inches"]);
  updateItem(getList().items[0].id, item("chain-link-fencing", "cm", { height: "8 ft", opening: "4 x 4 inches" }), "t");
  assert.deepEqual(getList().items[0].specs.map((s) => s.en), ["8 ft"]);
  clearItems();
  addItem({ slug: "chain-link-fencing", brandId: "tata", specs: [spec("height", "3 ft", { own: true })] }, "t");
  editOnPage(getList().items[0]);
  const c = readChoices("chain-link-fencing");
  assert.deepEqual([c.own, c.picks.height], ["height", "3 ft"]);
  sessionStorage.setItem("hmPicks:rbt-wire", JSON.stringify({ picks: { form: "Straight roll", coilDiameter: "450 mm" }, note: "", amount: "" }));
  assert.deepEqual(readChoices("rbt-wire").picks, { form: "Straight roll" });
});

test("both languages carry the same choices", () => {
  const it = cleanItem({ slug: "sr-sledge-hammer", specs: [spec("make", "Tata"), spec("weight", "4.54 kg"), spec("size", "10M")] });
  assert.equal(enquiryMessage([it], "en").split("\n").length, enquiryMessage([it], "hi").split("\n").length);
  assert.match(enquiryMessage([it], "hi"), /वज़न: 4\.54 kg/);
});
