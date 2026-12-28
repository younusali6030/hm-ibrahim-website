/**
 * Google Analytics 4, the one place that talks to it. Set NEXT_PUBLIC_GA_ID to enable. Every event, its parameters and
 * where it fires: docs/phase-2/ANALYTICS-EVENTS.csv.
 *
 * Three rules hold for every event:
 *   1. Nothing a visitor typed goes out. Parameters come from the list in ALLOWED and are checked again by cleanParams().
 *   2. Only the live address reports. Local and preview copies stay silent unless debug mode is on (setDebug).
 *   3. Tracking can fail without anyone noticing: a call, a WhatsApp chat or an enquiry never waits for it.
 */
import { stripLocale } from "./locale.ts";

declare global {
  interface Window {
    gtag?: (command: string, ...args: unknown[]) => void;
  }
}

export type Params = Record<string, string | number | boolean | null | undefined>;

const DEBUG_KEY = "hm-analytics-debug";
/** The host in lib/site.ts, written out so that this file stays free of imports (tests/analytics.test.mjs compares them). */
export const LIVE_HOST = "hmibrahim.net";

function debugOn(): boolean {
  try {
    return localStorage.getItem(DEBUG_KEY) === "1";
  } catch {
    return false;
  }
}

/** Is this the live site? Preview and local copies must not count as visitors. */
export function isLiveHost(host: string): boolean {
  return host.toLowerCase().replace(/^www\./, "") === LIVE_HOST;
}

/** May this page report at all? On the live site always; elsewhere only while someone is debugging. */
export function analyticsAllowed(): boolean {
  if (typeof window === "undefined" || !process.env.NEXT_PUBLIC_GA_ID) return false;
  return isLiveHost(window.location.hostname) || debugOn();
}

/** Every parameter an event may carry. Anything else is dropped before it leaves the phone. */
const ALLOWED = new Set([
  "source", "placement", "language", "page_type", "page_path", "page_title", "page_location",
  "item_id", "item_name", "item_category", "item_brand", "item_list_id", "item_list_name", "index",
  "spec_name", "spec_value", "quantity_range", "unit", "method", "item_count",
  "calculator_type", "landing_page", "traffic_channel", "first_channel", "campaign", "campaign_source", "campaign_medium",
  "delivery_mode", "customer_type", "has_attachment", "lead_type", "error_type",
  "to_language", "video_id", "percent", "faq_id", "interaction", "result_count", "query_length", "catalogue_format",
  "debug_mode", "traffic_type",
]);

const EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/;
/** Eight or more digits, however they are spaced: a phone number, never a size. */
const PHONE = /(?:\d[\s().+-]*){8,}/;

/** Drop what is not on the list, what is empty, and anything that looks like a phone number or an email address. */
export function cleanParams(params: Params = {}): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params)) {
    if (!ALLOWED.has(key) || value === null || value === undefined || value === "") continue;
    if (key === "page_location") out[key] = String(value).slice(0, 300); // already cleaned by safeLocation()
    else if (typeof value === "string") {
      if (EMAIL.test(value) || PHONE.test(value)) continue;
      out[key] = value.slice(0, 100);
    } else if (typeof value === "boolean" || Number.isFinite(value)) out[key] = value;
  }
  return out;
}

/** "product", "category", "guide"… from the address, the same in both languages. */
export function pageType(pathname: string): string {
  const { path } = stripLocale(pathname);
  const [first, second] = path.split("/").filter(Boolean);
  if (!first) return "home";
  const one: Record<string, string> = { products: "product", categories: "category", brands: "brand", blog: "guide", videos: "video", indore: "local" };
  if (second && first === "contact") return "quote_success";
  if (second && one[first]) return second === "rate-list" ? "rate_list" : one[first];
  const list: Record<string, string> = { products: "product_list", brands: "brand_list", blog: "guide_list", videos: "video_list", indore: "local_list", contact: "quote" };
  return list[first] ?? first;
}

const KEEP_IN_ADDRESS = /^(utm_(source|medium|campaign|content|term)|gclid|gbraid|wbraid|gad_source)$/;
/**
 * The address reported to Google: campaign tags stay, everything else after "?" or "#" goes. The quote form's address
 * can carry a delivery town, and an old search link the words someone typed.
 */
export function safeLocation(href: string): string {
  const u = new URL(href);
  const kept = new URLSearchParams([...u.searchParams].filter(([k, v]) => KEEP_IN_ADDRESS.test(k) && !EMAIL.test(v) && !PHONE.test(v)));
  const q = kept.toString();
  return `${u.origin}${u.pathname}${q ? `?${q}` : ""}`;
}

/**
 * The same thing inside this window is one action. A link's own onClick and the site-wide ClickTracker both see a tap on
 * a phone or WhatsApp link; only the first is counted. Contact events compare by name, the rest by name and content.
 */
const DEDUPE_MS = 600;
const lastFired = new Map<string, number>();
const once = new Set<string>();

function send(name: string, params: Record<string, string | number | boolean>): void {
  try {
    const debug = debugOn();
    if (debug) console.debug("[analytics]", name, params);
    window.gtag?.("event", name, debug ? { ...params, debug_mode: true, traffic_type: "internal" } : params);
  } catch {
    /* a blocked or broken analytics script never reaches the visitor */
  }
}

