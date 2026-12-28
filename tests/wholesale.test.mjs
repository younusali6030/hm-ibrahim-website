import assert from "node:assert/strict";
import test from "node:test";
import { allProducts } from "../content/products.ts";
import { wholesale as w } from "../content/wholesale.ts";

const texts = (v) => (typeof v === "string" ? [v] : Array.isArray(v) ? v.flatMap(texts) : Object.values(v).flatMap(texts));

test("wholesale tiles are real products", () => {
  for (const s of w.range) assert.ok(allProducts.some((p) => p.slug === s), s);
});

test("wholesale page promises no figure the owner has not confirmed", () => {
  for (const t of texts(w)) {
    assert.doesNotMatch(t, /₹|\d+\s?%|\bMOQ\b|credit|within \d+|free delivery|same[- ]day|उधार|मुफ़्त/i, t);
    assert.doesNotMatch(t, /manufactur\w* (of )?GI wire/i, t);
  }
});

test("wholesale titles fit a search result", () => {
  assert.ok(w.title.en.length <= 62 && w.title.hi.length <= 66, `${w.title.en.length} / ${w.title.hi.length}`);
  for (const d of Object.values(w.description)) assert.ok(d.length <= 170, `${d.length}`);
});
