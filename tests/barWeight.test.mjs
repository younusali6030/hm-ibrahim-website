import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BAR_SIZES, barsWeight, orderWeight, readCount } from "../lib/barWeight.ts";

for (const dir of ["posts", "posts-hi"])
  test(`the calculator gives the same weights as the chart in ${dir}`, () => {
    const md = readFileSync(new URL(`../content/blog/${dir}/tmt-bar-weight-chart-size-guide-indore.md`, import.meta.url), "utf8");
    const rows = [...md.matchAll(/^\| (\d+) mm \| ([\d.]+) \| ([\d.]+) \| ([\d.]+) \| (\d+) \| ([\d.]+) \|$/gm)];
    assert.deepEqual(rows.map((r) => Number(r[1])), [...BAR_SIZES]);
    for (const [, size, perMetre, m12, ft40, perTonne] of rows) {
      assert.equal(((size * size) / 162).toFixed(3), perMetre);
      // 12 m and 40 ft (12.192 m) are different lengths: two decimals, so that even 6 mm shows it.
      assert.equal(m12, (((size * size) / 162) * 12 + 1e-9).toFixed(2), `${size} mm, 12 m`);
      assert.equal(ft40, (((size * size) / 162) * 12.192 + 1e-9).toFixed(2), `${size} mm, 40 ft`);
      assert.ok(Number(ft40) > Number(m12), `${size} mm: 40 ft is the longer bar`);
      assert.ok(Math.abs(barsWeight(Number(size), "m12", 1) - m12) <= 0.051 && Math.abs(barsWeight(Number(size), "ft40", 1) - ft40) <= 0.051, `${size} mm: calculator and chart agree`);
      assert.equal(Math.round(1000 / (((size * size) / 162) * 12)), Number(perTonne));
    }
    assert.equal(md.split("<!-- bar-calculator -->").length, 2);
  });

test("the total is the sum of the lines shown", () => {
  assert.equal(orderWeight({}, "m12"), 0);
  assert.equal(barsWeight(8, "m12", 100), 474.1);
  assert.equal(barsWeight(6, "m12", 100), 266.7);
  assert.equal(barsWeight(12, "m12", 50), 533.3);
  assert.equal(orderWeight({ 8: 100, 12: 50 }, "m12"), 1007.4);
});

test("a count can be typed in Hindi digits; anything else is ignored", () => {
  assert.equal(readCount("५०"), 50);
  assert.equal(readCount("12 pcs"), 12);
  assert.equal(readCount("3.5"), 3);
  assert.equal(readCount("1,000"), 1000);
  assert.equal(readCount(""), 0);
  assert.equal(readCount("123456"), 1234);
});
