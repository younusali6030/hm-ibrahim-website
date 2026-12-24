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

/** /contact link carrying the product, category and whatever the visitor picked (nothing else). */
export function quoteHrefFor(c: Pick<EnquiryContext, "productSlug" | "categorySlug" | "brandId" | "size" | "quantity">): string {
  const q = new URLSearchParams({ product: c.productSlug, category: c.categorySlug });
  if (c.brandId) q.set("brand", c.brandId);
  if (c.size) q.set("size", c.size);
  if (c.quantity) q.set("qty", c.quantity);
  return `/contact?${q.toString()}`;
}
