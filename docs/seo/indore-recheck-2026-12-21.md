# Indore re-check (21 Dec 2026)

Follow-up to `indore-ranking-plan-2026-11.md`, whose re-check was due on 8 Dec 2026. The data comes from Search Console (URL Inspection and Performance, through OpenSEO) and from live mobile Google results in Indore, read on 21 Dec 2026.

## 1. Are all `/indore/*` pages indexed? Mostly

- **All 14 English Indore pages and the `/indore` hub are indexed.** That includes the three that were not indexed on 8 Nov: `/indore`, `/indore/perforated-sheets` and `/indore/construction-hardware`.
- **Hindi pages checked:**
  - `/hi/indore`, `/hi/indore/tmt-bars` and `/hi/indore/pigeon-net` are indexed.
  - `/hi/indore/fencing` is **"Discovered – currently not indexed"**. Its only internal link comes from `/indore/fencing`.
- **Pages Google hasn't re-crawled since before the 9 Nov deploy**, so Google still holds the old version without the rate box, reviews or order box:

| Page | Last crawled |
|---|---|
| `/indore/tmt-bars` | 20 Oct |
| `/indore/weld-mesh` | 20 Oct |
| `/indore/ms-gi-pipes` | 20 Oct |
| `/indore/wire-mesh` | 16 Oct |
| `/indore/barbed-wire` | 12 Oct |

- **Homepage video warnings:** the 8 Nov issue was the video `uploadDate`, which had no time or timezone. The code now outputs it with a time and timezone (`isoDateTimeIST` in `lib/schema.ts`). The homepage inspection (crawled 20 Dec) lists no rich-result items and no issues.

## 2. Search Console: 39 days after the deploy vs 39 days before

The two periods are 10 Nov–18 Dec and 2 Oct–9 Nov.

| Page | Before (impressions / clicks / position) | After (impressions / clicks / position) |
|---|---|---|
| `/hi/indore/tmt-bars` | 147 / 1 / 7.3 | **12,568 / 94 / 7.0** |
| `/blog/wire-gauge-chart-swg-bwg-mm-guide` | 644 / 2 / 11.9 | **6,157 / 26 / 7.1** |
| `/` (home) | 3,154 / 27 / 6.1 | 4,753 / 28 / 5.5 |
| `/hi/blog/tmt-bar-weight-chart-size-guide-indore` | 1,569 / 3 / 7.8 | 3,767 / **1** / 7.9 |
| `/blog/tmt-bar-weight-chart-size-guide-indore` | 135 / 1 / 14.5 | 2,074 / 1 / 9.9 |
| `/blog/siyaganj-market-guide-…` | 13 / 0 / 7.5 | 1,098 / 4 / 8.0 |
| `/indore` | not in top rows | 655 / 11 / 8.4 |
| `/indore/pigeon-net` (new) | – | 466 / 6 / 7.5 |
| `/indore/fencing` (new) | – | 213 / 4 / 8.2 |
| `/indore/chain-link-fencing-jaali` | 115 / **9** / 8.3 | 167 / **1** / 8.6 |
| `/indore/perforated-sheets` | not in top rows | 44 / 1 / **15.0** |

**What the numbers say:**
- **The Hindi sariya-rate page is now the site's biggest page.** It gets impressions for dozens of "सरिया का भाव / sariya ka bhav / aaj ka sariya rate" searches at positions 3.6–9. Its CTR is low (0.75%). The biggest single query, "सरिया का रेट आज का", had 1,114 impressions and 1 click at position 6.5.
- **The gauge guide moved from page 2 to position 7.** Queries like "8 swg to mm" and "16swg in mm" get impressions but no clicks.
- **The weight chart guides still have a CTR problem.** Their impressions are spread across many small queries, such as "1 ton sariya kitna hota hai" and "12 mm tmt bar weight 40 feet", each with fewer than 10 impressions.
- **Chain link clicks fell from 9 to 1.** Search Console hides almost all of this page's queries (they are anonymised), so the cause can't be confirmed. The title was changed on 9 Nov (TASK-030), so that change is the first thing to check.
- **Searches for the shop's own name ("hm", "h m", "h & m") are about 1,500 impressions with 0 clicks.** Most of these people are probably looking for the clothing brand H&M. Not worth chasing.

## 3. Live mobile Google in Indore (21 Dec)

| Search | Maps listing (8 Nov → now) | Website organic (8 Nov → now) |
|---|---|---|
| steel jali near me | #1 → #1 | – → – |
| barbed wire shop near me | #2 → #3 | – → **#6** (`/indore/fencing`) |
| perforated sheet | #2 → #2 | – → – |
| chain link fencing | – → – | – → – |
| fencing indore | – → – | – → – |
| sariya rate today indore | – → – | #3 (unstable) → – |
| tmt bar indore | – | **#8** (the TMT rate blog post, not `/indore/tmt-bars`) |
| pigeon net installation indore | – → – | – → **#4** (`/indore/pigeon-net`) |
| wire mesh indore | #1 | **#8** (the homepage, not `/indore/wire-mesh`) |
| weld mesh indore | #2 | – |
| gi wire indore | – | **#9** (`/indore/gi-wire`) |
| mosquito net indore | – | **#6** (`/indore/mosquito-net`) |
| ms angle indore, indore hardware wholesale market, 32 mm ka sariya kitna kg hota hai | not checked: OpenSEO ran out of credits | |

**Goal check:** the goal was "the website in the organic top 10 for at least 5 of these searches". It is **met: 6 of the 12 searches checked**. On 8 Nov it was 1 of 15, and that one was unstable.

## 4. What to do next

**In code (TASK-035 candidate):**
1. **Make the Hindi sariya rate page more clickable.** Put today's date and the ₹/kg figure in the `/hi/indore/tmt-bars` title and meta description, for example "सरिया का भाव आज (दिसंबर 2026): ₹…/kg इंदौर". Update the rate for December using `monthly-rate-update-task.md`: branch `rates/2026-12-02` (commit caa5c52) has the December rate update but was never merged or deployed.
2. **Chain link page:** compare the title before and after 9 Nov and roll it back if the new one lost clicks.
3. **`/hi/indore/fencing`:** link it from `/hi/indore` and from Hindi fencing product and blog pages.
4. **Perforated sheets** (position 15): add the hole-size × thickness table and stock photos, as in Phase 3 of the plan.
5. **Make the Indore pages win their searches instead of other pages:**
   - "tmt bar indore" shows the TMT rate blog post instead of `/indore/tmt-bars`.
   - "wire mesh indore" shows the homepage instead of `/indore/wire-mesh`.
   - Fix: link the blog post to `/indore/tmt-bars` with that search's words in the link text, and give the homepage's wire-mesh link the words "wire mesh in Indore".

**In Search Console (owner):** use *Request indexing* for these pages, which haven't been crawled since October:
- `/indore/tmt-bars`
- `/indore/barbed-wire`
- `/indore/wire-mesh`
- `/indore/weld-mesh`
- `/indore/ms-gi-pipes`
- `/hi/indore/fencing`

**Still open from the plan:** Google Business Profile products, posts and the "Fence supply store" category, and the Justdial, IndiaMART and TradeIndia listings. The website still doesn't rank for "chain link fencing" or "fencing indore", and the Maps listing doesn't show in the map pack for them either.

**OpenSEO:** credits ran out during this check (12 of 15 searches read). Top up before the next check, around 21 Jan 2027.
