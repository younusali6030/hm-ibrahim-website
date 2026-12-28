# Changed files

Compared with commit `70e653d`. No package was added and no file was deleted.

| File | Why |
|---|---|
| `app/[lang]/blog/[slug]/page.tsx` | Hindi title of a guide; a missing guide file is now an error instead of a 404 page |
| `app/[lang]/categories/[category]/page.tsx` | Own heading per category |
| `app/[lang]/contact/QuoteForm.tsx` | Asks `lib/prices.ts` for the rate, so an old one disappears here too |
| `app/[lang]/indore/[slug]/page.tsx` | Rate box in three states: current, earlier check, ask for the rate |
| `app/[lang]/indore/rate-list/page.tsx` | Rate list with dates; undated or old rates left out |
| `app/[lang]/layout.tsx` | Pages rebuild when a price reaches a limit |
| `app/[lang]/products/[slug]/page.tsx` | Product heading; price and schema from `lib/prices.ts` |
| `app/api/find/[lang]/route.ts` | Search results rebuild when a price reaches a limit |
| `app/sitemap.xml/route.ts` | Privacy and terms carry their own dates |
| `components/catalog/CategoryGuide.tsx` | Asks `lib/prices.ts` for the rate, so an old one disappears here too |
| `components/catalog/ProductTile.tsx` | Asks `lib/prices.ts` for the rate, so an old one disappears here too |
| `components/catalog/tile.ts` | Asks `lib/prices.ts` for the rate, so an old one disappears here too |
| `components/home/HomeHero.tsx` | "Approximate rates"; no "today" beside a figure |
| `components/home/HomeJournal.tsx` | "Approximate rates"; no "today" beside a figure |
| `components/home/RateBoard.tsx` | "Approximate rates"; no "today" beside a figure |
| `components/product/ProductDetailClient.tsx` | Product heading; price and schema from `lib/prices.ts` |
| `content/blog/posts-hi/how-bulk-buyers-save-cost-loha-mandi-indore.md` | "This month's rate" replaced by lasting wording |
| `content/blog/posts-hi/perforated-sheets-ms-vs-ss-applications.md` | MS or GI made clear, stainless on request; no monthly rate |
| `content/blog/posts-hi/pigeon-spikes-netting-installation-guide.md` | Shorter title |
| `content/blog/posts-hi/siyaganj-market-guide-buying-iron-hardware-indore.md` | Our hours kept apart from the market's; links to rate list and contact |
| `content/blog/posts-hi/tmt-bar-rate-what-decides-sariya-price-indore.md` | "This month's rate" replaced by lasting wording |
| `content/blog/posts-hi/tmt-bar-weight-chart-size-guide-indore.md` | Chart first; 12 m and 40 ft apart; 6 mm and 32 mm answered; link to the rate page |
| `content/blog/posts-hi/welded-wire-mesh-vs-chain-link.md` | Side-by-side table; "weldmesh jali" |
| `content/blog/posts-hi/wire-gauge-chart-swg-bwg-mm-guide.md` | SWG against BWG first; 8 and 16 SWG answered; links to GI and binding wire |
| `content/blog/posts.ts` | Finds the guide files when a page is rebuilt on the server |
| `content/blog/posts/how-bulk-buyers-save-cost-loha-mandi-indore.md` | "This month's rate" replaced by lasting wording |
| `content/blog/posts/perforated-sheets-ms-vs-ss-applications.md` | MS or GI made clear, stainless on request; no monthly rate |
| `content/blog/posts/siyaganj-market-guide-buying-iron-hardware-indore.md` | Our hours kept apart from the market's; links to rate list and contact |
| `content/blog/posts/tmt-bar-rate-what-decides-sariya-price-indore.md` | "This month's rate" replaced by lasting wording |
| `content/blog/posts/tmt-bar-weight-chart-size-guide-indore.md` | Chart first; 12 m and 40 ft apart; 6 mm and 32 mm answered; link to the rate page |
| `content/blog/posts/welded-wire-mesh-vs-chain-link.md` | Side-by-side table; "weldmesh jali" |
| `content/blog/posts/wire-gauge-chart-swg-bwg-mm-guide.md` | SWG against BWG first; 8 and 16 SWG answered; links to GI and binding wire |
| `content/categoryGuides.ts` | Asks `lib/prices.ts` for the rate, so an old one disappears here too |
| `content/hi/indore.ts` | Titles, descriptions and headings of the Indore pages; no dated words |
| `content/hi/productCopy.ts` | Pigeon net: "Is fitting included?" No |
| `content/hi/seo.ts` | Titles and descriptions |
| `content/indorePages.ts` | Titles, descriptions and headings of the Indore pages; no dated words |
| `content/indoreRates.ts` | Asks `lib/prices.ts` for the rate, so an old one disappears here too |
| `content/lastmod.json` | Page dates for the sitemap, written by script |
| `content/marketRates.ts` | Words of the market rate in every state |
| `content/pageHeadings.ts` | **New.** Headings of 3 categories and 3 products |
| `content/productAliases.ts` | Site search finds "binding taar" |
| `content/productCopy.ts` | Pigeon net: "Is fitting included?" No |
| `content/products.ts` | 51 repeated price lines removed; prices live in one place |
| `content/rateList.ts` | Rate list with dates; undated or old rates left out |
| `content/reels.ts` | Shorter video title |
| `content/seoOverrides.ts` | Titles and descriptions |
| `docs/price-sheet/README.md` | Price rules explained |
| `docs/seo/keyword-map.md` | TMT page: new purpose noted |
| `docs/seo/monthly-rate-update-task.md` | Price rules explained |
| `docs/website-masterplan/11-TASK-REGISTER.md` | Task and decision log |
| `docs/website-masterplan/13-CHANGELOG-AND-DECISIONS.md` | Task and decision log |
| `lib/catalog.ts` | Asks `lib/prices.ts` for the rate, so an old one disappears here too |
| `lib/contentDates.ts` | Home page date |
| `lib/movedLinks.ts` | Old `/quote?product=` links: one redirect instead of two |
| `lib/prices.ts` | **New.** Which price may be shown, and for how long |
| `lib/rateText.ts` | Asks `lib/prices.ts` for the rate, so an old one disappears here too |
| `lib/seo.ts` | List of share pictures instead of reading the disk, which a server cannot do |
| `lib/sizeTables.ts` | Size and cost tables: current, earlier rate, or weights only |
| `next.config.mjs` | Guide files sent along, `/quote` moved to `lib/movedLinks.ts` |
| `public/llms.txt` | File for AI assistants: no figures that can go stale |
| `scripts/build-llms.mjs` | File for AI assistants: no figures that can go stale |
| `scripts/price-rules.mjs` | Optional "Checked on" column in the sheet |
| `scripts/update-lastmod.mjs` | An expiring price does not change a page's date |
| `tests/askChoices.test.mjs` | Tests follow the new rules and texts |
| `tests/barWeight.test.mjs` | Tests follow the new rules and texts |
| `tests/crawlPaths.test.mjs` | Tests follow the new rules and texts |
| `tests/liveAudit.test.mjs` | Tests follow the new rules and texts |
| `tests/marketRates.test.mjs` | Tests follow the new rules and texts |
| `tests/priceSheet.test.mjs` | Tests follow the new rules and texts |
| `tests/prices.test.mjs` | **New.** Price tests |
| `tests/seo.test.mjs` | Tests follow the new rules and texts |
| `tests/seoOwnership.test.mjs` | Tests follow the new rules and texts |
| `tests/sizeTables.test.mjs` | Tests follow the new rules and texts |
| `tsconfig.json` | Lets the tests load the price files |
| `docs/seo/phase-1-2026-12-28/` | **New.** These reports |

