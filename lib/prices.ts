/**
 * The one place that decides which prices the website may show, and for how long.
 *
 * Figures and dates come from content/prices.json (the owner's price sheet, docs/price-sheet/README.md). Every page, FAQ,
 * title, Product schema, search result, quote form and email asks this file, at the moment it is rendered, so a price
 * that has run out disappears everywhere together. Pages are rebuilt when one of these limits is reached (lib/refresh.ts),
 * so no release is needed for that.
 *
 *   Dated market rate   0 to 7 days old    "current": may stand in a title, always with its full date
 *                       8 to 45 days old   "past": shown only as an earlier check, with its date
 *                       older              not shown: the page asks the visitor to send the size for a quote
 *   No date, a wrong date or a date in the future counts as not checked, so the price is not shown.
 *
 * "Today's rate" is never written next to a figure, whatever its age. Days are counted in India time.
 */
import prices from "../content/prices.json" with { type: "json" };

/** A checked market rate may be used in titles and descriptions for this many days. */
export const CURRENT_DAYS = 7;
/** After this many days a checked market rate is no longer shown at all. */
export const SHOWN_DAYS = 45;
/** The same limit for a product price that has its own "Checked on" date in the sheet. Goods with a market rate follow that rate instead. */
export const PRODUCT_SHOWN_DAYS = 90;

export type Freshness = "current" | "past" | "expired";
export type MarketSlug = keyof typeof prices.market;
export type PriceRow = { low: number; high: number; unit: string; note?: string; checked?: string };

/** `new`: added here before the owner's sheet had a row for it (scripts/price-rules.mjs). */
type StoredRow = { low: number | null; high: number | null; unit: string; note?: string; checked?: string; new?: boolean };
type StoredMarket = { asOf: string; low: number; high: number };

/**
 * The same goods as a market rate. These products always take its date and its limit, whatever their own row in the sheet
 * says: a second date would keep a price on the product page for 45 days after the rate page had dropped it.
 */
export const MARKET_OF: Record<string, MarketSlug> = {
  "tmt-bars": "tmt-bars",
  "chain-link-fencing": "chain-link-fencing-jaali",
  "ms-perforated-sheet": "perforated-sheets",
  // Priced from the same check: the MS range plus ₹10 (docs/seo/monthly-rate-update-task.md).
  "gi-perforated-sheet": "perforated-sheets",
};

const DAY = 86400000;

/**
 * The make (or, for poles, the height) a price in the sheet stands for, where the page now sells a Tata line as well (owner, 27 Dec 2026). The rate
 * says so wherever it is shown, so nobody takes an SR rate for a Tata one. Remove a line once the sheet has both rates.
 */
export const RATE_FOR: Record<string, [en: string, hi: string]> = {
  "sr-crowbar": ["SR", "एसआर"],
  "sr-sledge-hammer": ["SR", "एसआर"],
  "sr-hoe-faurdha": ["SR", "एसआर"],
  "sr-pickaxe-geti": ["SR", "एसआर"],
  "binding-wire": ["regular", "सादा"],
  // Poles come in 6 to 10 ft; the market rate found is for the common heights (28 Dec 2026).
  "concrete-fencing-poles": ["7 to 8 ft", "7 से 8 फीट"],
};

