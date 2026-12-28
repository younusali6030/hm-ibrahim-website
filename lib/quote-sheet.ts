/**
 * Append each quote request to a Google Sheet so all submissions are stored
 * in one place (like an Excel file that keeps growing). Export to Excel from Google Sheets anytime.
 */

import { GoogleSpreadsheet } from "google-spreadsheet";
import { JWT } from "google-auth-library";
import type { QuoteSubmission } from "./quote-notification";
import { safeCell } from "./safeCell.ts";
import { CUSTOMER_TYPES } from "./quoteValidation.ts";

export const SHEET_HEADERS = [
  "date",
  "time",
  "name",
  "phone number",
  "email",
  "customer type",
  "product category",
  "items/products needed",
  "quantity",
  "delivery",
  "additional notes",
  "reference",
  // Appended after the original columns so existing rows stay aligned.
  "delivery location",
  "needed by",
  "product",
  "landing page",
  "traffic source",
  "attachment",
] as const;

/**
 * Columns docs/lead-sheet/leads-setup.gs adds to the right of the ones above. Until the owner has run that script the
 * sheet does not have them, and rows are written exactly as before, with these details in "additional notes" instead.
 */
export const LEAD_HEADERS = [
  "pin code",
  "business name",
  "language",
  "channel",
  "first channel",
  "first landing page",
  "utm source",
  "utm medium",
  "utm campaign",
  "enquiry method",
  "status",
] as const;
/** Columns the shop fills in. The website never writes to them. */
export const SHOP_HEADERS = ["salesperson", "next follow-up", "quotation amount", "order value", "lost reason", "remarks"] as const;

function getNormalizedPrivateKey(raw: string | undefined | null): string | null {
  if (!raw) return null;

  let key = raw.trim();

  // If the key was pasted with surrounding quotes (e.g. from JSON), strip them
  if (
    (key.startsWith('"') && key.endsWith('"')) ||
    (key.startsWith("'") && key.endsWith("'"))
  ) {
    key = key.slice(1, -1);
  }

  // Convert escaped newlines (\n) to real newlines (PEM format)
  key = key.replace(/\\n/g, "\n");

  return key;
}

function formatSubmissionDate(date: Date): string {
  return date.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" });
}

