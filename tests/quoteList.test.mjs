// Run: npm test. The quotation list on the visitor's phone (lib/quoteList.ts, TASK-046).
import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";
import { addItem, clearItems, editOnPage, getList, itemId, parseList, readChoices, removeItem, setTown, updateItem } from "../lib/quoteList.ts";

const memory = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, String(v)), removeItem: (k) => void m.delete(k) };
};
let sent;
let clock = Date.now();
const realNow = Date.now;
beforeEach(() => {
  process.env.NEXT_PUBLIC_GA_ID = "G-TEST";
  sent = [];
  // Each step a second apart, as a person would tap.
  Date.now = () => (clock += 1000);
  globalThis.localStorage = memory();
  globalThis.sessionStorage = memory();
  globalThis.window = { location: { hostname: "www.hmibrahim.net", pathname: "/products/x", href: "https://www.hmibrahim.net/products/x" }, gtag: (...a) => a[0] === "event" && sent.push([a[1], a[2]]), dispatchEvent: () => true, addEventListener() {}, removeEventListener() {} };
  clearItems();
  setTown("");
  sent = [];
});
const names = () => sent.map((e) => e[0]);
const spec = (k, en) => ({ k, en, hi: en });
const bar = (size, amount) => ({ slug: "tmt-bars", specs: size ? [spec("diameter", size)] : [], ...(amount ? { amount, unit: "kg" } : {}) });

test("add, vary, repeat, change, remove", () => {
  assert.equal(addItem(bar("12 mm", "500"), "t"), "added");
  assert.equal(addItem(bar("16 mm"), "t"), "added", "another size is another line");
  assert.equal(addItem(bar("12 mm", "800"), "t"), "updated", "the same line takes the new quantity");
  assert.deepEqual(getList().items.map((i) => [i.specs[0].en, i.amount]), [["12 mm", "800"], ["16 mm", undefined]]);
  assert.equal(addItem(bar("12 mm"), "t"), "updated");
  assert.equal(getList().items[0].amount, "800", "asking again without a quantity keeps it");
  updateItem(getList().items[1].id, { amount: "50", unit: "piece" }, "t");
  assert.deepEqual([getList().items[1].amount, getList().items[1].unit], ["50", "piece"]);
  updateItem(getList().items[1].id, { amount: "" }, "t");
  assert.equal(getList().items[1].amount, undefined);
  updateItem(getList().items[1].id, bar("12 mm", "20"), "t");
  assert.equal(getList().items.length, 1, "two lines made equal become one");
  removeItem(getList().items[0].id, "t");
  assert.equal(getList().items.length, 0);
  assert.deepEqual([...new Set(names())], ["quote_start", "quote_add_item", "quote_update_item", "quote_remove_item"]);
  assert.equal(names().filter((n) => n === "quote_start").length, 1);
});

test("a fuller item takes the place of the bare name", () => {
  addItem(bar(), "t");
  addItem(bar("8 mm", "100"), "t");
  assert.equal(getList().items.length, 1);
  assert.equal(getList().items[0].specs[0].en, "8 mm");
});

test("the list survives a reload and holds nothing personal and no price", () => {
  addItem({ ...bar("12 mm", "5"), rate: "₹60", name: "Ramesh", phone: "9826053563" }, "t");
  setTown("Dewas");
  const raw = localStorage.getItem("hmQuoteList");
  assert.ok(!/Ramesh|98260|₹|rate/.test(raw));
  const again = parseList(raw);
  assert.equal(again.items.length, 1);
  assert.equal(again.town, "Dewas");
  assert.ok(!JSON.stringify(sent).includes("Dewas"), "the town is not reported");
  clearItems();
  assert.equal(getList().town, "Dewas");
});

test("damaged, old and unknown lists", () => {
  const now = realNow();
  const wrap = (items, more = {}) => JSON.stringify({ v: 1, ts: now, items, town: "", ...more });
  for (const bad of [null, "", "{", "[]", "5", wrap("x"), wrap([bar("8 mm")], { v: 0 }), wrap([bar("8 mm")], { ts: now - 31 * 86400000 })]) assert.deepEqual(parseList(bad, now).items, []);
  const kept = parseList(wrap([bar("8 mm"), { slug: "gone-product", specs: [] }, bar("8 mm"), null, { slug: "gi-wire", brandId: "old", specs: "x" }]), now).items;
  assert.deepEqual(kept.map((i) => [i.slug, i.brandId]), [["tmt-bars", null], ["gi-wire", null]]);
});

test("two tabs do not write over each other", () => {
  addItem(bar("8 mm"), "t");
  // The other tab adds its own line to the same storage.
  const d = JSON.parse(localStorage.getItem("hmQuoteList"));
  d.items.push({ slug: "gi-wire", brandId: null, specs: [] });
  localStorage.setItem("hmQuoteList", JSON.stringify(d));
  addItem(bar("10 mm"), "t");
  assert.deepEqual(getList().items.map((i) => i.slug), ["tmt-bars", "gi-wire", "tmt-bars"]);
});

test("blocked storage: the list still works on the page", () => {
  const no = () => {
    throw new Error("denied");
  };
  globalThis.localStorage = { getItem: no, setItem: no, removeItem: no };
  addItem(bar("8 mm"), "t");
  addItem(bar("10 mm"), "t");
  assert.equal(getList().items.length, 2);
  removeItem(itemId(bar("8 mm")), "t");
  assert.equal(getList().items.length, 1);
});

test("the list has an end", () => {
  for (let i = 0; i < 30; i++) assert.equal(addItem(bar(`${i + 1} mm`), "t"), "added");
  assert.equal(addItem(bar("99 mm"), "t"), "full");
  assert.equal(addItem(bar("5 mm", "10"), "t"), "updated");
  assert.equal(getList().items.length, 30);
});

test("change a line on its product page", () => {
  addItem({ slug: "chain-link-fencing", brandId: "cm", specs: [spec("height", "6 ft"), spec("note", "for a farm")], amount: "3", unit: "roll" }, "t");
  editOnPage(getList().items[0]);
  assert.deepEqual(readChoices("chain-link-fencing"), { brandId: "cm", picks: { height: "6 ft" }, note: "for a farm", amount: "3", unit: "roll", editing: getList().items[0].id });
  sessionStorage.setItem("hmPicks:gi-wire", "{bad");
  assert.equal(readChoices("gi-wire"), null);
});
