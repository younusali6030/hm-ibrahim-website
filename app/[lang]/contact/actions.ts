"use server";

import { headers } from "next/headers";
import { getCategoryBySlug, getProductBySlug } from "@/content/products";
import { getCatalogData, type CatalogData } from "@/lib/catalog";
import { sendCatalogToCustomer } from "@/lib/catalog-email";
import { storeFailedLead } from "@/lib/leadFallback";
import { rateLimited } from "@/lib/rateLimit";
import { sendQuoteNotification, type QuoteSubmission } from "@/lib/quote-notification";
import { appendQuoteToSheet, findReference } from "@/lib/quote-sheet";
import { makeReference, readSubmission, referenceTail } from "@/lib/quoteLead";
import { claimOrWait, settle } from "@/lib/submissionLock";
import { ATTACHMENT_MAX_BYTES, ATTACHMENT_MIME, sniffAttachment, type QuoteFieldKey } from "@/lib/quoteValidation";

export type QuoteResult =
  | {
      success: true;
      reference: string;
      /** True when a catalog email was actually delivered to the customer. */
      catalogSent: boolean;
    }
  | {
      success: false;
      error: string;
      /** Machine-readable reason, so the form can show the message in the visitor's language. */
      code?: "invalid" | "rate_limited" | "not_saved";
      fieldErrors?: Partial<Record<QuoteFieldKey, string>>;
    };

/**
 * Rate limit: 5 requests per 10 minutes, per IP and per phone number. Shared across instances when a Redis REST
 * store is configured (lib/rateLimit.ts), otherwise per-instance memory. See docs/design/SECURITY-NOTES.md.
 */
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 5;

async function clientIp(): Promise<string> {
  try {
    const h = await headers();
    const fwd = h.get("x-forwarded-for")?.split(",")[0]?.trim();
    return fwd || h.get("x-real-ip") || "unknown";
  } catch {
    return "unknown";
  }
}

const RATE_SEARCH_BUDGET_MS = 4000;
const LOOKUP_BUDGET_MS = 6000;
const CUSTOMER_EMAIL_BUDGET_MS = 9000;

function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(fallback), ms);
    promise.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      () => {
        clearTimeout(timer);
        resolve(fallback);
      }
    );
  });
}

function buildRateSharedWithCustomer(catalog: CatalogData): string {
  if (catalog.tentativeRates.length > 0) {
    return catalog.tentativeRates
      .map(
        (r) =>
          [r.supplier && `Source: ${r.supplier}`, r.rate && `Rate: ${r.rate}`, r.note && `Note: ${r.note}`]
            .filter(Boolean)
            .join(" | ")
      )
      .join("\n");
  }
  if (catalog.indicativeRateRange?.trim()) return catalog.indicativeRateRange.trim();
  return "No specific rate in catalog (generic message shown).";
}

const ID = /^[a-z0-9-]{12,60}$/i;

/**
 * Submit a quote request.
 *
 * Order matters. The lead is saved first (business email + Google Sheet when configured),
 * and the customer sees success as soon as at least one of those channels worked.
 * The customer's catalog email is best effort and can never lose or block the lead.
 * A second try of the same submission gets the first one's answer (lib/submissionLock.ts).
 */
export async function submitQuote(formData: FormData): Promise<QuoteResult> {
  if (formData.get("website")?.toString()) {
    return { success: true, reference: makeReference(crypto.randomUUID()), catalogSent: false };
  }

  const read = readSubmission(formData);
  if (read.fieldErrors) return { success: false, error: "Please check the highlighted fields.", code: "invalid", fieldErrors: read.fieldErrors };
  const { submission: fields, repeat } = read;
  const known = ID.test(read.id);
  const id = known ? read.id : crypto.randomUUID();

  // Saved a moment ago, and only the answer was lost on the way back? Then this is that enquiry, not a second one.
  const first = await claimOrWait(id);
  if (first.state === "done") return { success: true, reference: first.reference, catalogSent: false };
  if (first.state === "busy") return { success: false, code: "not_saved", error: NOT_SAVED };

  let saved: string | null = null;
  try {
    if (repeat && known) saved = await withTimeout(findReference(referenceTail(id)), LOOKUP_BUDGET_MS, null);
    if (saved) return { success: true, reference: saved, catalogSent: false };
    const result = await save(fields, formData, id);
    if (result.success) saved = result.reference;
    return result;
  } finally {
    await settle(id, saved);
  }
}

