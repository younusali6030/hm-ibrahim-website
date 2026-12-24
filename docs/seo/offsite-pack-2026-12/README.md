# Off-site pack, December 2026

Everything outside the website that decides whether Google Maps and AI assistants name the shop. Nothing here has been
posted. Each step needs the owner's login. The website part was released on 24 December 2026, so the links work.

| File | Use |
|---|---|
| `1-google-products.csv` | 54 products for Google Business Profile: name, text, link, photo |
| `2-indiamart-products.csv` | The same 54 for IndiaMART: name, rate, specifications, text, photo |
| `photos/` | 53 square photos (JPG) named after each product. Copies of the website's photos, kept on this computer only, not in git. Copy the folder to your phone |
| `3-profile-texts.md` | Descriptions, categories, posts and the review message, ready to paste |
| `4-request-indexing.md` | Pages to request in Google Search Console, ten a day |
| `5-monthly-checklist.md` | What to do every month, and how to measure it |
| `ai-answers-log.csv` | Record of what AI assistants answer when asked about these products in Indore |

Open the CSV files in Excel, Numbers or Google Sheets.

## Step 0. Please confirm

The price list shows the rates on one page, and Google and AI assistants repeat them, so these are worth a minute.

| Check | Why |
|---|---|
| GI weldmesh ₹55–75, MS weldmesh ₹50–70, crimp mesh ₹50–75, MS wiremesh ₹50–70, GI wiremesh ₹55–75, PVC weldmesh ₹80–150: is **per sq m** the right unit? | The weight changes a lot with the wire. A 25 x 25 mm weldmesh in 2.5 mm wire weighs about 2.8 kg per sq m |
| GI pipe ₹85–180 **per metre**: every size, or only the small ones? | A 1/2 inch medium pipe weighs about 1.2 kg per metre, a 2 inch one about 5 kg |
| Do the published rates include GST? | The site does not say. Buyers and AI assistants will ask |
| Rates for MS holepass, expanded metal, plastic square mesh and the D-handle shovel | None on file, so these four show "Ask for the rate" |
| Do your customers say **belcha** (बेलचा) for a shovel and **girder** (गर्डर) for a joist or I-beam? | The new guide to hardware names uses belcha; the Hindi page on angles and channels uses गर्डर |
| Cutting discs: is the hole 22 mm on the 100 mm (4 inch) disc too? | The site says 22 mm for all. 100 mm discs usually have a 16 mm hole |

Change a rate in `content/prices.json` (or in the price sheet once it is connected). Pages, price list and `llms.txt`
follow at the next build. In `2-indiamart-products.csv` the seven rates in the first two rows are left empty until then.

## Step 1. First, now that the website is live

1. Search Console, Sitemaps: submit `https://www.hmibrahim.net/sitemap.xml` again.
2. Search Console, URL Inspection, "Request indexing": day 1 of `4-request-indexing.md`.
3. Bing and the other IndexNow engines: `node scripts/indexnow.mjs --since 2026-12-24` lists the pages, `--send` sends them.

## Step 2. Google Business Profile

The shop is on the map for wire mesh and steel jali, and missing for chain link fencing, fencing and pigeon net (21 Dec).

1. Add the category "Fence supply store". See `3-profile-texts.md`.
2. Add the 20 products marked **A** in `1-google-products.csv`, then B, then C. Leave the price empty: Google shows a price
   without its unit, and "₹75" without "per kg" misleads.
3. Add the first two posts.
4. Contact: if the profile offers "Chat", add WhatsApp (`https://wa.me/919826053563`). Google offers it only in some
   regions.

**Questions and answers are gone.** The October notes asked you to post Q&A. Google switched that section off in India and
is replacing it with "Ask", which answers from the profile, the reviews and the website. So the products, the
description and the reviews now do that work.

## Step 3. Correct the wrong listings

