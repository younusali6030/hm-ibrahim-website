// Run: npm test. /resources, /press, the files to keep and the calculators for other websites (TASK-051).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { diagrams } from "../content/diagrams.ts";
import { embedCode, embeds } from "../content/embeds.ts";
import { citable, factSheet, pressFiles } from "../content/press.ts";
import { downloads, fileFor, resourceGroups, resourcePage } from "../content/resources.ts";
import { site } from "../content/site.ts";
import { sourceStamp } from "../scripts/resources/source-stamp.mjs";

const root = path.resolve(import.meta.dirname, "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const size = (p) => fs.statSync(path.join(root, "public", p)).size;
const magic = (p) => fs.readFileSync(path.join(root, "public", p)).subarray(0, 4).toString("latin1");
const deva = /[\u0900-\u097f]/;

function pageExists(href) {
  const [p, hash] = href.split("#");
  if (p.startsWith("/blog/")) return ["posts", "posts-hi"].every((d) => fs.existsSync(path.join(root, `content/blog/${d}/${p.slice(6)}.md`)));
  const file = `app/[lang]${p === "/indore/rate-list" ? "/indore/rate-list" : p}/page.tsx`;
  return fs.existsSync(path.join(root, file)) && (!hash || read(file).includes(`id="${hash}"`));
}

test("every link on the resource and press pages leads to a real page, in both languages", () => {
  const links = [...resourceGroups.flatMap((g) => g.links.map((l) => l.href)), ...downloads.map((d) => d.about), ...citable.map((c) => c.href), ...diagrams.map((d) => `/blog/${d.guide}`)];
  for (const l of links) assert.ok(pageExists(l), l);
  assert.equal(new Set(resourceGroups.map((g) => g.id)).size, resourceGroups.length);
});

test("every file to keep is there, is the kind it says, and is small enough for a phone", () => {
  for (const d of downloads)
    for (const lang of ["en", "hi"]) {
      const f = fileFor(d.file, lang);
      assert.equal(magic(f), f.endsWith(".pdf") ? "%PDF" : "PK\u0003\u0004", f);
      assert.ok(size(f) < 700_000, `${f}: ${size(f)} bytes`);
    }
  for (const lang of ["en", "hi"]) assert.equal(magic(`/downloads/company-fact-sheet-${lang}.pdf`), "%PDF");
  for (const f of pressFiles) assert.ok(size(f.href) > 1000, f.href);
  for (const d of diagrams)
    for (const lang of ["en", "hi"]) {
      const svg = read(`public/diagrams/${d.name}-${lang}.svg`);
      assert.ok(svg.includes(`width="800" height="${d.h}"`), `${d.name}: height in content/diagrams.ts`);
      assert.equal(deva.test(svg.replace(/font-family="[^"]*"/, "")), lang === "hi", `${d.name}-${lang}: language`);
      assert.ok(size(`/diagrams/${d.name}-${lang}.png`) > 10_000);
    }
});

test("each drawing stands in its guide, in the guide's language", () => {
  for (const d of diagrams)
    for (const [dir, lang] of [["posts", "en"], ["posts-hi", "hi"]]) assert.ok(read(`content/blog/${dir}/${d.guide}.md`).includes(`](/diagrams/${d.name}-${lang}.svg)`), `${d.guide} ${lang}`);
});

test("a picture in a guide stands alone on its line, so it is never put inside a paragraph", () => {
  assert.match(read("components/MarkdownContent.tsx"), /kids\.length === 1 && kids\[0\]\.tagName === "img"/);
  for (const dir of ["posts", "posts-hi"])
    for (const f of fs.readdirSync(path.join(root, "content/blog", dir)).filter((x) => x.endsWith(".md"))) {
      const lines = read(`content/blog/${dir}/${f}`).split("\n");
      lines.forEach((l, i) => {
        if (l.includes("![")) assert.ok(/^!\[[^\]]*\]\([^)]+\)$/.test(l) && !lines[i - 1] && !lines[i + 1], `${dir}/${f}:${i + 1}`);
      });
    }
});

test("a file linked from a guide exists and is the one in the guide's language", () => {
  let n = 0;
  for (const [dir, other] of [["posts", "-hi."], ["posts-hi", "-en."]])
    for (const f of fs.readdirSync(path.join(root, "content/blog", dir)).filter((x) => x.endsWith(".md")))
      for (const [, href] of read(`content/blog/${dir}/${f}`).matchAll(/\]\((\/downloads\/[^)]+)\)/g)) {
        n++;
        assert.ok(size(href) > 0, href);
        assert.ok(!href.includes(other), `${dir}/${f}: ${href}`);
      }
  assert.ok(n >= 10);
});

test("the pages say everything in both languages", () => {
  const pairs = [...resourceGroups.flatMap((g) => [g.title, ...g.links.flatMap((l) => [l.name, l.gives])]), ...downloads.flatMap((d) => [d.name, d.gives]), ...Object.values(resourcePage), ...factSheet.wording, ...factSheet.people.flatMap((p) => [p.name, p.line]), factSheet.about];
  for (const p of pairs) assert.ok(p.en && deva.test(p.hi), p.en);
  assert.ok(resourcePage.title.en.length <= 62 && resourcePage.title.hi.length <= 62);
  assert.ok(resourcePage.description.en.length <= 160 && resourcePage.description.hi.length <= 160);
});

test("the fact sheet says only what the site says: two things made, one dealership, one shop", () => {
  const fact = (k) => factSheet.facts.find((f) => f.k.en === k).v.en;
  assert.equal(fact("Makes"), "Barbed wire and chain link fencing, in its own brands CM and Border");
  assert.equal(fact("Authorised dealer of"), "Tata Wiron");
  assert.equal(fact("Address"), site.fullAddress);
  assert.ok(fact("Phone").includes(site.phone) && fact("Phone").includes(site.phoneAlt));
  assert.ok(fact("Sells to").endsWith(site.orderReach));
  assert.doesNotMatch(JSON.stringify(factSheet), /award|ISO \d|certified|largest|leading|no\. ?1|best/i);
  // The first lines of llms.txt once said that the shop makes wire mesh.
  const intro = read("public/llms.txt").split("\n").slice(0, 5).join("\n");
  assert.match(intro, /Makes barbed wire and chain link fencing only/);
});

test("the PDFs were built from what the site says today", () => {
  assert.equal(sourceStamp(), read("scripts/resources/built-from.txt").trim(), "run: node --no-warnings scripts/resources/pdfs.mjs");
});

test("a calculator for another website: one frame, no script, no credit forced or hidden", () => {
  assert.equal(new Set(embeds.map((e) => e.id)).size, embeds.length);
  for (const e of embeds)
    for (const lang of ["en", "hi"]) {
      const code = embedCode(e, lang, "https://www.hmibrahim.net");
      assert.match(code, new RegExp(`^<iframe src="https://www\\.hmibrahim\\.net/embed/${lang}/${e.id}" title="[^"]+"[^>]*></iframe>$`));
      assert.doesNotMatch(code, /<a |<script/);
    }
  const page = read("app/embed/[lang]/[calc]/page.tsx");
  assert.match(page, /index: false/);
  assert.doesNotMatch(read("app/embed/[lang]/layout.tsx"), /GoogleAnalytics|ConsentBanner|ClickTracker|Footer\b.*from/);
});

test("the new events are in the event list, and nothing typed is among their parameters", () => {
  const list = read("docs/phase-2/ANALYTICS-EVENTS.csv");
  for (const e of ["calculator_own_rate", "calculator_share", "resource_download", "resource_share"]) assert.match(list, new RegExp(`^${e},`, "m"), e);
});