/** The calendar day in India (Asia/Kolkata, UTC+5:30 all year) as YYYY-MM-DD. */
export function indiaDay(now: number = Date.now()): string {
  return new Date(now + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
}

/** Whole days from a YYYY-MM-DD date to today in India. Null when it is missing, not a real date, or in the future. */
export function ageInDays(day: string | null | undefined, now: number = Date.now()): number | null {
  if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const t = Date.parse(day);
  // Date.parse rolls 2026-02-30 over in some engines and refuses it in others: compare it with what was written.
  if (Number.isNaN(t) || new Date(t).toISOString().slice(0, 10) !== day) return null;
  const age = (Date.parse(indiaDay(now)) - t) / DAY;
  return age < 0 ? null : age;
}

export function freshness(day: string | null | undefined, now: number = Date.now(), shownDays: number = SHOWN_DAYS): Freshness {
  const age = ageInDays(day, now);
  if (age === null || age > shownDays) return "expired";
  return age <= CURRENT_DAYS ? "current" : "past";
}

/** The dated market rate of an /indore/* page, or null when there is none that may still be shown. */
export function marketRate(slug: string, now: number = Date.now()): (StoredMarket & { state: "current" | "past" }) | null {
  const m = (prices.market as Record<string, StoredMarket | undefined>)[slug];
  if (!m || !(m.low > 0) || !(m.high >= m.low)) return null;
  const state = freshness(m.asOf, now);
  return state === "expired" ? null : { asOf: m.asOf, low: m.low, high: m.high, state };
}

/** The day a product's price was checked: that of its market rate when it has one, else its own date in the sheet. */
function checkedOn(slug: string, row: StoredRow): { day: string; shownDays: number } | null {
  const market = MARKET_OF[slug];
  if (market) return { day: prices.market[market].asOf, shownDays: SHOWN_DAYS };
  return row.checked ? { day: row.checked, shownDays: PRODUCT_SHOWN_DAYS } : null;
}

/**
 * The one date that may stand next to a product's whole price: the oldest of its lines, and only when every line shown
 * has one. A date from one line must not make another line look checked.
 */
export function priceDay(slug: string, now: number = Date.now()): string | null {
  const days = priceRows(slug, now).map((r) => r.checked);
  return days.length && days.every((d) => d !== undefined) ? (days as string[]).sort()[0] : null;
}

/**
 * The price lines of a product that may be shown now. A line with a date carries it in `checked`, and goes when it runs
 * out; a line without one is the shop's approximate range and is always called approximate on the page.
 */
export function priceRows(slug: string, now: number = Date.now()): PriceRow[] {
  const rows = (prices.products as Record<string, StoredRow[] | undefined>)[slug] ?? [];
  return rows.flatMap((r) => {
    if (r.low === null || r.high === null) return [];
    const { low, high, unit, note } = r;
    const seen = checkedOn(slug, r);
    if (seen && freshness(seen.day, now, seen.shownDays) === "expired") return [];
    return [{ low, high, unit, ...(note ? { note } : {}), ...(seen ? { checked: seen.day } : {}) }];
  });
}

/** Whether a product's price has a date at all: files written once per release (public/llms.txt) leave those out. */
export function isDated(slug: string): boolean {
  return ((prices.products as Record<string, StoredRow[] | undefined>)[slug] ?? []).some((r) => checkedOn(slug, r));
}

/** What the item is sold by, whether or not its price may be shown. Null when the owner has given no price. */
export function soldBy(slug: string): string | null {
  return (prices.products as Record<string, StoredRow[] | undefined>)[slug]?.find((r) => r.low !== null)?.unit ?? null;
}

/**
 * "Approx. ₹52–62 per kg (varies by size). Confirm for current price.": the price as one line, for the shop's emails and
 * the numbers in the Product schema (lib/indicativeRate.ts). Undefined for a product with no line in the sheet.
 */
export function indicativeRate(slug: string, now: number = Date.now()): string | undefined {
  if (!(slug in prices.products)) return undefined;
  const rows = priceRows(slug, now);
  if (!rows.length) return "Contact us for the price.";
  const n = (x: number) => x.toLocaleString("en-IN");
  const parts = rows.map((r) => `₹${n(r.low)}${r.low === r.high ? "" : `–${n(r.high)}`} per ${r.unit}${r.note ? ` (${r.note})` : ""}`);
  const day = priceDay(slug, now);
  return `Approx. ${parts.join(" / ")}${day ? `, checked on ${formatDay(day, false)}` : ""}. Confirm for current price.`;
}

/** The first moment of a day in India, `days` after a YYYY-MM-DD date. */
const midnight = (day: string, days: number) => Date.parse(day) + days * DAY - 5.5 * 3600 * 1000;

/**
 * The next moment (an Indian midnight) at which any price changes from "current" to "past", or runs out. Until then no
 * page can come out different, so no page needs to be rebuilt. Null when nothing is left to change.
 */
export function nextPriceChange(now: number = Date.now()): number | null {
  const at = Object.values(prices.market as Record<string, StoredMarket>).flatMap((m) => [midnight(m.asOf, CURRENT_DAYS + 1), midnight(m.asOf, SHOWN_DAYS + 1)]);
  for (const [slug, rows] of Object.entries(prices.products as Record<string, StoredRow[]>)) {
    if (!MARKET_OF[slug]) for (const row of rows) if (row.checked) at.push(midnight(row.checked, PRODUCT_SHOWN_DAYS + 1));
  }
  // A date that cannot be read is not a moment, and must not hide the others.
  const ahead = at.filter((t) => Number.isFinite(t) && t > now);
  return ahead.length ? Math.min(...ahead) : null;
}

/** Days before a dated price runs out at which the owner is told to check it again. */
export const DUE_DAYS = 14;
export type PriceStatus = "verified" | "due" | "expired" | "approximate" | "none";
export type PriceReview = { code: string; low: number | null; high: number | null; unit: string; checked: string | null; lastDay: string | null; status: PriceStatus };

/**
 * Every price line with what the owner has to do about it, for scripts/price-review.mjs. "verified" has a date,
 * "due" runs out within DUE_DAYS, "expired" is already off the site, "approximate" has no date, "none" has no price.
 */
export function priceReview(now: number = Date.now()): PriceReview[] {
  return Object.entries(prices.products as Record<string, StoredRow[]>).flatMap(([slug, rows]) =>
    rows.map((r, i) => {
      const line = { code: i ? `${slug}#${i + 1}` : slug, low: r.low, high: r.high, unit: r.unit };
      if (r.low === null) return { ...line, checked: null, lastDay: null, status: "none" as const };
      const seen = checkedOn(slug, r);
      if (!seen) return { ...line, checked: null, lastDay: null, status: "approximate" as const };
      const age = ageInDays(seen.day, now);
      const left = age === null ? -1 : seen.shownDays - age;
      const last = Date.parse(seen.day) + seen.shownDays * DAY;
      const lastDay = Number.isFinite(last) ? new Date(last).toISOString().slice(0, 10) : null;
      return { ...line, checked: seen.day, lastDay, status: left < 0 ? ("expired" as const) : left <= DUE_DAYS ? ("due" as const) : ("verified" as const) };
    }),
  );
}

const MONTHS_HI = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"];
const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "8 Nov 2026" / "8 नवंबर 2026", without depending on the server's locale data. */
export function formatDay(day: string, hi: boolean): string {
  const [y, m, d] = day.split("-").map(Number);
  return `${d} ${(hi ? MONTHS_HI : MONTHS_EN)[m - 1]} ${y}`;
}