| Where | What is wrong | Do |
|---|---|---|
| Justdial, Siyaganj listing | "Established in the year 2018" | Change to **1939** |
| Justdial, "H M Ibrahim And Company in Lohamandi" | A second listing | If it is your warehouse, keep it and correct name, phone and hours. If not, ask Justdial to close it |
| IndiaMART | Two accounts: `/hmohad-husain-hm-ibrahim/` and `/mohhusain-haji-hm-ibrahim-and-company/` | Keep one (the website links to the second) and ask IndiaMART to close or merge the other |
| Facebook | "H. M. Ibrahim & Company" (`chottemullaji`) | Tell us if it is yours. If so it goes into the website's business data |
| YouTube | "HM IBRAHIM" (`@HMIBRAHIM-m1z`) | Same question. If yours, put the shop's reels there with the product name in each title |

Use one name everywhere: **HM Ibrahim & Co**. Same address, phone +91 98260 53563, hours Monday to Saturday 10 am to 8 pm.

## Step 4. Directories, in this order

On 24 December we ran six searches of the kind an AI assistant runs, through one AI search tool. The shop never came up,
even when its own name was in the question. These sites did:

| Directory | Seen in | Do |
|---|---|---|
| IndiaMART | 6 of 6 | Fill the one account with `2-indiamart-products.csv`, group order as listed |
| TradeIndia | 5 of 6 | Update the existing listing with the text in `3-profile-texts.md` and the first ten products |
| Aajjo | 4 of 6 | New free listing, same text, first ten products |
| ExportersIndia | 3 of 6 | New free listing, same text, first ten products |

IndiaMART's own advice: square photo, at least 500 x 500, white background; more than five specifications per product; no
phone, address or email in the product text. The file follows it, except that 15 products have fewer than six
specifications on file. The last column says which. Add the size or weight from the shelf.

## Step 5. Bing, Copilot and Apple

1. Bing Places (bing.com/forbusiness): choose the import from Google Business Profile, **after** step 2, because Bing copies
   whatever Google shows.
2. Bing Webmaster Tools: add the site by importing it from Search Console, then submit the sitemap.
3. Apple Business Connect: claim the shop for Apple Maps and Siri.

## Step 6. Reviews

671 reviews at 4.9 is the shop's strongest asset, and Google and AI assistants read what they say. Ask every happy
buyer to **name what they bought**. The message is in `3-profile-texts.md`. Never offer anything for a review.

## Step 7. Two links worth asking for

- **Tata Wiron:** ask your area contact to list the shop as a dealer on Tata's own website.
- **Trade associations** in Indore that you belong to: ask for a member page with the website address.

Do not buy links or use a directory submission service.

## Photos still needed

MS I-beams (only a drawing on file), MS channels, MS and GI pipes, clutch wire, and a full roll of GI and MS wiremesh. One
clear daylight photo each, plain background.

## Sources

Read on 24 Dec 2026: [Google, photo rules](https://support.google.com/business/answer/6103862?hl=en);
[Google, posts](https://support.google.com/business/answer/7342169?hl=en);
[Google, chat on the profile](https://support.google.com/business/answer/15013580);
[Search Engine Roundtable, Q&A off in India](https://www.seroundtable.com/google-business-profiles-q-a-india-38005.html) and
[Q&A replaced by Ask](https://www.seroundtable.com/google-maps-qa-feature-ask-40594.html);
[IndiaMART, product score](https://help.indiamart.com/?p=28934),
[product rules](https://help.indiamart.com/knowledge-base/product-addition-guidelines) and
[photos](https://help.indiamart.com/knowledge-base/add-product-images);
[IndexNow](https://www.indexnow.org/documentation);
[Zoho, product text limit of 1,000 characters](https://www.zoho.com/publish/google-business-profile-guide/products-and-services/).
The 58-character limit for a Google product name is a common figure we could not confirm on Google's own pages; every name
here is 47 characters or less.
