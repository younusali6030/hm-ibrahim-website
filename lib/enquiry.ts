/**
 * One description of "what the visitor is asking about", used by every quote and WhatsApp link so the product page,
 * the phone bar and the quote form never disagree. Only what the visitor actually chose is filled in.
 */
export type EnquiryContext = {
  productSlug: string;
  productName: string;
  categorySlug: string;
  brandId?: string | null;
  brandName?: string | null;
  /** The size the visitor picked or typed, already in words (lib/askChoices.ts). */
  size?: string;
  /** "500 kg" */
  quantity?: string;
};

/** "TMT Bars (Tata), 12 mm, 500 kg" */
export function enquiryItem(c: Pick<EnquiryContext, "productName" | "brandName" | "size" | "quantity">): string {
  return [c.brandName ? `${c.productName} (${c.brandName})` : c.productName, c.size, c.quantity].filter(Boolean).join(", ");
}

/** The WhatsApp message, written the way a buyer would. */
export function enquiryMessage(c: Pick<EnquiryContext, "productName" | "brandName" | "size" | "quantity">, lang: "en" | "hi"): string {
  return lang === "hi"
    ? `नमस्ते, मुझे ${enquiryItem(c)} चाहिए। आज का रेट बताइए।`
    : `Hi, I need ${enquiryItem(c)}. What is today's rate?`;
}

/** What a quote link can tell the form, in the order it is written. */
const DETAIL_KEYS = ["product", "category", "brand", "size", "qty", "location"] as const;
export type QuoteDetails = Partial<Record<(typeof DETAIL_KEYS)[number], string | null>>;

/**
 * "/contact#product=tmt-bars&size=12+mm". The details sit after "#", the part search engines ignore. After "?" every
 * quote button was a page of its own to Google: 218 copies beside 262 real pages (TASK-037, Dec 2026).
 */
export function quoteLink(d: QuoteDetails = {}): string {
  const q = new URLSearchParams();
  for (const key of DETAIL_KEYS) {
    const value = d[key];
    if (value) q.set(key, value);
  }
  const s = q.toString();
  return s ? `/contact#${s}` : "/contact";
}

/** What an address asks for: the details after "#", or an old "?product=…" link someone saved or shared. */
export function readQuoteDetails(search: string, hash: string): URLSearchParams {
  const after = new URLSearchParams(hash.replace(/^#/, ""));
  return DETAIL_KEYS.some((key) => after.has(key)) ? after : new URLSearchParams(search);
}

/** /contact link carrying the product, category and whatever the visitor picked (nothing else). */
export function quoteHrefFor(c: Pick<EnquiryContext, "productSlug" | "categorySlug" | "brandId" | "size" | "quantity">): string {
  return quoteLink({ product: c.productSlug, category: c.categorySlug, brand: c.brandId, size: c.size, qty: c.quantity });
}