export function trackEvent(name: string, params?: Params): void {
  if (!analyticsAllowed()) return;
  const clean = cleanParams(params);
  const key = name.startsWith("click_") ? name : `${name}|${JSON.stringify(clean)}`;
  const now = Date.now();
  if (now - (lastFired.get(key) ?? -DEDUPE_MS) < DEDUPE_MS) return;
  lastFired.set(key, now);
  if (lastFired.size > 200) lastFired.clear();
  const { lang } = stripLocale(window.location.pathname);
  send(name, { language: lang, page_type: pageType(window.location.pathname), ...clean });
}

/** At most once until the next page: scroll marks, a calculator being used, a form being started. */
export function trackOnce(id: string, name: string, params?: Params): void {
  if (once.has(id)) return;
  once.add(id);
  trackEvent(name, params);
}

export function trackPageView(path: string, title?: string): void {
  once.clear();
  if (!analyticsAllowed()) return;
  const page_location = safeLocation(window.location.href);
  // Also for the events Google's script sends by itself (scroll, outbound click, form).
  window.gtag?.("set", { page_location });
  const { lang } = stripLocale(path);
  send("page_view", cleanParams({ page_path: path, page_title: title, page_location, language: lang, page_type: pageType(path) }));
}

/** "1 to 10", "11 to 50"… The exact amount is the customer's business; the range is enough to see who buys in bulk. */
export function quantityRange(amount: string | number | undefined): string | undefined {
  const n = typeof amount === "number" ? amount : Number((amount ?? "").replace(/,/g, ""));
  if (!Number.isFinite(n) || n <= 0) return undefined;
  const top = [10, 50, 100, 500, 1000, 5000].find((t) => n <= t);
  if (!top) return "over 5000";
  return `${{ 10: 1, 50: 11, 100: 51, 500: 101, 1000: 501, 5000: 1001 }[top as 10]} to ${top}`;
}

/** When a visitor views a product page. */
export function trackProductView(productSlug: string, productName: string, categoryName?: string): void {
  trackEvent("view_item", { item_id: productSlug, item_name: productName, item_category: categoryName });
}

/** What a saved enquiry carries, so it can be split by landing page, channel and product. */
export type LeadContext = {
  landing?: string;
  channel?: string;
  firstChannel?: string;
  campaign?: string;
  campaignSource?: string;
  campaignMedium?: string;
  product?: string;
  category?: string;
  delivery?: string;
  customerType?: string;
  itemCount?: number;
  hasAttachment?: boolean;
};

function leadParams(source: string, c: LeadContext = {}): Params {
  return {
    method: "website",
    source,
    landing_page: c.landing,
    traffic_channel: c.channel,
    first_channel: c.firstChannel,
    campaign: c.campaign,
    campaign_source: c.campaignSource,
    campaign_medium: c.campaignMedium,
    item_id: c.product,
    item_category: c.category,
    delivery_mode: c.delivery,
    customer_type: c.customerType,
    item_count: c.itemCount,
    has_attachment: c.hasAttachment,
  };
}

const LEADS_KEY = "hmLeadsCounted";
/** One saved enquiry is one lead, also when the visitor retries or reloads. The reference stays on the phone. */
function firstTime(reference: string | undefined): boolean {
  if (!reference) return true;
  try {
    const seen = JSON.parse(sessionStorage.getItem(LEADS_KEY) ?? "[]") as string[];
    if (seen.includes(reference)) return false;
    sessionStorage.setItem(LEADS_KEY, JSON.stringify([...seen, reference].slice(-20)));
  } catch {
    /* no storage: the caller already counts each success once */
  }
  return true;
}

/**
 * An enquiry the server confirmed it saved. "generate_lead" is the one to count. "quote_request" (with a list) and
 * "contact_submit" (call-back only) are the older names, kept so the reports built on them go on working.
 */
export function trackLead(kind: "quote" | "call_back", source: string, reference: string | undefined, context?: LeadContext): void {
  if (!firstTime(reference)) return;
  const params = leadParams(source, context);
  trackEvent("generate_lead", { ...params, lead_type: kind });
  trackEvent(kind === "quote" ? "quote_request" : "contact_submit", params);
}

/** A click on any link that opens the quote form. Intent, not an enquiry. */
export function trackQuoteCtaClick(source: string, extra?: Params): void {
  trackEvent("click_quote_cta", { source, ...extra });
}
/** A click on a phone number. Not proof that a call was made. */
export function trackCallClick(source: string, extra?: Params): void {
  trackEvent("click_call", { source, method: "phone", ...extra });
}
/** A click that opens WhatsApp. Not proof that a message was sent. */
export function trackWhatsAppClick(source: string, extra?: Params): void {
  trackEvent("click_whatsapp", { source, method: "whatsapp", ...extra });
}
/** A click that opens the shop in Google Maps. */
export function trackDirectionsClick(source: string, extra?: Params): void {
  trackEvent("click_directions", { source, ...extra });
}
