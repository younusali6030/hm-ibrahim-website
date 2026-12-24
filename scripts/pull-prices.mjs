#!/usr/bin/env node
/**
 * Copies the owner's Google price sheet into content/prices.json, the only place the website reads prices from.
 *
 *   node scripts/pull-prices.mjs                 read the Google Sheet (PRICE_SHEET_ID); does nothing when it is not set
 *   node scripts/pull-prices.mjs --file x.json   read a file made by scripts/price-sheet.py read
 *
 * Runs first in `npm run build`. If the sheet cannot be read or any price is wrong, it stops the build: Vercel then
 * keeps the website that is already live. It never falls back to older prices. Needs the same service account as
 * lib/quote-sheet.ts, with the price sheet shared to it as Viewer.
 */
import fs from "node:fs";
import path from "node:path";
import { MARKET_TAB, PRICE_TAB, printPrices, readPriceSheet } from "./price-rules.mjs";

const target = path.join(import.meta.dirname, "..", "content", "prices.json");
const stop = (msg) => {
  console.error(`Prices NOT updated. ${msg}`);
  process.exit(1);
};

async function fromGoogle(id) {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const key = process.env.GOOGLE_PRIVATE_KEY?.trim().replace(/^(["'])(.*)\1$/s, "$2").replace(/\\n/g, "\n");
  if (!email || !key) stop("PRICE_SHEET_ID is set but GOOGLE_SERVICE_ACCOUNT_EMAIL or GOOGLE_PRIVATE_KEY is not.");
  const { JWT } = await import("google-auth-library");
  const auth = new JWT({ email, key, scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"] });
  const q = new URLSearchParams({ valueRenderOption: "UNFORMATTED_VALUE", dateTimeRenderOption: "SERIAL_NUMBER" });
  for (const tab of [PRICE_TAB, MARKET_TAB]) q.append("ranges", `'${tab}'!A1:Z500`);
  try {
    const res = await auth.request({ url: `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(id)}/values:batchGet?${q}`, timeout: 20000 });
    const [prices, market] = res.data.valueRanges.map((r) => r.values ?? []);
    return { prices, market };
  } catch (e) {
    return stop(`Could not read the Google Sheet (${e?.status ?? e?.code ?? "no answer"}). Is it shared with the website's service account, and are both tabs still named "${PRICE_TAB}" and "${MARKET_TAB}"?`);
  }
}

const at = process.argv.indexOf("--file");
const id = process.env.PRICE_SHEET_ID?.trim();
if (at === -1 && !id) {
  console.log("prices: no PRICE_SHEET_ID, using content/prices.json as it is");
} else {
  const sheet = at !== -1 ? JSON.parse(fs.readFileSync(process.argv[at + 1], "utf8")) : await fromGoogle(id);
  const today = new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
  const { prices, problems, changed } = readPriceSheet(sheet, JSON.parse(fs.readFileSync(target, "utf8")), today);
  if (!prices) stop(`Fix these in the sheet:\n- ${problems.join("\n- ")}`);
  fs.writeFileSync(target, printPrices(prices));
  console.log(changed.length ? `prices: ${changed.length} changed: ${changed.join(", ")}` : "prices: sheet read, nothing changed");
}
