# Keeping prices up to date

## What you do

1. Check the rate in the market.
2. Open the price sheet, tab **Indore market rates**. Change Low, High and the date you checked.
3. Press **Website > Update website**. The site updates in a few minutes, English and Hindi together.

Do this for TMT, chain link and perforated sheet. Weekly is best, monthly is the minimum. If you miss it, nothing wrong is shown: the page asks the buyer to send the size.

## What the site does by itself

| Age of the check | Page title | On the page |
|---|---|---|
| 0 to 7 days | Rate with its full date | Rate with its date |
| 8 to 45 days | "Ask for a quote by size" | "Earlier check: on 2 Dec 2026…", never as today's rate |
| Over 45 days | "Ask for a quote by size" | No figure. "Ask for the rate" and WhatsApp |

- Days are counted in India time.
- The site never changes a date and never writes "today's rate" beside a figure.
- An empty, wrong or future date counts as "not checked".
- Pages rebuild at the Indian midnight when a price reaches a limit, and not in between. When a price runs out you do **not** need to press anything. You press the button only for a **new** price.

## State on 28 December 2026

| Rate | Last check | Now |
|---|---|---|
| TMT sariya | 2 Dec 2026 | Shown as an earlier check until 16 Jan 2027 |
| Chain link jali | 2 Dec 2026 | Shown as an earlier check until 16 Jan 2027 |
| Perforated sheet, MS and GI | 9 Nov 2026 | Run out: "Ask for the rate" |

## The other product prices

47 prices are an approximate range without a date. They stay on the site, marked "Approximate", and do not run out until they get a date.

1. Once only: paste the new `update-website-button.gs` into the sheet (Extensions > Apps Script), save and reload. Then choose **Website > Add date columns (one time)**.
2. Look at the prices. Correct what has changed.
3. Select the rows you really checked and choose **Website > I checked these prices today**. Only selected rows get the date.
4. **Website > Update website**.

A price with a date runs out after 90 days. **Website > Which prices need checking?** lists what is without a date, too old, or due within 14 days. On a computer with the code, `npm run prices:review` gives the same list.

## No price for a product

Leave Low and High empty in the sheet. The page then says "Ask for the rate", and the price also leaves the search data.

## For the developer

- Stored in `content/prices.json` (written from the sheet at each build). Rules and limits: `lib/prices.ts` (`CURRENT_DAYS`, `SHOWN_DAYS`, `PRODUCT_SHOWN_DAYS`). Words: `content/marketRates.ts`.
- Refresh: `lib/refresh.ts`, called in `app/[lang]/layout.tsx`. It asks `nextPriceChange()` for the next midnight at which a page would look different.
- A rebuild runs a function on Vercel even when the page comes out the same ([ISR usage and pricing](https://vercel.com/docs/incremental-static-regeneration/limits-and-pricing)). That is why there is no hourly refresh.
- Sheet set-up: `docs/price-sheet/README.md`.
