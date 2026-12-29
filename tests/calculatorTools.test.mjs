// Run: npm test. The rules added to the calculators in TASK-051: gauges, wire already bought, own rates, expanded metal, odd inputs.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { GAUGE_MM, SWG_MM, barbedNeed, barbedReach, nearestGauge, ownCost, readNumber, rupees } from "../lib/calculators.ts";
import { expandedKg } from "../lib/weights.ts";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const near = (a, b, slack, what) => assert.ok(Math.abs(a - b) <= slack, `${what ?? ""} ${a} is not ${b}`);

test("the gauge table is complete, falls with the number, and is the one in the guide", () => {
  assert.deepEqual(GAUGE_MM.map((g) => g[0]), Array.from({ length: 24 }, (_, i) => i + 1));
  for (let i = 1; i < 24; i++) for (const c of [1, 2]) assert.ok(GAUGE_MM[i][c] < GAUGE_MM[i - 1][c], `gauge ${i + 1}`);
  for (const [g, mm] of Object.entries(SWG_MM)) assert.equal(GAUGE_MM[g - 1][1], mm);
  for (const dir of ["posts", "posts-hi"]) {
    const md = read(`content/blog/${dir}/wire-gauge-chart-swg-bwg-mm-guide.md`);
    for (const [g, s, b] of GAUGE_MM) assert.ok(md.includes(`| ${g} | ${s.toFixed(2)} | ${b.toFixed(2)} |`), `${dir}: gauge ${g}`);
  }
});

test("nearest gauge for a measured wire", () => {
  assert.deepEqual(nearestGauge(2.5), { swg: 12, swgMm: 2.64, bwg: 13, bwgMm: 2.41 });
  for (const [g, s, b] of GAUGE_MM) {
    assert.equal(nearestGauge(s).swgMm, s, `${g} SWG`);
    assert.equal(nearestGauge(b).bwgMm, b, `${g} BWG`);
  }
  for (const bad of [0, 0.4, 9, NaN, Infinity]) assert.equal(nearestGauge(bad), null);
});

test("fence from the wire already bought is the reverse of wire for a fence", () => {
  const grams = [108, 125];
  const { kg } = barbedNeed(400 * 4 * 1.05, grams, 25);
  near(barbedReach(kg[0], grams, 4, 0.05).fence[1], 400, 1e-6);
  near(barbedReach(kg[1], grams, 4, 0.05).fence[0], 400, 1e-6);
  const r = barbedReach(100, grams, 4, 0);
  assert.ok(r.wire[0] < r.wire[1]);
  near(r.wire[0], 800, 1e-9);
});

test("expanded metal agrees with a maker's published weights for raised carbon steel", () => {
  // AMICO, raised carbon steel: strand, thickness and SWD in inches, then lb per 100 sq ft.
  for (const [strand, thick, swd, lb] of [[0.096, 0.09, 0.5, 141], [0.087, 0.06, 0.5, 85], [0.072, 0.036, 0.25, 85]]) {
    near(expandedKg(strand * 25.4, thick * 25.4, swd * 25.4), lb * 0.0488243, lb * 0.0488243 * 0.01, `${lb} lb`);
  }
});

test("the expanded metal table in the guide is worked out right, and impossible meshes give nothing", () => {
  for (const dir of ["posts", "posts-hi"]) {
    const md = read(`content/blog/${dir}/expanded-metal-mesh-uses-types-indore.md`);
    const rows = [...md.matchAll(/^\| ([\d.]+) mm, (\d+) mm \| ([\d.]+) \| ([\d.]+) \| ([\d.]+) \|$/gm)];
    assert.equal(rows.length, 4, dir);
    for (const [, t, swd, ...said] of rows) [1.5, 2, 3].forEach((w, i) => near(Number(said[i]), expandedKg(w, Number(t), Number(swd)), 0.0051, `${t}/${swd}/${w}`));
  }
  assert.equal(expandedKg(5, 1, 10), null);
  assert.equal(expandedKg(0, 1, 10), null);
  assert.equal(expandedKg(2, 0, 10), null);
});

test("own rate: a range stays a range, nothing priced gives nothing", () => {
  assert.equal(ownCost([]), null);
  assert.deepEqual(ownCost([{ low: 100, high: 116, rate: 92 }]), [9200, 10672]);
  assert.deepEqual(ownCost([{ low: 10, high: 10, rate: 5 }, { low: 1, high: 2, rate: 100 }]), [150, 250]);
  assert.equal(rupees([9200, 9200]), "₹9,200");
  assert.equal(rupees([123456, 1234567]), "₹1,23,456–12,34,567");
});

test("a negative, empty or absurd number counts as nothing", () => {
  for (const t of ["-5", " -5", "−12", "", "abc", "1000000", "99999999999"]) assert.equal(readNumber(t), 0, t);
  assert.equal(readNumber("999999"), 999999);
  assert.equal(readNumber("१,२००"), 1200);
});

test("every calculator says what was worked out and how, and the typed rate goes nowhere", () => {
  for (const f of ["FencingCalculators", "SheetCalculators", "SteelCalculators", "Calculators"]) {
    const src = read(`components/calc/${f}.tsx`);
    const answers = src.match(/<Answer\b/g).length;
    assert.equal(src.match(/^\s+what=/gm).length, answers, `${f}: what`);
    assert.equal(src.match(/^\s+how=/gm).length, answers, `${f}: how`);
  }
  const tools = read("components/calc/ResultTools.tsx");
  const sent = [...tools.matchAll(/track(?:Event|Once)\([^;]*?(\{[^}]*\})\)/g)].map((m) => m[1]);
  assert.ok(sent.length >= 2);
  for (const s of sent) assert.match(s, /^\{ calculator_type: type(, method)? \}$/);
});
