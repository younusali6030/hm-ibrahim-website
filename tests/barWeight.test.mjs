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
      assert.equal(barsWeight(Number(size), "m12", 1), Number(m12), `${size} mm, 12 m`);
      assert.equal(barsWeight(Number(size), "ft40", 1), Number(ft40), `${size} mm, 40 ft`);
      assert.equal(Math.round(1000 / (((size * size) / 162) * 12)), Number(perTonne));
    }
    assert.equal(md.split("<!-- bar-calculator -->").length, 2);
  });

test("the total is the sum of the lines shown", () => {
  assert.equal(orderWeight({}, "m12"), 0);
  assert.equal(barsWeight(8, "m12", 100), 474.1);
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
