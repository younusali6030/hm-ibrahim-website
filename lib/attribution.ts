/**
 * How an enquiry found the shop: the page and source of this visit, and of the first visit we know about.
 *
 * This visit is kept in sessionStorage and gone when the tab closes. The first visit is kept in localStorage for 90
 * days, only when the visitor allowed analytics. No cookie, no identifier; it leaves the phone only inside an enquiry.
 * Moving around the site never changes the source. Coming back from another site or a tagged link does.
 */
import { readConsent } from "./consent.ts";

const KEY = "hmLanding";
const FIRST_KEY = "hmFirstTouch";
const FIRST_DAYS = 90;

export const CHANNELS = [
  "google_organic", "google_business_profile", "google_ads", "other_search", "instagram", "facebook", "whatsapp",
  "direct", "referral", "campaign", "unknown",
] as const;
export type Channel = (typeof CHANNELS)[number];

export type Touch = {
  path: string;
  /** The older one-line form ("organic:google"), still written to the enquiry sheet's "traffic source" column. */
  source: string;
  channel: Channel;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
};
/** Kept name: the visit's landing page and source. */
export type Landing = Touch;

type Arrival = { search: string; referrerHost: string; ownHost: string };

const ENGINES = /(^|\.)(google|bing|duckduckgo|yahoo|ecosia|yandex|baidu|startpage|qwant|brave)\./i;
const tag = (q: URLSearchParams, key: string) => (q.get(key) ?? "").toLowerCase().replace(/[^a-z0-9._-]/g, "").slice(0, 40);
/** A tag that holds a phone number is somebody's private link, not a campaign. */
const safeTag = (v: string) => (/\d{8,}/.test(v) ? "" : v);
const bare = (host: string) => host.toLowerCase().replace(/^www\./, "");

/** Pure: how did this visit arrive? Exported for tests. */
export function classifySource(input: Arrival): string {
  const q = new URLSearchParams(input.search);
  const src = safeTag(tag(q, "utm_source"));
  const med = safeTag(tag(q, "utm_medium"));
  if (src || med) return `utm:${src || "-"}/${med || "-"}`;
  if (q.has("gclid") || q.has("gbraid") || q.has("wbraid")) return "google-ads";
  const host = bare(input.referrerHost);
  if (!host) return "direct";
  if (host === bare(input.ownHost)) return "internal";
  const engine = host.match(ENGINES);
  if (engine && !/^(mail|maps|business)\.google\./.test(host)) return `organic:${engine[2].toLowerCase()}`;
  return `referral:${host.slice(0, 60)}`;
}

const SOCIAL: [RegExp, Channel][] = [
  [/(^|[._-])(instagram|insta|ig)([._-]|$)/, "instagram"],
  [/(^|[._-])(facebook|fb|messenger)([._-]|$)/, "facebook"],
  [/(^|[._-])(whatsapp|wa|wa\.me)([._-]|$)/, "whatsapp"],
];

/** Pure: the channel for reports. Only what the address or the referring site says; nothing is guessed. */
export function classifyChannel(input: Arrival): Channel {
  const q = new URLSearchParams(input.search);
  const src = tag(q, "utm_source");
  const med = tag(q, "utm_medium");
  const camp = tag(q, "utm_campaign");
  if (q.has("gclid") || q.has("gbraid") || q.has("wbraid")) return "google_ads";
  if (src || med || camp) {
    if (/^(gbp|gmb|google[._-]?(business|maps|my[._-]?business).*)$/.test(src) || /^(gbp|gmb|business[._-]?profile|local)$/.test(med) || /^(gbp|gmb)([._-]|$)/.test(camp)) return "google_business_profile";
    if (/google/.test(src) && /cpc|ppc|paid|ads/.test(med)) return "google_ads";
    if (/^google$/.test(src) && /organic/.test(med)) return "google_organic";
    return SOCIAL.find(([re]) => re.test(src))?.[1] ?? "campaign";
  }
  const plain = classifySource(input);
  if (plain === "direct") return "direct";
  if (plain === "internal") return "unknown";
  if (plain === "organic:google") return "google_organic";
  if (plain.startsWith("organic:")) return "other_search";
  const host = bare(input.referrerHost);
  if (/^(maps|business)\.google\./.test(host)) return "google_business_profile";
  return SOCIAL.find(([re]) => re.test(host))?.[1] ?? "referral";
}

function read(store: "sessionStorage" | "localStorage", key: string): (Touch & { ts?: number }) | null {
  try {
    const v = JSON.parse(window[store].getItem(key) ?? "null") as (Partial<Touch> & { ts?: number }) | null;
    if (!v || typeof v.path !== "string" || typeof v.source !== "string") return null;
    const channel = (CHANNELS as readonly string[]).includes(v.channel ?? "") ? (v.channel as Channel) : "unknown";
    const text = (s: unknown) => (typeof s === "string" && s ? s.slice(0, 40) : undefined);
    return { path: v.path.slice(0, 200), source: v.source.slice(0, 120), channel, utmSource: text(v.utmSource), utmMedium: text(v.utmMedium), utmCampaign: text(v.utmCampaign), ts: v.ts };
  } catch {
    return null;
  }
}

/** The address and the referrer describe how this page was loaded, so they are read once per load. */
let captured = false;

/** Call on every route change. */
export function captureLanding(pathname: string): void {
  if (captured) return;
  captured = true;
  try {
    const before = read("sessionStorage", KEY);
    // A reload or the Back button repeats the old referrer; neither is a new arrival.
    const how = (performance.getEntriesByType?.("navigation")[0] as PerformanceNavigationTiming | undefined)?.type;
    if (before && (how === "reload" || how === "back_forward")) return;
    let referrerHost = "";
    try {
      referrerHost = document.referrer ? new URL(document.referrer).hostname : "";
    } catch {
      /* unparseable referrer: treated as direct */
    }
    const arrival = { search: window.location.search, referrerHost, ownHost: window.location.hostname };
    const source = classifySource(arrival);
    // Typed in, or opened from this site: the visit keeps the source it already has.
    if (before && (source === "direct" || source === "internal")) return;
    const q = new URLSearchParams(arrival.search);
    const touch: Touch = {
      path: pathname.slice(0, 200),
      source,
      channel: classifyChannel(arrival),
      utmSource: safeTag(tag(q, "utm_source")) || undefined,
      utmMedium: safeTag(tag(q, "utm_medium")) || undefined,
      utmCampaign: safeTag(tag(q, "utm_campaign")) || undefined,
    };
    sessionStorage.setItem(KEY, JSON.stringify(touch));
    keepFirstTouch();
  } catch {
    /* storage blocked: the form still works, the enquiry just carries no landing page */
  }
}

/** Remember the first visit, once analytics is allowed. Called again when the visitor presses Allow. */
export function keepFirstTouch(now = Date.now()): void {
  try {
    if (readConsent() !== "granted") return localStorage.removeItem(FIRST_KEY);
    const first = read("localStorage", FIRST_KEY);
    if (first?.ts && now - first.ts < FIRST_DAYS * 86400000) return;
    const visit = read("sessionStorage", KEY);
    if (visit) localStorage.setItem(FIRST_KEY, JSON.stringify({ ...visit, ts: now }));
  } catch {
    /* not kept: the enquiry then reports this visit only */
  }
}

/** This visit: its landing page and the last outside source that brought the visitor. */
export function readLanding(): Landing | null {
  return read("sessionStorage", KEY);
}

/** The first visit we know about; this visit when no earlier one was kept. */
export function readFirstTouch(): Touch | null {
  return read("localStorage", FIRST_KEY) ?? readLanding();
}
