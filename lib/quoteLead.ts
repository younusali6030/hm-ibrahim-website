import { createHash } from "node:crypto";
import { cleanItem, itemLine, itemRows, MAX_ITEMS, type EnquiryItem } from "./enquiry.ts";
import { normalizeCustomerType, normalizeDeliveryMode, normalizeNeededBy, normalizePhone, normalizePin, validEmail, type QuoteFieldKey } from "./quoteValidation.ts";
import { CHANNELS } from "./attribution.ts";
import type { QuoteSubmission } from "./quote-notification";

/** Read a quote form on the server. Nothing the browser sends is trusted: every field is checked, cut and cleaned. */
export function readSubmission(fd: FormData): { submission: QuoteSubmission; id: string; repeat: boolean; fieldErrors: null } | { fieldErrors: Partial<Record<QuoteFieldKey, string>> } {
  const raw = (k: string) => {
    const v = fd.get(k);
    return typeof v === "string" ? v : "";
  };
  const line = (k: string, max: number) => raw(k).replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max);
  // Reporting fields: short and printable.
  const plain = (k: string, max: number) => line(k, max).replace(/[^\x20-\x7e]/g, "");

  const name = line("name", 100);
  const email = line("email", 160);
  const phone = normalizePhone(raw("phone").slice(0, 40));
  const pin = normalizePin(raw("pin").slice(0, 12));
  const fieldErrors: Partial<Record<QuoteFieldKey, string>> = {};
  if (name.length < 2) fieldErrors.name = "Please enter your name.";
  if (!phone) fieldErrors.phone = "Enter a 10-digit mobile number, like 98260 53563.";
  if (email && !validEmail(email)) fieldErrors.email = "That email looks incomplete.";
  if (pin === null) fieldErrors.pin = "A PIN code has six digits.";
  if (!phone || pin === null || Object.keys(fieldErrors).length) return { fieldErrors };

  let list: EnquiryItem[] = [];
  try {
    const sent = JSON.parse(raw("list").slice(0, 60000) || "[]");
    if (Array.isArray(sent)) list = sent.slice(0, MAX_ITEMS).flatMap((r) => cleanItem(r) ?? []);
  } catch {
    /* a damaged list never costs the enquiry: the typed text and the number still arrive */
  }
  const typed = raw("items").replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, " ").trim().slice(0, 2000);
  const lines = list.map((it, n) => `${n + 1}. ${itemLine(it, "en")}`);
  // A name and a number alone are a real lead: the customer wants to talk.
  const items = [...lines, ...(typed.length >= 3 ? [typed] : [])].join("\n") || "Call back requested (no list given)";
  const quantity = list.map((it, n) => {
    const q = itemRows({ ...it, brandId: null, specs: [] }, "en")[0]?.[1];
    return q ? `${list.length > 1 ? `${n + 1}. ` : ""}${q}` : "";
  }).filter(Boolean).join("; ");
  const product = plain("product", 80).replace(/[^a-z0-9-]/gi, "");
  const channel = (k: string) => (CHANNELS as readonly string[]).find((c) => c === plain(k, 40)) ?? "unknown";

  return {
    fieldErrors: null,
    id: plain("submission", 60).replace(/[^a-z0-9-]/gi, ""),
    repeat: raw("repeat") === "1",
    submission: {
      name,
      phone,
      email,
      customerType: normalizeCustomerType(raw("customerType")),
      productCategory: plain("category", 80).replace(/[^a-z0-9-]/gi, ""),
      items,
      quantity,
      delivery: normalizeDeliveryMode(raw("delivery")),
      additionalNotes: line("notes", 1000),
      deliveryLocation: line("deliveryLocation", 160),
      neededBy: normalizeNeededBy(raw("neededBy")),
      productSlug: [...new Set(list.map((i) => i.slug))].join(", ") || product,
      landingPage: plain("landing", 200),
      trafficSource: plain("source", 120),
      pin,
      business: line("business", 120),
      language: raw("language") === "hi" ? "Hindi" : "English",
      channel: channel("channel"),
      firstChannel: channel("firstChannel"),
      firstLanding: plain("firstLanding", 200),
      utmSource: plain("utmSource", 40),
      utmMedium: plain("utmMedium", 40),
      utmCampaign: plain("utmCampaign", 40),
    },
  };
}

const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
/** The last five characters of a reference. The same submission always gets the same five. */
export function referenceTail(id: string): string {
  const hash = createHash("sha256").update(id).digest();
  return Array.from({ length: 5 }, (_, i) => ALPHABET[hash[i] % ALPHABET.length]).join("");
}
/** "HM-261228-4F7KQ": the day in India and a tail that names this submission. */
export function makeReference(id: string, now = new Date()): string {
  const day = new Date(now.getTime() + 5.5 * 3600 * 1000).toISOString().slice(2, 10).replace(/-/g, "");
  return `HM-${day}-${referenceTail(id)}`;
}
