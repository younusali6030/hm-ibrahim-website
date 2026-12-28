# Google Analytics 4: what to set up

You need the Editor role on the property. Google Tag Manager is not needed: the site talks to GA4 directly, and adding GTM would count everything twice.

## 1. Stop personal details from links (do this first)

1. **Admin > Data collection and modification > Data streams**, open the website stream.
2. **Redact data**: switch on email redaction and URL query parameter redaction, and add the parameters `text`, `q`, `name`, `phone`, `email`.
3. **Enhanced measurement**, gear icon: switch off **Outbound clicks** and **Form interactions**. The site sends its own, cleaner events for these. Switch off **Scrolls** and **Video engagement** as well, so nothing is counted twice.
4. Leave **Page changes based on browser history events** off (under Page views, advanced settings). The site sends one page view for each page itself.

The website also hides the message part of WhatsApp links from Google's script. The two together cover links in old browser tabs too.

## 2. Key events

**Admin > Data display > Events**. Mark with the star:

- `generate_lead`: the one that matters. Website enquiry saved.
- `click_whatsapp` and `click_call`: contact intent. Keep them apart from leads in every report.

Do not mark `quote_request` or `contact_submit`. They are the older names of the same moment and would double the count. An event appears in the list after it has happened once, and a new key event can take a day to show in reports. It does not change past data.

## 3. Custom dimensions

**Admin > Data display > Custom definitions > Create custom dimension**, scope **Event**. Standard GA4 allows 50.

| Dimension name | Event parameter |
|---|---|
| Placement | `source` |
| Page language | `language` |
| Page type | `page_type` |
| Specification | `spec_name` |
| Specification value | `spec_value` |
| Quantity range | `quantity_range` |
| Calculator | `calculator_type` |
| Enquiry channel | `traffic_channel` |
| First channel | `first_channel` |
| Enquiry landing page | `landing_page` |
| Customer type | `customer_type` |
| Lead type | `lead_type` |
| Error type | `error_type` |
| Question opened | `faq_id` |
| Video | `video_id` |

And one custom metric: **Products in the enquiry**, `item_count`, standard unit.

`item_id` is a normal event parameter here, not part of a shop order. To report by product, add a dimension **Product** with the parameter `item_id`.

## 4. See it work: DebugView

1. Open the live site, press Allow in the cookie box, and in the browser console type `localStorage.setItem("hm-analytics-debug","1")`. Reload.
2. **Admin > Data display > DebugView** shows your clicks within seconds. The console prints each event too, marked `[analytics]`.
3. When done: `localStorage.removeItem("hm-analytics-debug")`.

Test events carry `traffic_type = internal`. Under **Admin > Data collection and modification > Data filters** set the filter "Internal Traffic" to Active so they stay out of the reports. Copies of the site on other addresses send nothing.

Do not submit the form on the live site as a test: it saves a real row.

## 5. Funnel

**Explore > Funnel exploration**, open funnel, with these steps:

1. `view_item`
2. `specification_select` or `calculator_use`
3. `quote_add_item` or `click_whatsapp` or `click_call`
4. `quote_submit_attempt`
5. `generate_lead`

Break down by **Device category** or **Page language**. Most customers contact the shop at step 3 by WhatsApp or phone and never reach step 5. That is not a loss.

## 6. Product report

**Explore > Free form**. Rows: Product. Columns: Event name. Values: Event count. Filter event names to `view_item`, `specification_select`, `quote_add_item`, `click_whatsapp`, `generate_lead`. A product with many views and few contacts needs a look at its page or its rate.

`generate_lead` carries the first product of the list only. The full list is in the enquiry sheet.

## 7. Channel report

**Reports > Acquisition > Traffic acquisition**, key event `generate_lead`. For the shop's own channels (Business Profile, Instagram) use the dimension Enquiry channel, or the enquiry sheet's Reports tab, which also shows the order value.

## 8. Links that say where the visitor came from

Put these addresses in the profiles yourself. Use small letters only, always the same words.

| Where | Address |
|---|---|
| Google Business Profile, website | `https://www.hmibrahim.net/?utm_source=google&utm_medium=business_profile&utm_campaign=gbp_website` |
| Google Business Profile, posts | `https://www.hmibrahim.net/products?utm_source=google&utm_medium=business_profile&utm_campaign=gbp_post` |
| Instagram bio | `https://www.hmibrahim.net/?utm_source=instagram&utm_medium=social&utm_campaign=ig_bio` |
| Instagram stories | `https://www.hmibrahim.net/products?utm_source=instagram&utm_medium=social&utm_campaign=ig_story` |
| Facebook page | `https://www.hmibrahim.net/?utm_source=facebook&utm_medium=social&utm_campaign=fb_page` |
| WhatsApp catalogue or status | `https://www.hmibrahim.net/products?utm_source=whatsapp&utm_medium=chat&utm_campaign=wa_catalogue` |
| QR code in the shop | `https://www.hmibrahim.net/products?utm_source=qr&utm_medium=print&utm_campaign=shop_counter` |

Never put UTM values on links inside the website: they would overwrite the real source.
