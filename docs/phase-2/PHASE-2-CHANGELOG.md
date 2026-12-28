# Phase 2: what changed in the code

Compared with the end of Phase 1 (`refs/checkpoints/phase-1-price-fixes`). Released on 28 December 2026.

- **Dependencies**: none added, none removed.
- **Infrastructure**: none changed. No new service, no new environment variable, no change to Vercel. Redis is used for locks and limits only if it was configured already.
- **Hosting**: pages stay static. The server runs only when a form is sent, as before.
- **Addresses**: 266 pages before and after. No title, description, heading 1, canonical or language link changed.

## New files

| File | Why |
|---|---|
| `components/calc/CalcAsk.tsx` | WhatsApp and quotation buttons under every calculator |
| `components/calc/GuideAsk.tsx` | "Ask before you come" and "Which one do you need?" inside two guides |
| `components/conversion/PageAsk.tsx` | Tells the header and phone bar what a page is about |
| `components/product/AlsoNeed.tsx` | "You may also need" |
| `components/product/AskCard.tsx` | Size, brand and quantity choices with a ready message |
| `components/product/Ordering.tsx` | Small lots, bulk, delivery, payment, from facts already on the site |
| `components/quote/AddToQuote.tsx` | "Add to quotation" button |
| `components/quote/QuoteDrawer.tsx` | The quotation window |
| `components/quote/QuoteHost.tsx` | Loads the window only when needed |
| `components/quote/QuoteLines.tsx` | Edit, remove, quantity and unit |
| `components/quote/open.ts` | Opens it from anywhere |
| `components/quote/quote-list.css` | Styles |
| `components/trust/ShopProof.tsx` | Google rating with a link, beside decisions |
| `content/enquirySpecs.ts` | Which choices each product offers. Edit here |
| `content/productMedia.ts` | Photo helpers split from the catalogue data |
| `content/productNames.ts` | Short list of names and units for the browser |
| `content/relatedProducts.ts` | Suggestions for all 54 products. Edit here |
| `docs/lead-sheet/leads-setup.gs` | "HM Leads" menu for the enquiry sheet |
| `lib/enquiryFields.ts` | Turns product data into choices |
| `lib/quoteLead.ts` | Reads and checks the form on the server; reference |
| `lib/quoteList.ts` | The quotation list on the visitor’s phone |
| `lib/safeCell.ts` | Text that cannot run as a formula |
| `lib/searchEvents.ts` | Search events without the words |
| `lib/submissionLock.ts` | Two taps, one enquiry |
| `lib/whatsapp.ts` | WhatsApp addresses in one place |
| `tests/analytics.test.mjs` | Tests |
| `tests/enquiry.test.mjs` | Tests |
| `tests/leadsSetup.test.mjs` | Tests |
| `tests/quoteLead.test.mjs` | Tests |
| `tests/quoteList.test.mjs` | Tests |
| `tests/relatedProducts.test.mjs` | Tests |

## Changed files

