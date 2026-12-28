// Run: npm test. The grouped guide list on /blog and the calculator list on /calculators (TASK-050).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { guideGroups } from "../content/guideGroups.ts";
import { calculatorCards } from "../content/calculators.ts";

const root = path.resolve(import.meta.dirname, "..");
const guide = (lang, slug) => path.join(root, lang === "hi" ? "content/blog/posts-hi" : "content/blog/posts", `${slug}.md`);
const slugs = fs.readdirSync(path.join(root, "content/blog/posts")).filter((f) => f.endsWith(".md")).map((f) => f.slice(0, -3));

test("every guide is in exactly one group, and every grouped guide exists in both languages", () => {
  const listed = guideGroups.flatMap((g) => g.links.map((l) => l.href)).filter((h) => h.startsWith("/blog/")).map((h) => h.slice(6));
  assert.deepEqual([...listed].sort(), [...slugs].sort());
  for (const s of listed) assert.ok(fs.existsSync(guide("hi", s)), s);
});

test("each calculator card points at a guide that carries that calculator, in both languages", () => {
  for (const { slug, marker } of calculatorCards) {
    for (const lang of ["en", "hi"]) assert.ok(fs.readFileSync(guide(lang, slug), "utf8").includes(marker), `${lang} ${slug}`);
  }
});

test("every calculator in the guides is on the calculators page", () => {
  const listed = new Set(calculatorCards.map((c) => c.marker));
  for (const s of slugs) for (const [m] of fs.readFileSync(guide("en", s), "utf8").matchAll(/<!-- [a-z-]+-calculator -->/g)) assert.ok(listed.has(m), `${s}: ${m}`);
});
