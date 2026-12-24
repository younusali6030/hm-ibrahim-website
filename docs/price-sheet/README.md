# Price sheet: how prices reach the website

Google Sheet → "Update website" button → Vercel builds the site → `scripts/pull-prices.mjs` (first step of `prebuild`) reads the sheet into `content/prices.json` → every page, search result, quote form, email and Product schema.

`content/prices.json` is the only place the code reads prices from. `content/products.ts` and `content/marketRates.ts` build their text from it.

## Safety

- The sheet's Check column and `scripts/price-rules.mjs` apply the same rules: whole rupees, Low not above High, a known unit, every row present, and no price more than 4 times above or below the one in `content/prices.json`.
- One wrong price, or a sheet that cannot be read, stops the build. Vercel then keeps the live site. The build never falls back to older prices, because that would undo newer ones without anyone noticing.
- Without `PRICE_SHEET_ID` (local work) the committed `content/prices.json` is used.

## One-time setup (after the new site is live)

1. In the shop's Google account, upload `HM Website Prices.xlsx` to Drive, open it, then File > Save as Google Sheets.
2. Share it, as Viewer, with the service account the quote sheet is shared with (it ends in `.iam.gserviceaccount.com`).
3. Vercel > Project > Settings > Environment Variables: add `PRICE_SHEET_ID` (the long code in the sheet's address). `GOOGLE_SERVICE_ACCOUNT_EMAIL` and `GOOGLE_PRIVATE_KEY` must be there too, and available to builds.
4. Vercel > Project > Settings > Git > Deploy Hooks: create one named "Prices" for the `main` branch. The address is a secret.
5. In the sheet: Extensions > Apps Script, paste `update-website-button.gs`, save, reload the sheet, then Website > Set up (one time) and paste the hook address.
6. Press Website > Update website once and check a price on the live site.

## Upkeep

- New product: add it in `content/products.ts` with `indicativeRate: rateLine("slug")`, a line in `content/prices.json`, and a row in the sheet with its code. The build stops while either side is missing, so publish both together.
- Now and then copy the sheet's prices into git (`PRICE_SHEET_ID=... node scripts/pull-prices.mjs`, then commit `prices.json` and `lastmod.json`). Until then each build dates the changed product pages to the day of that build, and the 4-times check compares with older prices.
- The monthly market rate update (`docs/seo/monthly-rate-update-task.md`) is done in the sheet once the sheet is connected. A figure changed only in git is overwritten by the sheet.
