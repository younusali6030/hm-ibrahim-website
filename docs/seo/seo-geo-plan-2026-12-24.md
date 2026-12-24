# SEO and GEO plan, 24 December 2026

Owner request (chat, 24 Dec 2026): take SEO and GEO to the next level and be at the top for every product we sell, in
Indore at least. Built and checked locally first, then released the same day on the owner's word.

GEO here means being named by AI assistants (Google AI Overviews, ChatGPT, Gemini, Perplexity, Copilot).

## 1. Where we stand

Measured on the live site (`fedf0c2`) on 24 Dec 2026.

| What | Result |
|---|---|
| Technical health of the 262 real pages | Good: unique titles and descriptions, one H1, canonicals, hreflang, alt text and structured data all pass |
| Pages in Google | 225 of 262, **37 missing**, almost all of them English (79 pages checked one by one, 18 more later the same day; the rest had views in Search Console) |
| English product pages in Google | 37 of 54. **17 are missing**, among them GI wire, chain link, barbed wire, GI weldmesh and MS channels |
| Extra addresses a crawler finds | **218** copies of `/contact` and `/products` that differ only in their `?…` part, next to 262 real pages |
| Shared text on product pages | On many pages only 23 to 35 % of the text is their own |
| Clicks, 24 Nov to 21 Dec (28 days) | 207 (mobile 172, desktop 35) from 39,390 impressions, about 0.5 % |
| Google Maps (21 Dec) | #1 steel jali and wire mesh, #2 perforated sheet and weld mesh, #3 barbed wire shop. Absent for chain link fencing, fencing and pigeon net |
| Google's AI answers | 6,628 views and 64 clicks from India in the same 28 days: almost a third of all our Google clicks |
| Other AI search | Six searches of the kind an assistant runs, through one US-based AI search tool. The shop never came up, even with its name in the question. IndiaMART came up in all six, TradeIndia in five, Aajjo in four. ChatGPT, Gemini and Perplexity still have to be asked from Indore (`offsite-pack-2026-12/5-monthly-checklist.md`) |

### Baseline to compare against (Search Console, 24 Nov to 21 Dec)

| Page | Impressions | Clicks | Position |
|---|---|---|---|
| /hi/indore/tmt-bars | 12,606 | 84 | 7.2 |
| /blog/wire-gauge-chart-swg-bwg-mm-guide | 4,969 | 22 | 6.9 |
| /hi/blog/tmt-bar-weight-chart-size-guide-indore | 3,614 | 0 | 7.9 |
| / | 3,606 | 22 | 5.6 |
| /blog/tmt-bar-weight-chart-size-guide-indore | 2,201 | 1 | 9.6 |
| /blog/siyaganj-market-guide-buying-iron-hardware-indore | 953 | 2 | 8.0 |
| /indore | 513 | 7 | 8.8 |
| /indore/pigeon-net | 376 | 5 | 8.0 |
| /indore/fencing | 190 | 2 | 8.6 |
| /indore/tmt-bars | 139 | 0 | 10.0 |
| /indore/chain-link-fencing-jaali | 113 | 0 | 9.1 |
| /indore/perforated-sheets | 45 | 1 | 14.9 |

## 2. What is holding us back, in order

1. **Google spends its visits on copies.** Every quote button linked to its own address (`/contact?product=…`). That made
   218 near-empty copies next to 262 real pages.
2. **Product pages look alike.** The same paragraphs repeat, and the figure a buyer wants (weight per metre, metres in a
   coil, cost of one rod) is missing. Google finds such pages and leaves them out.
3. **We answer the question but not the exact one asked.** People type "8 swg to mm", "32 mm sariya 40 ft weight",
   "25 किलो कांटेदार तार कितने मीटर", "siyaganj market price list", "geti price". We rank 6 to 10 and get few clicks.
4. **Our own pages compete** for "sariya rate Indore" and "pigeon net Indore".
5. **AI search meets the directories, not us**, and two of our listings there carry wrong facts.

