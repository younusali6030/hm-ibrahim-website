import { productName, productNames } from "../content/productNames.ts";
import { quantityWords, UNIT_WORDS, type QtyUnit } from "./askChoices.ts";
import type { Lang } from "./locale";
import { ownWords, settle, type Picks } from "./specRules.ts";

/**
 * One description of "what the visitor is asking about", used by the product page, the phone bar, the quotation list,
 * the quote form, the enquiry email and the sheet, so none of them can disagree. Only what the visitor chose is in it.
 */
export const SPEC_LABELS = {
  size: ["Size", "साइज़"],
  weight: ["Weight", "वज़न"],
  height: ["Height", "ऊँचाई"],
  opening: ["Mesh opening", "खाने का साइज़"],
  diameter: ["Diameter", "साइज़ (व्यास)"],
  gauge: ["Gauge", "गेज"],
  wire: ["Wire thickness", "तार की मोटाई"],
  thickness: ["Thickness", "मोटाई"],
  width: ["Width", "चौड़ाई"],
  length: ["Length", "लंबाई"],
  coil: ["Coil weight", "कॉइल का वज़न"],
  coilDiameter: ["Coil diameter", "कॉइल का व्यास"],
  pitch: ["Diamond pitch", "डायमंड का साइज़"],
  count: ["Mesh count", "जाली के खाने"],
  cover: ["Cover", "कवर"],
  pattern: ["Hole shape", "छेद का आकार"],
  hole: ["Hole diameter", "छेद का साइज़"],
  material: ["Material", "मटीरियल"],
  make: ["Brand", "ब्रांड"],
  grade: ["Grade", "ग्रेड"],
  type: ["Type", "किस्म"],
  points: ["Barbs", "काँटे"],
  spacing: ["Barb spacing", "काँटों की दूरी"],
  shape: ["Shape", "आकार"],
  finish: ["Finish", "फिनिश"],
  colour: ["Colour", "रंग"],
  density: ["Firmness", "सख़्ती"],
  form: ["Supplied as", "किस रूप में"],
  bundle: ["Roll length", "रोल की लंबाई"],
  pack: ["Pack", "पैक"],
  use: ["Used for", "किस काम के लिए"],
  note: ["Details", "जानकारी"],
} as const satisfies Record<string, readonly [string, string]>;
export type SpecKey = keyof typeof SPEC_LABELS;

/** Chosen when the visitor does not know. The shop then advises instead of guessing. */
export const NOT_SURE = "?";
const NOT_SURE_WORDS = { en: "Not sure, please advise", hi: "पक्का नहीं, आप बताइए" };

/** One choice, in both languages, so a list started in English can be sent in Hindi. */
export type SpecPick = {
  k: SpecKey;
  en: string;
  hi: string;
  /** Written by the customer, not picked: "3 ft" asked of a brand whose list starts at 4 ft is a request, not a mistake. */
  own?: true;
};

export const BRANDS = { cm: ["CM", "CM"], border: ["Border", "बॉर्डर"], tata: ["Tata Wiron", "टाटा वायरॉन"] } as const;
export type EnquiryBrand = keyof typeof BRANDS;

export type EnquiryItem = {
  slug: string;
  brandId?: EnquiryBrand | null;
  specs: SpecPick[];
  /** As typed: "500", "1,200". */
  amount?: string;
  unit?: QtyUnit;
};

/** Longest list one enquiry can carry, and longest text one choice can hold. */
export const MAX_ITEMS = 30;
export const MAX_TEXT = 80;

const tidy = (v: unknown, max = MAX_TEXT) =>
  typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max) : "";

/** Products folded into another one. A list saved on a phone, or a shared link, still names the old one. */
const MERGED: Record<string, string> = { "jhatka-dori": "jhatka-machine-fencing-wire" };

/**
 * An item from storage or from the form, checked field by field. Null when the product is no longer sold. Used on the
 * phone (old or damaged storage) and again on the server (nothing a browser sends is trusted).
 */
