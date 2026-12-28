# Tests

On this computer, 27 December 2026, on a production build. The Google Sheet, email and every outside address were replaced by stand-ins: no real enquiry, message, call or row was made.

| Check | Result |
|---|---|
| Unit tests | 241 of 241 passed |
| Types, lint | 0 errors. 9 lint warnings, all older |
| Crawl of the whole site | 266 of 266 pages answer 200. Same addresses, titles, descriptions, heading 1, canonicals and language links as before Phase 2. No broken link, no orphan page, no schema error, depth 2 |
| Screen sizes 320, 360, 390, 430, 768, 1024, 1440, 1920 | 29 pages, both languages, 464 views: no sideways scroll, cut text, error, small button on the new parts, or phone bar over a footer link |
| Every product, both languages | 108 of 108: the choice and quantity reach the message, the number is right, the product goes into the quotation, suggestions, rating and wholesale link are there |
| Quotation from product to confirmation | 12 of 12: window, keyboard, two products, form error, failed save keeps the list, retry keeps the reference, two taps give one row, a lost answer gives one row, foreign number, one `generate_lead` |
| Events | Every event but one seen in the browser. No name, phone, message or search word in any of them. `contact_submit` was not triggered by itself; it shares its code with `quote_request` |
| WhatsApp text hidden from other scripts | Passed: they see the number only, WhatsApp still gets the message |
| Reload of the confirmation page | No second lead |
| Storage switched off in the browser | Pages and form work; the list lasts for the page |
| Analytics blocked | Everything works. All tests ran like this |
| Accessibility, axe, WCAG 2 A and AA | 0 problems on 9 views: product, Hindi product, guide, brand, privacy, home, quotation window, form with errors, confirmation |
| Lead script | 8 of 8 tests against a stand-in for Google Sheets |

## Browsers

| Browser | What was done |
|---|---|
| Chromium | All of the above |
| Safari on iPhone (iOS 27.2 simulator) | By hand in Hindi: product page, cookie box, phone bar against Safari's own bar, choosing a size, adding, quotation window, form page |
| Firefox | **Not tested**: not installed on this computer |
| Safari on Mac, real Android phones | **Not tested** |

## Found and corrected

- Other scripts on the page could read the text inside WhatsApp links. It is now hidden from them.
- The photo event carried a value its own filter dropped.
- The form did not report a start when someone typed straight into it, so the completion rate would have been wrong.
- The page footer loaded the whole catalogue in the browser on every page.
- The ordering answers were hard to read on phones.
- Three quotation checks failed once, when two test programs shared one stand-in sheet and its limit. Alone, all pass.

## Not verified

- The lead script inside real Google Sheets. Try the practice sheet first.
- Real email delivery, the real sheet and the real GA4 property with the new fields. Check with one agreed enquiry after the release.
- A screen reader by ear.
- Speed for real visitors. Only Google's field data can show that, some weeks after the release.