const NOT_SAVED = "We could not register your request just now. Please call us or send it on WhatsApp, it takes a minute.";

async function save(fields: QuoteSubmission, formData: FormData, id: string): Promise<QuoteResult> {
  // Per IP and per phone, only for requests that would otherwise be processed.
  const ip = await clientIp();
  if ((await rateLimited(`ip:${ip}`, RATE_MAX, RATE_WINDOW_MS)) || (await rateLimited(`phone:${fields.phone}`, RATE_MAX, RATE_WINDOW_MS))) {
    console.warn("[quote] rate limited");
    return {
      success: false,
      code: "rate_limited",
      error: "Too many requests from this connection. Please call or WhatsApp us, or try again in a few minutes.",
    };
  }

  const reference = makeReference(id);
  const { email, items } = fields;
  const productSlug = fields.productSlug?.split(", ")[0] || null;

  // One optional file. A bad file never costs the lead: it is dropped and the request goes through without it.
  let attachment: { filename: string; contentType: string; content: Buffer } | null = null;
  const file = formData.get("attachment");
  if (file && typeof file !== "string" && file.size > 0 && file.size <= ATTACHMENT_MAX_BYTES) {
    try {
      const bytes = Buffer.from(await file.arrayBuffer());
      const kind = sniffAttachment(bytes.subarray(0, 16));
      if (kind) {
        attachment = {
          filename: `enquiry-${Date.now().toString(36)}.${kind}`,
          contentType: ATTACHMENT_MIME[kind],
          content: bytes,
        };
      }
    } catch {
      attachment = null;
    }
  }

  const submission: QuoteSubmission = {
    ...fields,
    productCategory: getCategoryBySlug(fields.productCategory || (productSlug ? getProductBySlug(productSlug)?.categorySlug : "") || "")?.name ?? fields.productCategory,
    reference,
    attachment,
  };

  // 1) Rates for the customer's catalog (capped, so a slow search never stalls the lead).
  const catalog = await withTimeout(
    getCatalogData(productSlug, items),
    RATE_SEARCH_BUDGET_MS,
    null as CatalogData | null
  ).then((c) => c ?? getCatalogData(productSlug, items, { skipRates: true }));

  // 2) Save the lead on every configured channel at once.
  const [notifyRes, sheetRes] = await Promise.allSettled([
    sendQuoteNotification(submission, buildRateSharedWithCustomer(catalog)),
    appendQuoteToSheet(submission),
  ]);
  const notified = notifyRes.status === "fulfilled" && notifyRes.value.success;
  const sheeted = sheetRes.status === "fulfilled" && sheetRes.value.success;
  if (!notified) console.error("[quote] business notification failed", reference, notifyRes);
  if (!sheeted) console.error("[quote] sheet append failed", reference, sheetRes);

  const nothingConfigured =
    notifyRes.status === "fulfilled" && !notifyRes.value.success && notifyRes.value.skipped === true &&
    sheetRes.status === "fulfilled" && !sheetRes.value.success && sheetRes.value.notConfigured === true;
  if (!notified && !sheeted && nothingConfigured && process.env.NODE_ENV !== "production") {
    // Local development with no email or sheet configured: nothing is sent, the flow can still be tested.
    console.warn("[quote] (dev) no email or sheet configured, lead not stored:", reference);
    return { success: true, reference, catalogSent: false };
  }

  if (!notified && !sheeted) {
    // Third channel: a Redis list the owner can read. Only if that is also unavailable does the lead go to the log.
    if (await storeFailedLead(submission)) {
      console.error("[quote] lead saved to fallback store", reference);
      return { success: true, reference, catalogSent: false };
    }
    console.error("[quote] LEAD NOT SAVED", JSON.stringify({ ...submission, attachment: attachment?.filename }));
    return {
      success: false,
      code: "not_saved",
      error: NOT_SAVED,
    };
  }

  // 3) Catalog to the customer: optional, best effort.
  let catalogSent = false;
  if (email) {
    const sent = await withTimeout(
      sendCatalogToCustomer(email, catalog).then((r) => r.success),
      CUSTOMER_EMAIL_BUDGET_MS,
      false
    );
    catalogSent = sent;
    if (!sent) console.error("[quote] customer catalog not delivered", reference);
  }

  return { success: true, reference, catalogSent };
}
