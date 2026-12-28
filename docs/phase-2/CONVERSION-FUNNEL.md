# The customer's way to an order

| Step | On the site | What is recorded | Where |
|---|---|---|---|
| 1. Google, Maps, Instagram, a shared link | The visitor arrives | Channel, UTM values, landing page. First visit kept separately | GA4; the visitor's browser |
| 2. Landing page | Any of 266 pages, English or Hindi | `page_view` | GA4 |
| 3. Finding the product | Search, ranges, lists, guides, "You may also need" | `product_search`, `search_no_results`, `view_item_list`, `select_item`, `related_product_click`, `view_item` | GA4 |
| 4. Choosing the size | Buttons on the product page, or a calculator | `specification_select`, `calculator_use`, `calculator_to_quote` | GA4 |
| 5. Contact | WhatsApp, phone, directions, or the quotation list and form | `click_whatsapp`, `click_call`, `click_directions`, `quote_add_item`, `quote_submit_attempt` | GA4 |
| 6. Enquiry received | The server has saved it | `generate_lead`, and one row with a reference such as HM-261228-4F7KQ | GA4 and the enquiry sheet |
| 7. Qualified lead | Someone in the shop has spoken to the customer | Status "Qualified" or later | Enquiry sheet only |
| 8. Quotation | Rate given | Quotation amount, status "Quotation sent" | Enquiry sheet only |
| 9. Order | Order confirmed | Order value, status "Order confirmed" | Enquiry sheet only |

## What a number does not say

- A WhatsApp click is not a message, and a click on the phone number is not a call. The site cannot see WhatsApp chats or phone calls. The shop types those enquiries in with **HM Leads > Add an enquiry**.
- A submit attempt is not an enquiry. Only `generate_lead` is, and it is sent after the server says the enquiry is saved.
- GA4 counts only part of the visitors, because many refuse cookies. Without permission Google gets cookie-free pings, which most reports leave out. The enquiry sheet is complete for website forms. For the number of enquiries, trust the sheet.

## First and last source

The channel of this visit and of the first visit (kept 90 days, only when the visitor allowed cookies) are both written to the sheet: `channel` and `first channel`. Moving from page to page inside the site never changes them. A visit the site cannot place is "unknown", never a guess.

## The review targets, and how to work them out

These are targets to compare with, not promises. Take at least four full weeks after the release before judging.

| Measure | Target | Formula | Source |
|---|---|---|---|
| WhatsApp click rate | 3 to 5% | sessions with `click_whatsapp` ÷ all sessions | GA4 exploration |
| Quotation completion | 50% or more | sessions with `generate_lead` ÷ sessions with `quote_start` | GA4 funnel |
| Product page to enquiry | 3 to 5% | sessions with `view_item` and then `click_whatsapp`, `click_call` or `generate_lead` ÷ sessions with `view_item` | GA4 funnel |
| Events that work | 100% | events seen in the test ÷ events in ANALYTICS-EVENTS.csv | `TEST-REPORT.md`, repeat in DebugView after the release |
| Website enquiries recorded | 100% | rows with method "Website" ÷ quote emails received in the same days | Enquiry sheet and mailbox |
| Qualified lead rate | 50% or more | qualified ÷ enquiries, without "Invalid or spam" | Reports tab |
| Broken enquiry controls | 0 | buttons and forms that failed in the browser test | `TEST-REPORT.md` |
| Double enquiries from retries | 0 | rows sharing one reference | Enquiry sheet |

Baselines: `click_whatsapp`, `click_call` and `quote_request` were already reported before Phase 2, so older weeks can be compared. The other events have no past figures. Write the first four weeks down as their baseline.
