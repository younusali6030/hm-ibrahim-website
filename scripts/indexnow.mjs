#!/usr/bin/env node
/**
 * Tells Bing and the other IndexNow search engines which pages changed (Google does not take part; use "Request
 * indexing" in Search Console for Google).
 *
 *   node scripts/indexnow.mjs --since 2026-12-24           list the pages, send nothing
 *   node scripts/indexnow.mjs --since 2026-12-24 --send    send them
 *
 * Run by hand after a release, never from the build. It reads the live sitemap, so it can only name pages that are
 * already published. IndexNow asks for changed pages only: give the day the content was changed (its <lastmod>).
 * The key is the public file public/<key>.txt, live since 18 Oct 2026. Rules: https://www.indexnow.org/documentation
 */
import fs from "node:fs";
import path from "node:path";

const SITE = "https://www.hmibrahim.net";

/** Addresses in a sitemap whose <lastmod> is on or after `since` (YYYY-MM-DD). */
export function changedPages(xml, since) {
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)]
    .map(([, block]) => [block.match(/<loc>([^<]+)<\/loc>/)?.[1], block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1]])
    .filter(([loc, date]) => loc?.startsWith(SITE) && date && date.slice(0, 10) >= since)
    .map(([loc]) => loc);
}

/** The key, taken from the name of the key file so it is written down once. */
export function indexNowKey(dir) {
  const file = fs.readdirSync(dir).find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
  if (!file || fs.readFileSync(path.join(dir, file), "utf8").trim() !== file.slice(0, -4)) throw new Error("public/<key>.txt is missing or does not hold its own name");
  return file.slice(0, -4);
}

async function main() {
  const since = process.argv[process.argv.indexOf("--since") + 1];
  if (!process.argv.includes("--since") || !/^\d{4}-\d{2}-\d{2}$/.test(since ?? "")) throw new Error("Give the day the content was changed: --since YYYY-MM-DD");
  const key = indexNowKey(path.resolve(import.meta.dirname, "../public"));
  const sitemap = await fetch(`${SITE}/sitemap.xml`);
  if (!sitemap.ok) throw new Error(`The live sitemap answered ${sitemap.status}`);
  const urlList = changedPages(await sitemap.text(), since);
  console.log(urlList.join("\n"));
  console.log(`${urlList.length} pages changed since ${since}.`);
  if (!process.argv.includes("--send")) return console.log("Nothing was sent. Add --send to send them.");
  if (!urlList.length) return;
  const live = await fetch(`${SITE}/${key}.txt`);
  if ((await live.text()).trim() !== key) throw new Error("The key file is not live, so the search engines would refuse the list");
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: new URL(SITE).host, key, urlList }),
  });
  // 200: accepted. 202: accepted, key still being checked. Anything else is a refusal.
  if (res.status !== 200 && res.status !== 202) throw new Error(`Refused: ${res.status} ${await res.text()}`);
  console.log(`Sent: ${urlList.length} pages (${res.status}).`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) await main();
