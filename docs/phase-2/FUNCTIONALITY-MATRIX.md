# What existed, what was missing, what was done

| Feature | Before | What was missing | Done | Main files | Status |
|---|---|---|---|---|---|
| Analytics | GA4 with cookie consent and a few click and form events | Search, choices, list, calculators, video, scroll; protection against sending personal text | 34 events through one file, with a list of what may be sent | `lib/analytics.ts`, `ClickTracker.tsx` | Done |
| WhatsApp links | On every page, short fixed text | The size, brand and quantity chosen | Message written from the choices, in the page's language | `AskCard.tsx`, `lib/enquiry.ts` | Done |
| Product choices | Sizes as text, some buttons | Thickness, height, length, wire, "not sure" for all products | Choices for all 54 products from the product data | `content/enquirySpecs.ts` | Done |
| Phone bar | Call, WhatsApp, Quote | Knows the page and the list; stays out of the way | Same three buttons, with the number of products; hides at the card, the form and the keyboard | `MobileStickyCTA.tsx` | Done |
| Quotation | One product per form | Several products, editing, coming back later | List kept 30 days on the phone, window, form, WhatsApp | `components/quote/`, `lib/quoteList.ts` | Done |
| Form on the server | Email and sheet row, limit on repeats | Double rows after a retry, PIN, business, customer type, source | One submission, one row, one reference | `actions.ts`, `lib/quoteLead.ts`, `lib/submissionLock.ts` | Done |
| Product pages | Specifications, FAQ, reviews | Ordering answers in one place, what else is needed | "Ordering, delivery and payment", "You may also need" | `Ordering.tsx`, `AlsoNeed.tsx` | Done |
| Related products | Same range only | Things for the same job | Hand-kept list for all products | `content/relatedProducts.ts` | Done |
| Calculators | Result and a WhatsApp link | Into the quotation, editable, marked as estimate | All five | `CalcAsk.tsx` | Done |
| Guides | Links to products | A question at the moment of deciding | Siyaganj guide and weldmesh or chain link guide; header and phone bar know the guide | `GuideAsk.tsx`, `PageAsk.tsx` | Done |
| Trust | Reviews section, home page | Beside the decision | Rating with link at the product card, the form and the brand pages | `ShopProof.tsx` | Done |
| Source of a visit | Landing page and one source | Channel, UTM values, first visit | Both visits, written to the private sheet only | `lib/attribution.ts` | Done |
| Enquiry sheet | Rows only | Status, follow-up, reports, other channels | Script with menu, tested without a real sheet | `docs/lead-sheet/leads-setup.gs` | Ready; the owner installs it |
| Speed | See the private report | No loss allowed | Catalogue taken out of the browser's scripts | `content/productMedia.ts`, `productNames.ts` | Done |

## Asked for, but not possible with what is on file

| Asked for | Why not | What happens instead |
|---|---|---|
| RBT wire, insulators, dori as suggestions | Not in the catalogue | Barbed wire, angles and the wires we do list |
| "Frequently bought together" | No sales figures show it | "You may also need" |
| Rope construction (6x19 and so on) as a choice | Not in the product data | The customer can write it under "More details" |
| Minimum order per product | Not on file | "Tell us how much you need" |
| GST, installation and delivery areas as promises | Not confirmed | Written as a question to ask with the rate |
| Reading WhatsApp chats and calls | The site cannot see them | The shop types them in with one form |