## 3. The work

| Task | What | Why | Where |
|---|---|---|---|
| TASK-037 | Quote and search links carry their details after `#`, which crawlers ignore. Old `?` links keep working. Old `/products?category=` links go to the category page | Cause 1 | website |
| TASK-038 | Size, weight and cost tables worked out from the Indian Standards and our own per-kg rates; a plain answer at the top of every product page; own questions instead of the shared one; less repeated text | Cause 2 | website |
| TASK-039 | One rate list page, `/indore/rate-list` (EN+HI), and a size-wise sariya table with its date | Cause 3 and 4 | website |
| TASK-040 | Guides extended for the exact questions people type; a new guide to hardware names in Hindi and English | Cause 3 | website |
| TASK-041 | AI-readable summary (`llms.txt`) with real rates and facts, shop names Google and directories use, city in the business data; outdated crawler notes corrected | Cause 5 | website |
| TASK-043 | Main photo loads before the scripts; small video thumbnails | Speed on a phone | website |
| TASK-044 | The site makes its own photo sizes instead of using Vercel's, which has a monthly limit | Found after the release: photos were missing on phones | website |
| TASK-042 | Ready-to-paste product list and texts for Google Business Profile, IndiaMART and Justdial; list of pages to request in Search Console; IndexNow script prepared but not run | Causes 1 and 5 | owner |

**Status, 24 Dec 2026:** all tasks are built, checked and released. Nothing has been sent to a search engine or posted on
Google, IndiaMART or Justdial yet: that needs the owner's logins.

| Measured | Before | This release |
|---|---|---|
| Addresses a crawler finds | 480, of which 218 are copies | 266, no copies |
| A product page's own text, median and lowest | 42 % and 23 % | 50 % and 36 % |
| Products with a size, weight or cost table | 0 of 54 | 40 of 54 |
| Pages with published rates in one list | none | `/indore/rate-list`, EN and HI |
| Main photo on a slow phone, home page (both measured on this release, without and with the fix) | 2.4 s | 1.8 s |
| Tests | 129 | 163, and 9 browser journeys |

Rules kept: one term, one page (`keyword-map.md`); prices only from `content/prices.json`; no invented figure, rating or
customer name; "manufacture" only for barbed wire, chain link and MS and GI wiremesh; EN and HI always together.

## 4. What the figures are based on

Weights come from the Indian Standards themselves (free copies on archive.org), read on 24 Dec 2026 and checked against
plain geometry at 7,850 kg/m³. The list is in `spec-reference-sources.md`.

**Not calculated on purpose:** cost per sq ft for weld mesh, crimped mesh and wiremesh, and cost per kg for GI pipe. The
published rate for each is one range for every wire thickness or pipe size, so a calculated figure would mislead.

## 5. Order after release

Step 1 is part of the release. Steps 2 to 4 need the owner's logins.

1. Release, then check `/robots.txt`, `/sitemap.xml` and five pages.
2. Search Console: submit the sitemap again and use "Request indexing" for the pages in `offsite-pack-2026-12/`.
3. Google Business Profile: add the products, the "Fence supply store" category and the first posts.
4. Correct the two wrong directory listings.
5. Compare with section 1 after 4 and after 8 weeks. Expect the copies to leave Google slowly, over weeks.

## 6. Needs the owner

| What | Why |
|---|---|
| Confirm the unit (per sq m) of the weld mesh, crimped mesh and wiremesh rates | One range covers every wire thickness, and the weight changes a lot with the wire |
| Confirm which sizes the GI pipe rate (₹85 to 180 per metre) covers | A 15 mm medium pipe weighs about 1.2 kg per metre, a 50 mm one about 5 kg |
| Rates for MS holepass, expanded metal, D-handle shovel and square mesh | Without a rate they cannot show a price in Google |
| January market rates (due 1 January) | Rule D-018 |
