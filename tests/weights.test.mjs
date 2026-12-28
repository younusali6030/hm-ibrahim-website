// Known worked examples and edge cases for the formulas behind the calculators (TASK-050).
import test from "node:test";
import assert from "node:assert/strict";
import { ANGLE_KG, chainLinkKg, convert, flatKg, meshKg, meshOpening, openArea, openShare, roundKg, SHEET_DENSITY, squareBoundary, weldmeshKg, wovenOpenArea } from "../lib/weights.ts";
import { barbedNeed, chainLink, fence, squareSide } from "../lib/calculators.ts";

const near = (a, b, slack = 0.01) => assert.ok(Math.abs(a - b) <= slack, `${a} is not ${b}`);

test("round, flat and sheet weights match the usual tables", () => {
  near(roundKg(12), 0.889, 0.001);
  near(flatKg(50, 6), 2.355, 0.001);
  near(1.22 * 2.44 * 2 * SHEET_DENSITY.ms, 46.7, 0.1); // 4 x 8 ft, 2 mm
  // d² ÷ 162 is the full density formula to within 0.1%.
  near(roundKg(10), (Math.PI / 4) * 0.01 ** 2 * 7850, 0.001);
  assert.equal(ANGLE_KG.find(([s]) => s === "50 x 50")[1][3], 4.5);
});

test("weldmesh: equal openings give the table on the product page, 25 x 50 sits between", () => {
  near(weldmeshKg(50, 50, 3), meshKg(50, 3), 1e-9);
  near(weldmeshKg(50, 50, 3), 2.096, 0.001);
  assert.ok(weldmeshKg(25, 50, 2.5) < meshKg(25, 2.5) && weldmeshKg(25, 50, 2.5) > meshKg(50, 2.5));
  assert.equal(weldmeshKg(25, 50, 2), weldmeshKg(50, 25, 2));
});

test("open area: four layouts, and holes that do not fit are refused", () => {
  near(openShare("round60", 5, 8), 0.354, 0.001);
  near(openShare("round60", 3, 5), openArea(3, 5), 0.0001);
  near(openShare("round90", 10, 15), 0.349, 0.001);
  near(openShare("square", 10, 14), 0.51, 0.001);
  near(openShare("hex", 6, 8), 0.5625, 0.0001);
  for (const [h, p] of [[5, 5], [6, 5], [0, 5], [5, 0]]) assert.equal(openShare("round60", h, p), null);
  // Touching holes: the largest share each layout can reach.
  near(openShare("round60", 0.999999, 1), 0.9069, 0.0001);
  near(openShare("round90", 0.999999, 1), 0.7854, 0.0001);
});

test("mesh count: 16 mesh in 0.28 mm wire leaves about 1.31 mm; too thick a wire leaves nothing", () => {
  near(meshOpening(16, 0.28), 1.3075, 0.0001);
  near(wovenOpenArea(meshOpening(16, 0.28), 0.28), 0.678, 0.001);
  assert.equal(meshOpening(40, 0.7), null);
  assert.equal(meshOpening(0, 0.2), null);
});

test("chain link: 100 m of 5 ft, 2 inch, 3 mm is seven rolls and about 373 kg", () => {
  const r = chainLink({ run: 100, heightM: 1.524, kgPerSqM: chainLinkKg(50, 3), extra: 0.05, roll: 15 });
  assert.equal(r.rolls, 7);
  near(r.area, 160.02, 0.01);
  near(r.kg, 373.4, 0.5);
  assert.equal(chainLink({ run: 0, heightM: 1.5, kgPerSqM: 2, extra: 0, roll: 15 }), null);
  assert.equal(chainLink({ run: 15, heightM: 1.5, kgPerSqM: 2, extra: 0, roll: 15 }).rolls, 1);
});

test("barbed wire: four lines round a square acre, 12 x 14 gauge, is five or six 25 kg coils", () => {
  const m = squareBoundary(1) * 4;
  near(m, 1017.8, 0.2);
  assert.deepEqual(barbedNeed(m, [108, 125], 25).coils, [5, 6]);
  assert.deepEqual(barbedNeed(m * 1.05, [108, 125], 25).coils, [5, 6]);
});

test("area only: a square is the shortest boundary, a long plot of one acre needs far more", () => {
  near(squareSide(convert("area", 1, "acre", "sqm")), 254.5, 0.1);
  near(squareSide(10000), 400, 1e-9);
  const long = 2 * (202.34 + 20); // 20 m wide, one acre
  assert.ok(long / squareSide(4046.86) > 1.7);
});

test("fence: the allowance can be chosen, and the guide's own example is unchanged", () => {
  assert.equal(fence({ perimeter: 400, gates: 0, spacing: 2.5, lines: 2, mesh: true, extra: 0.1, wireExtra: 0.05 }).rolls, 30);
  assert.equal(fence({ perimeter: 400, gates: 0, spacing: 2.5, lines: 2, mesh: true, extra: 0.1, wireExtra: 0.05 }).barbed, 840);
  assert.equal(fence({ perimeter: 400, gates: 0, spacing: 2.5, lines: 2, mesh: true }).barbed, 800);
});

test("unit conversions both ways", () => {
  near(convert("area", 1, "acre", "sqft"), 43560, 0.01);
  near(convert("area", 1, "hectare", "acre"), 2.4711, 0.0001);
  near(convert("length", 1, "inch", "mm"), 25.4, 1e-9);
  near(convert("length", 40, "ft", "m"), 12.192, 1e-9);
  near(convert("weight", 1, "tonne", "quintal"), 10, 1e-9);
  near(convert("length", convert("length", 7.3, "ft", "mm"), "mm", "ft"), 7.3, 1e-9);
});