| File | Why |
|---|---|
| `app/[lang]/blog/[slug]/page.tsx` | Header and phone bar ask about the guide being read; product list and video are measured |
| `app/[lang]/brands/BrandVideo.tsx` | Video measured |
| `app/[lang]/brands/[slug]/page.tsx` | Contact buttons know the brand; rating line |
| `app/[lang]/categories/[category]/page.tsx` | Contact buttons know the range; wholesale link at the end |
| `app/[lang]/contact/QuoteForm.tsx` | Several products, optional PIN, business and customer type, safe retries, clearer errors |
| `app/[lang]/contact/QuoteFormWrapper.tsx` | Passes range and brand names |
| `app/[lang]/contact/actions.ts` | Checks, one record per submission, one reference |
| `app/[lang]/contact/page.tsx` | Range and brand names, so the catalogue stays out of the browser |
| `app/[lang]/contact/quote.css` | Styles of the form |
| `app/[lang]/contact/success/QuoteSuccessContent.tsx` | Shows the whole list and the reference |
| `app/[lang]/indore/[slug]/page.tsx` | Contact buttons know the topic |
| `app/[lang]/layout.tsx` | Holds the quotation window |
| `app/[lang]/not-found.tsx` | No longer loads the catalogue in the browser |
| `app/[lang]/privacy/page.tsx` | Says what the quotation list, first visit and optional fields store |
| `app/[lang]/products/ProductsIndex.tsx` | Search measured without the words |
| `app/[lang]/products/[slug]/page.tsx` | Size choices, suggestions, ordering answers, rating line |
| `components/GoogleAnalytics.tsx` | Page views sent by the site itself, once each |
| `components/MobileStickyCTA.tsx` | Call Now, WhatsApp, Get Quote with the number of products |
| `components/ProductImageGallery.tsx` | Photo swipes and videos measured |
| `components/ProductSeoContent.tsx` | "Ordering, delivery and payment" first under "Before you buy" |
| `components/blog/BarCalculator.tsx` | Result can go into the quotation |
| `components/calc/Calculators.tsx` | Fence, cover block, net and wire results become quotation lines, marked as estimates |
| `components/calc/calc.css` | Their styles |
| `components/calc/index.tsx` | Places them in a guide |
| `components/catalog/PrintCatalogButton.tsx` | Measured |
| `components/conversion/ClickTracker.tsx` | All link clicks in one place; hides the WhatsApp text from Google |
| `components/find/FindDialog.tsx` | Search measured without the words |
| `components/home/ReelsSection.tsx` | Videos measured |
| `components/indore/IndoreReels.tsx` | Videos measured |
| `components/layout/Footer.tsx` | No longer loads the catalogue in the browser |
| `components/layout/Navbar.tsx` | Quotation button with count; catalogue no longer loaded |
| `components/product/ContextQuoteLinks.tsx` | "Add to quotation" at the end of a product page |
| `components/product/ProductDetailClient.tsx` | Uses the new card |
| `components/product/product.css` | Styles |
| `components/site/ClosingBand.tsx` | Optional wholesale link |
| `components/site/site.css` | Rating line |
| `components/video/WatchPlayer.tsx` | Videos measured |
| `components/visit/VisitUs.tsx` | Map address shared with the guide block |
| `content/blog/posts-hi/siyaganj-market-guide-buying-iron-hardware-indore.md` | A marker for the question block; the text is unchanged |
| `content/blog/posts-hi/welded-wire-mesh-vs-chain-link.md` | A marker for the question block; the text is unchanged |
| `content/blog/posts/siyaganj-market-guide-buying-iron-hardware-indore.md` | A marker for the question block; the text is unchanged |
| `content/blog/posts/welded-wire-mesh-vs-chain-link.md` | A marker for the question block; the text is unchanged |
| `content/hi/names.ts` | Range names for the footer |
| `content/products.ts` | Same data; helpers moved out |
| `lib/analytics.ts` | All events, with a list of what may be sent |
| `lib/askChoices.ts` | Units and size groups |
| `lib/attribution.ts` | Channel, UTM values, first and last visit |
| `lib/consent.ts` | One place that reads the cookie choice |
| `lib/enquiry.ts` | One description of a product enquiry for WhatsApp, list, form and sheet |
| `lib/enquiryStore.ts` | What the current page is about |
| `lib/i18n.tsx` | Compact language switch, measured |
| `lib/quote-notification.ts` | New fields in the email |
| `lib/quote-sheet.ts` | New columns when the sheet has them; formulas made harmless |
| `lib/quoteValidation.ts` | Phone, PIN and customer type checks |
| `lib/rateLimit.ts` | Shares its Redis settings |
| `lib/utils.ts` | Uses lib/whatsapp.ts |
| `tests/askChoices.test.mjs` | Tests |
| `tests/attribution.test.mjs` | Tests |
| `tests/liveAudit.test.mjs` | Tests |
| `tests/quoteValidation.test.mjs` | Tests |
| `tsconfig.json` | Allows .ts in imports, so the tests run without a build step |

`content/lastmod.json` and `public/llms.txt` are refreshed by the build.

## Event names kept

`click_whatsapp`, `click_call`, `click_directions`, `click_quote_cta`, `quote_request` and `contact_submit` keep their names, because renaming them would cut the older reports in two. In the Phase 2 brief they are called `whatsapp_click`, `call_click` and `directions_click`. `generate_lead` is new beside `quote_request` and is the one to count.