## Added in the final check, 28 December 2026

| File | Why |
|---|---|
| `lib/refresh.ts` | **New.** Rebuild at the midnight a price reaches a limit, instead of every hour |
| `scripts/price-review.mjs`, `package.json` | **New command** `npm run prices:review`: every price, its check date and last day |
| `scripts/price-sheet.py`, `docs/price-sheet/update-website-button.gs` | Date and status columns, and menu items to mark prices as checked |
| `content/prices.json` | MS angles ₹52–63, equal to the owner's live sheet (git still had 62) |
| `app/[lang]/brands/[slug]/page.tsx`, `app/[lang]/brands/page.tsx`, `app/[lang]/videos/[slug]/page.tsx`, `components/home/HomeHero.tsx`, `content/brands.ts`, `content/stockedBrands.ts`, `content/site.ts`, `content/reels.ts`, `content/hi/catalog.ts`, `content/hi/productSeo.ts`, `content/productSeoContent.ts`, both `barbed-wire-price-per-kg…` guides, `public/llms.txt` | One wording for Tata Wiron: stocked, available, stockist |
| `docs/seo/` profile and listing texts, `docs/geo/fact-ledger.md` | The same wording in the texts meant for Google and IndiaMART |
| `tests/barWeight.test.mjs`, `tests/seo.test.mjs`, `tests/prices.test.mjs` | Calculator example, Tata Wiron wording, Hindi TMT words, rebuild times |
| `.gitignore` | `/private/`: owner-only lists stay out of the public repository |