function formatSubmissionTime(date: Date): string {
  return date.toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

/** One enquiry as a row. `has` tells which columns the sheet really has. Every value is made safe for a spreadsheet. */
export function submissionToRow(data: QuoteSubmission, submittedAt: Date, has: (header: string) => boolean = () => true): Record<string, string> {
  const extra: Record<(typeof LEAD_HEADERS)[number], string> = {
    "pin code": data.pin ?? "",
    "business name": data.business ?? "",
    "language": data.language ?? "",
    "channel": data.channel ?? "",
    "first channel": data.firstChannel ?? "",
    "first landing page": data.firstLanding ?? "",
    "utm source": data.utmSource ?? "",
    "utm medium": data.utmMedium ?? "",
    "utm campaign": data.utmCampaign ?? "",
    "enquiry method": "Website",
    "status": "New enquiry",
  };
  const homeless = (["pin code", "business name"] as const).filter((k) => extra[k] && !has(k)).map((k) => `${k === "pin code" ? "PIN" : "Business"}: ${extra[k]}`);
  const type = data.customerType as keyof typeof CUSTOMER_TYPES;
  const row: Record<string, string> = {
    "date": formatSubmissionDate(submittedAt),
    "time": formatSubmissionTime(submittedAt),
    "name": data.name,
    "phone number": data.phone,
    "email": data.email,
    "customer type": has("status") ? (CUSTOMER_TYPES[type]?.[0] ?? "") : data.customerType,
    "product category": data.productCategory,
    "items/products needed": data.items,
    "quantity": data.quantity,
    "delivery": data.delivery,
    "additional notes": [data.additionalNotes, ...homeless].filter(Boolean).join(". "),
    "reference": data.reference ?? "",
    "delivery location": data.deliveryLocation ?? "",
    "needed by": data.neededBy ?? "",
    "product": data.productSlug ?? "",
    "landing page": data.landingPage ?? "",
    "traffic source": data.trafficSource ?? "",
    "attachment": data.attachment ? `${data.attachment.filename} (sent by email)` : "",
    ...Object.fromEntries(Object.entries(extra).filter(([k]) => has(k))),
  };
  return Object.fromEntries(Object.entries(row).map(([k, v]) => [k, safeCell(v)]));
}

export type AppendQuoteToSheetResult =
  | { success: true }
  | { success: false; error: string; /** Sheet env is not set: nothing was attempted. */ notConfigured?: boolean };

const NOT_CONFIGURED = "Google Sheet not configured (missing GOOGLE_SHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, or GOOGLE_PRIVATE_KEY).";

/** The part of a worksheet this file uses. Tests hand in one of their own. */
export type LeadSheet = {
  rowCount: number;
  headerValues: string[];
  loadHeaderRow(): Promise<void>;
  setHeaderRow(h: string[]): Promise<unknown>;
  addRow(row: Record<string, string>): Promise<unknown>;
  getRows(o: { offset: number; limit: number }): Promise<{ get(h: string): unknown }[]>;
};

async function openSheet(): Promise<LeadSheet | null> {
  const sheetId = process.env.GOOGLE_SHEET_ID;
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const key = getNormalizedPrivateKey(process.env.GOOGLE_PRIVATE_KEY);
  if (!sheetId || !email || !key) return null;
  const doc = new GoogleSpreadsheet(sheetId, new JWT({ email, key, scopes: ["https://www.googleapis.com/auth/spreadsheets"] }));
  await doc.loadInfo();
  const sheet = doc.sheetsByIndex[0];
  if (!sheet) throw new Error("Sheet has no worksheets.");
  return sheet as unknown as LeadSheet;
}

/** Write one enquiry under the headers the sheet has. An empty sheet gets its first headers. */
export async function writeLead(sheet: LeadSheet, data: QuoteSubmission, now = new Date()): Promise<void> {
  try {
    await sheet.loadHeaderRow();
  } catch (e) {
    // "No values in the header row": a new, empty sheet. Anything else is a real failure.
    if (!/header|blank|no values/i.test(e instanceof Error ? e.message : String(e))) throw e;
    await sheet.setHeaderRow([...SHEET_HEADERS]);
  }
  const headers = new Set(sheet.headerValues);
  await sheet.addRow(submissionToRow(data, now, (h) => headers.has(h)));
}

/**
 * Append one quote submission as a new row in the first tab of the configured Google Sheet.
 * Requires: GOOGLE_SHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY.
 */
export async function appendQuoteToSheet(data: QuoteSubmission, open = openSheet): Promise<AppendQuoteToSheetResult> {
  try {
    const sheet = await open();
    if (!sheet) return { success: false, notConfigured: true, error: NOT_CONFIGURED };
    await writeLead(sheet, data);
    return { success: true };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    console.error("Quote sheet append error:", message);
    return { success: false, error: `Failed to append to sheet: ${message}` };
  }
}

/**
 * The reference a repeated submission was already saved under. Looks at the last rows only, and only when the form says
 * this is a second try, so a normal enquiry never waits for it.
 */
export async function findReference(tail: string, open = openSheet): Promise<string | null> {
  try {
    const sheet = await open();
    if (!sheet) return null;
    await sheet.loadHeaderRow();
    // rowCount counts the empty rows of the grid too, so read from the top in pages and keep the end.
    let found: string | null = null;
    const PAGE = 1000;
    for (let offset = 0; offset < sheet.rowCount; offset += PAGE) {
      const rows = await sheet.getRows({ offset, limit: PAGE });
      for (const r of rows) {
        const ref = String(r.get("reference") ?? "");
        if (ref.endsWith(`-${tail}`)) found = ref;
      }
      if (rows.length < PAGE) break;
    }
    return found;
  } catch (e) {
    console.error("Quote sheet lookup error:", e instanceof Error ? e.message : e);
    return null;
  }
}
