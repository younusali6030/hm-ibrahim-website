// The worked tables in the buying guides, checked against the weights and calculators the product pages use.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { ANGLE_KG, BARBED_G, BEAM_KG, CHANNEL_KG, PIPE_KG, flatKg, roundKg, squareBoundary } from "../lib/sizeTables.ts";
import { ROLL_METRES, SWG_MM, fence } from "../lib/calculators.ts";

const root = path.resolve(import.meta.dirname, "..");
const post = (slug, lang) => fs.readFileSync(path.join(root, `content/blog/${lang === "hi" ? "posts-hi" : "posts"}/${slug}.md`), "utf8");
/** Table rows of a guide as cells, links reduced to their words. */
const rows = (slug, lang) =>
  post(slug, lang)
    .split("\n")
    .filter((l) => l.startsWith("|") && !/^\|[\s|:-]+$/.test(l))
    .map((l) => l.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").split("|").slice(1, -1).map((c) => c.trim()));
const find = (all, first) => {
  const row = all.find((r) => r[0].replace(/\*/g, "") === first);
  assert.ok(row, `no row "${first}"`);
  return row;
};
const numbers = (text) => (text.replace(/(\d),(\d)/g, "$1$2").match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
const near = (said, real, slack, what) => assert.ok(Math.abs(said - real) <= slack, `${what}: the guide says ${said}, it is ${real.toFixed(3)}`);

for (const lang of ["en", "hi"]) {
  test(`${lang}: sariya weight per foot, bars in a quintal and the lightest bar`, () => {
    // IS 1786: a single bar may be 8 % light up to 10 mm, 6 % over 10 to 16 mm, 4 % above that.
    const all = rows("tmt-bar-weight-chart-size-guide-indore", lang).filter((r) => r.length === 4 && /^\d+ mm, \d+/.test(r[0]));
    assert.equal(all.length, 8);
    for (const [size, foot, quintal, lightest] of all) {
      const d = parseInt(size, 10);
      const bar = roundKg(d) * 12;
      near(Number(foot), roundKg(d) * 0.3048, 0.0006, `${d} mm per foot`);
      near(Number(quintal), 100 / bar, 0.06, `${d} mm bars per 100 kg`);
      near(Number(lightest), bar * (1 - (d <= 10 ? 0.08 : d <= 16 ? 0.06 : 0.04)), 0.06, `${d} mm lightest`);
    }
  });

  test(`${lang}: wire weight and metres in a kilo by gauge`, () => {
    const all = rows("wire-gauge-chart-swg-bwg-mm-guide", lang).filter((r) => r.length === 4 && /^\d+$/.test(r[0]) && Number(r[3]) > 5);
    assert.ok(all.length >= 8);
    for (const [swg, mm, grams, run] of all) {
      if (SWG_MM[swg]) assert.equal(Number(mm), SWG_MM[swg], `${swg} SWG`);
      const g = roundKg(Number(mm)) * 1000;
      near(Number(grams), g, g > 10 ? 0.6 : 0.06, `${swg} SWG grams`);
      near(Number(run), 1000 / g, 1000 / g > 100 ? 0.6 : 0.06, `${swg} SWG metres`);
    }
  });

  test(`${lang}: metres in a 25 kg coil of barbed wire`, () => {
    const all = rows("barbed-wire-price-per-kg-what-decides-the-rate", lang).filter((r) => /^2\.\d+ \/ 2\.\d+$/.test(r[0]));
    assert.equal(all.length, 6);
    for (const [wire, every, grams, coil] of all) {
      const [low, high] = numbers(grams);
      const [short, long] = numbers(coil);
      near(short, 25000 / high, 5, `${wire}, ${every}`);
      near(long, 25000 / low, 5, `${wire}, ${every}`);
      const known = BARBED_G.find(([line, barb, gap]) => wire === `${line} / ${barb.toFixed(1)}` && every.startsWith(String(gap)));
      if (known) assert.deepEqual([low, high], known.slice(3), `${wire}, ${every}`);
    }
    assert.ok(BARBED_G.length >= 3);
  });

  test(`${lang}: posts, rolls and coils for common plots`, () => {
    const all = rows("how-to-estimate-material-quantity-fencing", lang).filter((r) => r.length === 5 && /^\d/.test(r[0]) && /^\d+$/.test(r[1]));
    assert.equal(all.length, 5);
    const metres = [4 * 100 * 0.3048, squareBoundary(1), squareBoundary(2), 400, squareBoundary(5)];
    for (const [i, [plot, boundary, posts, rolls, coils]] of all.entries()) {
      const m = Math.ceil(metres[i] - 0.01);
      assert.equal(Number(boundary), m, plot);
      const f = fence({ perimeter: m, gates: 0, spacing: 2.5, lines: 4, mesh: true });
      assert.equal(Number(posts), f.posts, `${plot}: posts`);
      assert.equal(Number(rolls), f.rolls, `${plot}: ${ROLL_METRES} m rolls`);
      const [few, many = few] = numbers(coils);
      assert.equal(few, Math.ceil(f.barbed / 230), `${plot}: coils at 230 m`);
      assert.equal(many, Math.ceil(f.barbed / 200), `${plot}: coils at 200 m`);
    }
  });

  test(`${lang}: pieces in a tonne`, () => {
    const all = rows("how-bulk-buyers-save-cost-loha-mandi-indore", lang).filter((r) => r.length === 3 && /^\d/.test(r[1]));
    const angle = ANGLE_KG.find(([s]) => s === "50 x 50")[1][3];
    const channel = CHANNEL_KG.find(([d]) => d === 100)[2];
    const beam = BEAM_KG.find(([d]) => d === 200)[2];
    const pipe = PIPE_KG.find(([nb]) => nb === 50);
    const kg = [roundKg(8) * 12, roundKg(12) * 12, angle * 6, flatKg(50, 6) * 6, channel * 6, beam * 6, pipe[3] * 6];
    assert.equal(all.length, kg.length);
    for (const [i, [item, one, pieces]] of all.entries()) {
      near(Number(one), kg[i], 0.5, item);
      near(Number(pieces), 1000 / kg[i], 0.6, `${item}: pieces`);
    }
  });

  test(`${lang}: how much steel a thinner section loses`, () => {
    const all = rows("common-mistakes-buying-steel-sections", lang).filter((r) => r.length === 4 && /%$/.test(r[3]));
    const angle = (size, column) => ANGLE_KG.find(([s]) => s === size)[1][column] * 6;
    // Columns of ANGLE_KG: 3, 4, 5, 6, 8 and 10 mm.
    const pairs = [[angle("50 x 50", 3), angle("50 x 50", 2)], [angle("40 x 40", 2), angle("40 x 40", 1)], [angle("25 x 25", 2), angle("25 x 25", 0)], [flatKg(50, 6) * 6, flatKg(50, 5) * 6]];
    assert.equal(all.length, pairs.length);
    for (const [i, [asked, , kg, less]] of all.entries()) {
      const [full, thin] = numbers(kg);
      near(full, pairs[i][0], 0.06, asked);
      near(thin, pairs[i][1], 0.06, asked);
      near(parseInt(less, 10), (1 - pairs[i][1] / pairs[i][0]) * 100, 1, `${asked}: per cent`);
    }
  });

  test(`${lang}: strips and packs of pigeon spikes`, () => {
    const all = rows("pigeon-spikes-netting-installation-guide", lang).filter((r) => r.length === 3 && /^\d+/.test(r[0]) && /^\d+$/.test(r[1]));
    assert.equal(all.length, 5);
    for (const [ledge, strips, packs] of all) {
      assert.equal(Number(strips), Math.ceil(parseInt(ledge, 10) / 0.3), ledge);
      assert.equal(Number(packs), Math.ceil(Number(strips) / 10), ledge);
    }
  });
}

test("the names guide uses the counter names the site already confirms", async () => {
  const { localNames } = await import("../content/localNames.ts");
  const hi = post("hardware-tool-names-hindi-english", "hi");
  const en = post("hardware-tool-names-hindi-english", "en");
  const linked = [...en.matchAll(/^\| \[[^\]]+\]\(\/products\/([a-z0-9-]+)\) \| ([^|]+) \|/gm)].map((m) => [m[1], m[2].trim()]);
  assert.ok(linked.length >= 25, `${linked.length} names`);
  // Two names the shop also uses beside the one in localNames.
  const also = { "plastic-hexagonal-poultry-mesh": "प्लास्टिक जाली", "shovel-d-handle": "बेलचा" };
  for (const [slug, name] of linked) {
    assert.ok(hi.includes(`[${name}](/products/${slug})`), `${slug}: the Hindi guide does not call it ${name}`);
    if (localNames[slug]) assert.equal(name, also[slug] ?? localNames[slug].hi, slug);
  }
});
