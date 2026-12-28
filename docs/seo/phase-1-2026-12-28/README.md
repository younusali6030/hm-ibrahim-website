# SEO Phase 1: what was done, 28 December 2026 (TASK-045)

Status: built and tested on this computer. **Not released.** Nothing on www.hmibrahim.net has changed yet.

| Report | What is in it |
|---|---|
| [change-log.md](change-log.md) | Every changed file and why |
| [metadata-before-after.md](metadata-before-after.md) | Old and new title, description and heading of the 37 changed pages |
| [pricing-guide.md](pricing-guide.md) | How to keep prices up to date |
| [rollback.md](rollback.md) | How to undo it |

## Summary

1. **Old prices can no longer pass for current ones.** A market rate leaves the page titles after 7 days and the whole site after 45, by itself, in both languages. No release is needed.
2. **37 pages have a new title, description or heading**, among them the ten priority pages and their counterparts in the other language where the content called for it.
3. **The guides answer the real searches first:** 6 mm at 40 ft, 32 mm, 8 and 16 SWG, Siyaganj hours, weldmesh against chain link.
4. **No technical fault keeps pages out of Google.** The pages that are missing are open to Google, linked and in the sitemap; Google has not fetched them yet.
5. **The on-page warnings are fixed:** 5 long titles and 2 pairs of equal headings.
6. **Tata Wiron is described as stocked.** A test keeps the wording the same everywhere.

No claim is made about rankings. That can only be measured after release.

## Technical figures

Crawler: our own, following every internal link. "Live" is www.hmibrahim.net before this change. "Before" and "After" are local production builds.

| Check | Live | Before | After |
|---|---|---|---|
| Working pages | 266 | 266 | 266 |
| Indexable pages | 266 | 266 | 266 |
| Broken links | 0 | 0 | 0 |
| Duplicate titles | 0 | 0 | 0 |
| Duplicate descriptions | 0 | 0 | 0 |
| Missing descriptions | 0 | 0 | 0 |
| Pages without exactly one H1 | 0 | 0 | 0 |
| Duplicate H1 pairs | 2 | 2 | 0 |
| Canonical problems | 0 | 0 | 0 |
| Hreflang problems | 0 | 0 | 0 |
| Titles over 60 characters | 5 | 5 | 0 |
| Greatest depth from home | 2 | 2 | 2 |
| Orphan pages | 0 | 0 | 0 |
| Redirect chains in internal links | 0 | 0 | 0 |
| Structured data that does not parse | 0 | 0 | 0 |
| Pages in the sitemap | 266 | 266 | 266 |
| Pages under 200 words | 9 | 9 | 9 |

Search Console counts something else: every address Google has ever seen, old ones included. Its figures must not be compared with this table. They are kept out of this public repository.

## Tests, final code

| Test | Result |
|---|---|
| Types (`tsc`) | 0 errors |
| Lint | 0 errors, 9 warnings (the same 9 as before the change) |
| Unit tests | 184 of 184 (165 before) |
| Production build | OK |
| Crawl of the build | 266 of 266 pages, figures above |
| Smoke tests (HTTP) | 10 of 10 |
| Browser, 18 pages in EN and HI at 360, 390, 768 and 1440 px | 144 views: no sideways scrolling, hidden table columns or script errors |
| Accessibility (axe, WCAG A and AA) on 6 changed pages | 0 violations |
| All 5 calculators, typed into like a visitor | 86 of 86 results equal the formulas, EN and HI; 100 bars of 6 mm, 12 m = 266.7 kg |
| Quote form keeps the chosen product | OK for `/contact?product=`, `/hi/contact?product=` and `/quote?product=` |
| Language switch, mobile menu, video page | OK |
| Old addresses | `/quote`, `/products?category=`, `/en/…` and trailing slash: one redirect each. Unknown address: 404 |

### Price tests

| Case | Tested by |
|---|---|
| Checked today, 7 and 45 day limits, expired, missing, invalid and future date, month end, year end, midnight in India | Unit tests with a fixed clock |
| English and Hindi agree; title, FAQ, table and schema agree | Unit tests |
| A price runs out on a running site without a release | Server holding only the files a deployment gets, with its clock moved. TMT (checked 2 Dec) was shown at 23:55 on 16 Jan India time and was gone after midnight, on 9 pages, in the text and in the schema |
| After the rebuild | No page is rebuilt again until the next price reaches a limit |
| First visit after the limit | That visitor may still get the earlier copy, with its true date. The next one gets the new page |

### Not tested

- **Vercel itself.** The midnight refresh was proven on a local server with a moved clock. On a preview, check that pages answer with `x-vercel-cache: HIT` or `PRERENDER`.
- **Sending an enquiry.** No enquiry was sent, on purpose.
- **Real phones.** Sizes were tested in Chromium only.
- **Speed (Lighthouse)** was not measured again. No script, font or picture was added.

## Decisions worth knowing

- **MS vs SS address.** `/blog/perforated-sheets-ms-vs-ss-applications` compares MS and GI, in both languages. The address stays, so its history in Google is kept. Title and heading say MS and GI, and the opening says stainless steel is on request.
- **Chain link video.** The clip shows rolls of different heights. Mesh size cannot be read in it, so the title does not promise it.
- **Siyaganj hours.** Only our own hours are stated as fact. The guide says we know of no official time for the whole market.
- **12 m and 40 ft** are separate columns with two decimals, because with one decimal 6 mm looks the same in both.
- **Pigeon net.** The page says we sell the net and do not fit it.