export function cleanItem(raw: unknown): EnquiryItem | null {
  let r = raw as Partial<EnquiryItem> | null;
  // The size choices belonged to the old product, so only the item and its quantity move over.
  if (r && typeof r.slug === "string" && Object.hasOwn(MERGED, r.slug)) r = { ...r, slug: MERGED[r.slug], specs: [] };
  if (!r || typeof r !== "object" || typeof r.slug !== "string" || !Object.hasOwn(productNames, r.slug)) return null;
  const specs: SpecPick[] = [];
  for (const s of Array.isArray(r.specs) ? r.specs.slice(0, 12) : []) {
    if (!s || typeof s.k !== "string" || !Object.hasOwn(SPEC_LABELS, s.k) || specs.some((x) => x.k === s.k)) continue;
    const en = tidy(s.en);
    if (en) specs.push({ k: s.k, en, hi: tidy(s.hi) || en, ...(s.own === true && ownWords(r.slug, s.k) ? { own: true as const } : {}) });
  }
  const amount = tidy(r.amount, 12);
  const unit = typeof r.unit === "string" && Object.hasOwn(UNIT_WORDS, r.unit) ? r.unit : undefined;
  const real = !!unit && !!quantityWords(amount, unit, "en");
  const brandId = typeof r.brandId === "string" && Object.hasOwn(BRANDS, r.brandId) ? r.brandId : null;
  // Choices that do not go together are dropped here, on the phone and on the server alike (content/specRules.ts).
  const kept = settle(r.slug, brandId, Object.fromEntries(specs.map((s) => [s.k, s.en])) as Picks, specs.filter((s) => s.own).map((s) => s.k));
  return {
    slug: r.slug,
    brandId,
    specs: specs.filter((s) => Object.hasOwn(kept, s.k)),
    ...(real ? { amount, unit } : {}),
  };
}

const ix = (lang: Lang) => (lang === "hi" ? 1 : 0);

/** "Brand: CM", "Height: 6 ft" … "Required length: 500 feet". */
export function itemRows(item: EnquiryItem, lang: Lang): [label: string, value: string][] {
  const i = ix(lang);
  const rows: [string, string][] = item.specs.map((s) => [SPEC_LABELS[s.k][i], s.en === NOT_SURE ? NOT_SURE_WORDS[lang] : s[lang]]);
  if (item.brandId) rows.unshift([SPEC_LABELS.make[i], BRANDS[item.brandId][i]]);
  const qty = item.unit ? quantityWords(item.amount ?? "", item.unit, lang) : "";
  // "500 feet" of fencing is a length to cover; "500 kg" is a quantity.
  const long = item.unit === "metre" || item.unit === "ft";
  if (qty) rows.push([long ? ["Required length", "कुल लंबाई"][i] : ["Quantity", "मात्रा"][i], qty]);
  return rows;
}

/** One line for lists, the email and the sheet: "Chain Link Fencing (Brand: CM, Height: 6 ft)". */
export function itemLine(item: EnquiryItem, lang: Lang): string {
  const rows = itemRows(item, lang);
  const name = productName(item.slug, lang);
  return rows.length ? `${name} (${rows.map((r) => r.join(": ")).join(", ")})` : name;
}

const SAY = {
  hello: ["Hello HM Ibrahim & Co.,", "नमस्ते एचएम इब्राहिम एंड कंपनी,"],
  town: ["Delivery location", "डिलीवरी स्थान"],
  end: ["Please share the available options and best quotation.", "कृपया उपलब्ध माल और रेट की जानकारी भेजें।"],
} as const;

/** Browsers and WhatsApp give up on very long links. Hindi letters take nine characters each once encoded. */
const LINK_LIMIT = 7000;
const fits = (s: string) => encodeURIComponent(s).length <= LINK_LIMIT;

/**
 * The WhatsApp message. Labelled lines for one item or a short list; a long list goes on one line per item, and a list
 * too long even for that says how many items are missing instead of being cut without a word.
 */
