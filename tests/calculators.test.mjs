import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { SWG_MM, ROLL_METRES, coverBlocks, fence, net, readNumber, toMetres, wireKgPerMetre } from "../lib/calculators.ts";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("the fence calculator gives the guide's worked example", () => {
  const r = fence({ perimeter: 400, gates: 0, spacing: 2.5, lines: 2, mesh: true });
  assert.deepEqual(r, { run: 400, rolls: 420 / 15, barbed: 800, posts: 164 });
  const md = read("content/blog/posts/how-to-estimate-material-quantity-fencing.md");
  assert.match(md, /= 420 m length/);
  assert.match(md, /= 164 posts/);
  assert.match(md, /= 800 m length/);
});

test("fence: gate, no mesh, no wire, and a gate wider than the fence", () => {
  const r = fence({ perimeter: 100, gates: 4, spacing: 3, lines: 0, mesh: false });
  assert.deepEqual(r, { run: 96, rolls: 0, barbed: 0, posts: 36 });
  assert.equal(fence({ perimeter: 3, gates: 4, spacing: 3, lines: 1, mesh: true }), null);
  assert.equal(fence({ perimeter: 14, gates: 0, spacing: 3, lines: 0, mesh: true }).rolls, 1);
  assert.equal(toMetres(100, "ft"), 30.48);
});

test("the roll length is the one the product list states", () => {
  assert.ok(read("content/products.ts").includes(`{ label: "Roll length", value: "${ROLL_METRES} m, CM and Border" }`));
});

test("cover blocks: 1,000 sq ft is several hundred at 0.5 m", () => {
  assert.equal(coverBlocks(92.903, 0.5), 410);
  assert.equal(coverBlocks(92.903, 1), 110);
  assert.equal(coverBlocks(100, 1), 110);
});

test("pigeon net: 6 inches on every side; wider than 20 ft both ways must be joined", () => {
  assert.deepEqual(net(10, 5, 2), { w: 11, h: 6, area: 132, joined: false });
  assert.equal(net(30, 8, 1).joined, false);
  assert.equal(net(25, 22, 1).joined, true);
  assert.equal(net(10, 0, 1), null);
});

for (const dir of ["posts", "posts-hi"])
  test(`wire sizes and weights match the gauge guide in ${dir}`, () => {
    const md = read(`content/blog/${dir}/wire-gauge-chart-swg-bwg-mm-guide.md`);
    for (const [swg, mm] of Object.entries(SWG_MM)) assert.match(md, new RegExp(`^\\| ${swg} \\| ${mm.toFixed(2)} \\|`, "m"));
    assert.equal(wireKgPerMetre(12).toFixed(3), "0.043");
    assert.equal(Math.round(25 / wireKgPerMetre(12) / 10) * 10, 580);
    assert.match(md, /580/);
  });

test("English and Hindi guides carry the same calculators, each ending its section", () => {
  for (const f of readdirSync(new URL("../content/blog/posts", import.meta.url)).filter((f) => /^[a-z].*\.md$/.test(f) && !/ \d\.md$/.test(f))) {
    const marks = ["posts", "posts-hi"].map((d) => [...read(`content/blog/${d}/${f}`).matchAll(/<!-- [a-z-]+-calculator -->/g)].map((m) => m[0]));
    assert.deepEqual(marks[0], marks[1], f);
    for (const m of marks[0]) assert.match(read(`content/blog/posts/${f}`), new RegExp(`${m}\\n\\n## `), f);
  }
});

test("typed numbers: Hindi digits, commas, decimals, units", () => {
  assert.equal(readNumber("१२.५"), 12.5);
  assert.equal(readNumber("1,200 ft"), 1200);
  assert.equal(readNumber(".5"), 0.5);
  assert.equal(readNumber("abc"), 0);
  assert.equal(readNumber("99999999"), 0);
});
