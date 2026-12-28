# Price sheet: how prices reach the website

Google Sheet → "Update website" button → Vercel builds the site → `scripts/pull-prices.mjs` (first step of `prebuild`) reads the sheet into `content/prices.json` → every page, search result, quote form, email and Product schema.

`content/prices.json` is the only place prices are stored, and `lib/prices.ts` is the only file that reads it. Every page, title, FAQ, schema block and email asks `lib/prices.ts` whether a price may still be shown.

## How long a price is shown

| Price | Age | What the site shows |
|---|---|---|
| Market rate ("Indore market rates" tab: TMT, chain link, perforated sheet) | 0 to 7 days | The rate with its full date, also in the page title |
| | 8 to 45 days | Only as an earlier check, with its date. Titles ask the buyer to send the size |
| | over 45 days | No figure. "Ask for the rate" |
| Product price with a "Checked on" date | up to 90 days | The price |
| | over 90 days | No figure. "Ask for the rate" |
| Product price without a date | any | "Approximate". It never runs out by itself |

- Days are counted in India time. A missing, wrong or future date counts as not checked.
- Pages rebuild themselves at the Indian midnight when a price reaches one of these limits (`lib/refresh.ts`), so an old price goes without anyone pressing a button. The first visitor after that midnight may still get the earlier copy, with its true date.
- The site never writes "today's rate" next to a figure and never changes a date.
- The product prices of TMT bars, chain link, and MS and GI perforated sheet always follow the date in the "Indore market rates" tab and its 45 days. A date typed in their own row of the Prices tab is not used.
- A product with several price lines shows a date only when every line has one, and then the oldest.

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

- New product: add it in `content/products.ts`, a line in `content/prices.json`, and a row in the sheet with its code. The build stops while either side is missing, so publish both together. To put a price on the website first, give its line in `prices.json` `"new": true`: the build then goes on with that figure until the sheet has the row. Release the website before adding the row: a code the live website does not know also stops the build.
- Dates: with the current `update-website-button.gs` in the sheet, choose Website > Add date columns (one time). After that, select the rows you checked and choose Website > I checked these prices today. Rows you did not check stay empty. Website > Which prices need checking? lists the rest.
- `npm run prices:review` prints the same list from git; `npm run prices:review -- --csv private/prices.csv` writes all of it. Keep it in `private/`, which git ignores.
- Now and then copy the sheet's prices into git (`PRICE_SHEET_ID=... node scripts/pull-prices.mjs`, then commit `prices.json` and `lastmod.json`). Until then each build dates the changed product pages to the day of that build, and the 4-times check compares with older prices.
- The monthly market rate update (`docs/seo/monthly-rate-update-task.md`) is done in the sheet once the sheet is connected. A figure changed only in git is overwritten by the sheet.
