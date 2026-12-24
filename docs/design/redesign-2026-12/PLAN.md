# Redesign plan, December 2026

Status: draft for the owner's approval. No site code has changed.
Mockup: `mockup.html` in this folder, second version. The owner found the first, all-light version plain and asked for a mix of dark and light.

## What it is for

The owner's brief: a customer is looking for **trust, the right rate and the correct product**. Every screen has to help with at least one of these. Anything that helps with none is removed or moved lower.

| The customer asks | Today | After |
|---|---|---|
| Is this the correct product? | Search is only on the products page. Sizes are hard to read. No size choice on the product page. | Search on the first screen, using the words people say (sariya, kala taar, jali). Local names beside product names. Size and quantity chosen on the product page. |
| Is the rate right? | 50 of 53 products have a rate range on file, but it only shows after opening the product. No date. Two pages disagree on TMT. | Rate on the home page and in every list. One source for each rate, with the date it was last checked. |
| Can I trust them? | Rating, dealership and people are spread out. The shopfront photo is far down the home page. | Google rating, since 1939, Tata Wiron and the real shopfront come first. The names of the people who answer are shown. |

## Corrections to the first review

Reading the code changed four points from the first analysis:

- **Unreadable sizes:** the cause is a decorative "stencil" effect that cuts two gaps through each character (`.stencil-tag` in `globals.css`), not the font.
- **19 videos:** the page contains 19 video players, but they do not all download. Files load only when needed. Page length is the real problem.
- **About page blank for 5 to 7 seconds:** the code has a fade-in of about 1.5 seconds. The longer delay may have come from the test browser. Measure before treating it as a fault.
- **Sticky bar over the quote form:** it already hides while someone is typing. It is still unnecessary on that page.

## Fix first: the rate conflict

Seen on the live site on 21 December 2026:

- `/products/tmt-bars` says ₹52–62 per kg (the shop's own range).
- `/indore/tmt-bars` says ₹55–72 per kg (a market estimate for branded Fe 500D, 2 December).

The two figures measure different things, but a buyer sees one shop giving two rates. Putting rates on the home page makes this more visible, so it has to be settled before that goes live.

## Design direction

- **Dark and light by job:** dark steel where the shop is shown (header, hero, mesh tool, product title, contact). Light where people compare and fill in (rates, ranges, product lists, specifications, forms).
- **The join:** a perforated-sheet pattern where a light section meets a dark one, taken from the shop's own material. Used once or twice a page.
- **Photos first:** the shop's own people and stock, shown large. The nine ranges are picture tiles, not text cards.
- **Signature:** the mesh tool. The buyer picks an opening (15 to 150 mm, the sizes on the GI weldmesh page) and sees it to scale beside a ₹10 coin.
- **CM and Border:** half the screen each, in the red and blue of their own labels.
- **Type:** Big Shoulders in capitals for headings and rates. Source Sans for everything else. No stencil effect.
- **Orange:** the main action, the current choice, and the panels that carry rates or the address.
- **Motion:** one short silent clip of razor coil, playing only while on screen, and the mesh tool's response to a tap. Both respect the phone's reduced-motion setting. No fade-in on scroll.

This changes two rules in `docs/design/SYSTEM.md`: dark steel as the one surface, and "Prices are never shown". The second is already out of date, because product pages show ranges.

## Screens

**Home.** Headline, search and trust facts beside a photo from the godown; rate board; nine ranges; mesh tool; CM and Border; reviews; shopfront with address and names; how to get a rate. The live page also has guides, videos, "often asked" links and FAQs. They are not in the mockup. They stay, shortened, near the end, because they bring in search traffic. The six-video "Everything a build needs" section goes, as it repeats the ranges.

**Products.** Search and range filters stay at the top. Each product shows a large photo, name, local name, size and rate. Four across on desktop, two on phone.

**Product.** Photo, local name, rate, size, quantity, then "Ask on WhatsApp" or "Request a call back". The message is written from what the buyer chose. Similar products are listed below so a wrong pick is easy to correct. On phone, one bottom bar replaces the stack of buttons.

**Quote.** The chosen product, size and quantity carry over. Name and mobile number are the only required fields.

**Other pages** (ranges, brands, Indore, blog, videos, about, services) take the new colours, type, header and footer. Their content and layout stay.

## Phases

Each phase can go live by itself.

| Phase | Work | Done when |
|---|---|---|
| 0. Safe base | Start from the live code (`d8bb948`). Decide what to keep from the uncommitted TASK-034 changes in `HM`. Move the project out of the iCloud-synced Desktop. | Clean branch; type check, lint, tests and build pass |
| 1. Rates and readability | Settle the TMT conflict. One rate source with a date. Rates in lists. Remove the stencil effect. | No product shows two different rates; every size is readable at 390 px |
| 2. New look | Colours, type, header, footer, bottom bar and buttons on all pages, EN and HI | Accessibility check has 0 violations at 390 and 1440 |
| 3. Main journey | Home, products, product and quote screens as in the mockup | Buyer can go from search to a filled-in request, in both languages; quote delivery still works |
| 4. Remaining pages | Ranges, brands, Indore, blog, videos, about, services | Every page type checked at 360, 390, 768, 1024 and 1440 |
| 5. Check and release | Lighthouse three times against the current site, smoke tests, owner review on a preview link | No score falls by more than 5 points; owner approves |

Tasks will be added to the register, from TASK-036, once this plan is approved.

## Page length targets

Mockup figures leave out the guides, videos and FAQs that home will keep, so its targets allow room for them.

| Page | Live site | Mockup | Target |
|---|---|---|---|
| Home, desktop | about 11,600 px | 5,020 px | under 7,000 px |
| Home, phone | about 7,900 px | 6,836 px | under 7,900 px |
| Products, desktop | about 11,800 px | 7,600 px | under 8,000 px |
| Products, phone | about 9,900 px | 8,786 px | under 9,000 px |

The first version set shorter targets for products. Large photos make the lists longer; search and filters stay in reach to make up for it.

## Risks

- **Search traffic.** Page addresses, titles, descriptions, structured data and links between pages stay. Watch Search Console for four weeks after release.
- **Old rates.** A visible rate that is out of date costs more trust than none. If a rate is older than an agreed limit, the site should show "Ask for the rate" instead.
- **Rates in lists.** Competitors can see them too. They are already public on the product pages.
- **Lost enquiries.** The way requests are sent and stored does not change. Only the form's appearance and pre-filled text do.
- **Speed.** Larger photos and a clip can slow the first load on a phone. Serve them in the right size, load the clip only when it comes on screen, and hold to the Lighthouse limit in phase 5.
- **iCloud.** It has already removed some project files from the disk and created duplicate " 2" files.

## Not included

Online payment, stock levels, customer accounts, exact prices, and a multi-item list. The multi-item list is a good next step for contractors after this release.

## Needed from the owner

1. **Photos of people:** is the person in the hero happy to be the face of the home page? The mockup uses a still from the weldmesh reel; a proper photo at the same spot would be sharper.
2. **TMT rate:** which range is right for the shop?
3. **Rate dates:** when were the ranges last checked, and who will update them, how often?
4. **People:** is it right to say Akbar Ali and Shoeb Ali will call the customer back?
5. **Missing rates:** MS Holepass, Expanded Metal Mesh and Plastic Square Mesh have none. Add them, or leave "Ask for the rate"?

## Limits of the mockup

English only, with no language switch. "Last checked" is a placeholder. The hero photo is a still from a phone video. WhatsApp, call and directions buttons do nothing. Wire thickness in the mesh tool is illustrative. Checked at 360, 390, 600, 816, 1024, 1440 and 1920 px for sideways scrolling, and at 390 and 1440 px for page errors and the size-to-quote journey. Hindi, accessibility and speed have not been tested.
