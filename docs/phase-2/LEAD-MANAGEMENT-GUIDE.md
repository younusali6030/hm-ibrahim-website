# The enquiry sheet

Every enquiry from the website's form is one row in the first tab of the enquiry sheet. The script in [`docs/lead-sheet/leads-setup.gs`](../lead-sheet/leads-setup.gs) adds follow-ups, a form for WhatsApp and phone enquiries, and reports. It costs nothing and needs no other program.

The price sheet is a different file. Keep it that way: it is shared more widely, and enquiries hold customers' names and numbers. The script refuses to run in the price sheet.

## Try it first

1. Make a new, empty Google Sheet. **Extensions > Apps Script**, delete what is there, paste the whole script, save, and reload the sheet.
2. **HM Leads > Make a practice sheet with made-up enquiries**. Google asks for permission the first time.
3. A separate file opens with 24 invented enquiries. Try the dropdowns and the reports there.

## Set up the real sheet

1. Choose a quiet moment. **File > Make a copy** of the enquiry sheet, as your own backup.
2. In the real sheet: **Extensions > Apps Script**, paste the script, save, reload.
3. **HM Leads > Set up this sheet (one time)**. It makes a backup tab, then adds the missing columns at the right end. It changes no enquiry, and running it twice does no harm.
4. In the new **Lists** tab, type your salespeople in column A and correct the lost reasons in column B.

The website fills the new columns from then on by itself. Before the setup it writes the same rows as always, and puts a PIN code or business name into "additional notes".

**Do not** rename, delete or put a tab in front of the first tab, and do not rename its headings. New columns of your own can go at the far right.

## Permissions

- Share the file only with people who answer enquiries. Never "anyone with the link".
- The website's service account needs Editor on this file. On the price sheet Viewer is enough.
- Protect the heading row: **Data > Protect sheets and ranges**, row 1, only you.

## The columns

| Filled by the website | Filled by the shop |
|---|---|
| date and time (India), name, phone number, email, customer type, business name, pin code, delivery location | status (starts as "New enquiry") |
| items/products needed with every size chosen, quantity with unit, product, delivery, needed by, additional notes, attachment | salesperson, next follow-up |
| reference, language, landing page, first landing page, channel, first channel, traffic source, utm source, medium, campaign, enquiry method | quotation amount, order value, lost reason, remarks |

Text that starts with `=`, `+`, `-` or `@` is stored as plain text, so nobody can plant a formula through the form.

## Status

| Status | When |
|---|---|
| New enquiry | Just arrived |
| Contacted | You called or wrote |
| Requirement confirmed | Product, size and quantity are clear |
| Qualified | We can supply it, and the customer means to buy |
| Quotation sent | Rate given. Fill in **quotation amount** |
| Negotiation | Talking about rate or terms |
| Follow-up required | Waiting. Fill in **next follow-up** |
| Order confirmed | Fill in **order value** |
| Lost | Choose a **lost reason** |
| Invalid or spam | Wrong number, advertising. Left out of all reports |

## Every day

1. Morning: **HM Leads > Follow-ups due**. Overdue rows are red, today's are yellow.
2. Filter status to "New enquiry". Call, then change the status and set the next follow-up.
3. Enquiries by WhatsApp, phone, Instagram or at the counter: **HM Leads > Add an enquiry**. If the number was used in the last 30 days, the form says so before it saves.
4. Evening: no row should still be "New enquiry".

Once a week: **HM Leads > Possible duplicates**, then **Update the reports**. Use the filter arrows in the heading row to see one product or one source.

A blue phone number means the number is in the list more than once. That can be a good customer, not a mistake.

## Reports

The Reports tab counts by month, method, source, product, salesperson, status and lost reason, with quotation amounts and order values. It shows only what the shop has filled in. If nobody types order values, it says ₹0. "Qualified" counts status Qualified, Quotation sent, Negotiation and Order confirmed, and any row with a quotation amount.

## For a later lead program

Each row has a unique reference and fixed headings, so another program can read the sheet as it is. On the website only `lib/quote-sheet.ts` knows about Google Sheets. A different store would replace that one file.

There is no page on the website that shows enquiries. If one is ever built, it needs a login and a check on the server.
