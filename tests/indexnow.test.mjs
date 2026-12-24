import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { changedPages, indexNowKey } from "../scripts/indexnow.mjs";

const root = path.resolve(import.meta.dirname, "..");

test("only this site's pages changed on or after the date are listed", () => {
  const url = (loc, date) => `<url><loc>${loc}</loc>${date ? `<lastmod>${date}</lastmod>` : ""}</url>`;
  const xml = `<urlset>${url("https://www.hmibrahim.net/a", "2026-12-24T00:00:00.000Z")}${url("https://www.hmibrahim.net/b", "2026-12-23")}${url("https://www.hmibrahim.net/c")}${url("https://example.com/d", "2026-12-25")}</urlset>`;
  assert.deepEqual(changedPages(xml, "2026-12-24"), ["https://www.hmibrahim.net/a"]);
});

test("the IndexNow key file holds its own name", () => assert.match(indexNowKey(path.join(root, "public")), /^[0-9a-f]{32}$/));

test("search engines are only told by hand: no npm script or CI step runs it", () => {
  const ci = ".github/workflows";
  const files = ["package.json", ...(fs.existsSync(path.join(root, ci)) ? fs.readdirSync(path.join(root, ci)).map((f) => `${ci}/${f}`) : [])];
  for (const f of files) assert.doesNotMatch(fs.readFileSync(path.join(root, f), "utf8"), /indexnow/i, f);
});