export function enquiryMessage(items: EnquiryItem[], lang: Lang, extra: { town?: string; notes?: string; reference?: string } = {}): string {
  const i = ix(lang);
  const town = tidy(extra.town);
  const tail = [
    ...(town ? [`${SAY.town[i]}: ${town}`] : []),
    ...(extra.reference ? [`${["Reference", "रेफ़रेंस"][i]}: ${extra.reference}`] : []),
    ...(extra.notes?.trim() ? [`${SPEC_LABELS.note[i]}: ${extra.notes.trim()}`] : []),
  ];
  const write = (head: string, body: string[]) => [SAY.hello[i], "", head, ...(body.length ? ["", ...body] : []), "", SAY.end[i]].join("\n");

  if (items.length <= 1) {
    const [one] = items;
    const name = one ? productName(one.slug, lang) : "";
    const head = one ? [`I would like a quotation for ${name}.`, `मुझे ${name} का रेट चाहिए।`][i] : ["I would like a quotation.", "मुझे रेट चाहिए।"][i];
    return write(head, [...(one ? itemRows(one, lang).map((r) => r.join(": ")) : []), ...tail]);
  }
  const head = ["I would like a quotation for these items:", "मुझे इस माल का रेट चाहिए:"][i];
  const block = (it: EnquiryItem, n: number) => [`${n + 1}. ${productName(it.slug, lang)}`, ...itemRows(it, lang).map((r) => r.join(": "))].join("\n");
  const full = write(head, [items.map(block).join("\n\n"), ...(tail.length ? ["", ...tail] : [])]);
  if (fits(full)) return full;
  for (let n = items.length; n > 0; n--) {
    const left = items.length - n;
    const lines = items.slice(0, n).map((it, k) => `${k + 1}. ${itemLine(it, lang)}`);
    if (left) lines.push([`and ${left} more ${left === 1 ? "item" : "items"}. Please ask me for the full list.`, `और ${left} आइटम। पूरी लिस्ट मुझसे माँग लीजिए।`][i]);
    const text = write(head, [...lines, ...tail]);
    if (fits(text)) return text;
  }
  return write(head, tail);
}

/** What a quote link can tell the form, in the order it is written. */
const DETAIL_KEYS = ["product", "category", "brand", "size", "qty", "location", "need"] as const;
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

/**
 * The item a quote link asks for: "#product=tmt-bars&brand=…&size=12+mm&qty=500+kg". A link followed on this site also
 * puts the full choice in the quotation list (lib/quoteList.ts); this is for links that were shared, saved or opened
 * in a new tab.
 */
export function itemFromDetails(q: URLSearchParams): EnquiryItem | null {
  const qty = (q.get("qty") ?? q.get("quantity") ?? "").trim();
  const m = qty.match(/^([\d.,]+)\s+(.+)$/);
  const unit = m && (Object.keys(UNIT_WORDS) as QtyUnit[]).find((u) => u === m[2] || Object.values(UNIT_WORDS[u]).includes(m[2]));
  const size = tidy([q.get("size"), unit ? "" : qty].filter(Boolean).join(", "));
  const brand = (q.get("brand") ?? "").toLowerCase();
  return cleanItem({
    slug: q.get("product") ?? "",
    brandId: (brand === "boarder" ? "border" : brand) as EnquiryBrand,
    specs: size ? [{ k: "size", en: size, hi: size }] : [],
    ...(m && unit ? { amount: m[1], unit } : {}),
  });
}

/** The same item as a link, for the address bar. */
export function quoteHrefFor(item: EnquiryItem, categorySlug?: string): string {
  const size = item.specs.filter((s) => s.en !== NOT_SURE).map((s) => (s.k === "size" || s.k === "note" ? s.en : `${SPEC_LABELS[s.k][0]} ${s.en}`)).join(", ");
  return quoteLink({ product: item.slug, category: categorySlug, brand: item.brandId, size: size.slice(0, MAX_TEXT), qty: item.unit ? quantityWords(item.amount ?? "", item.unit, "en") : "" });
}
