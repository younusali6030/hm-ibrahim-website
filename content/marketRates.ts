/**
 * Indore market rate shown on /indore/* pages: the midpoint of published market prices, dated, with the range it
 * came from. Owner decision D-018 (8 Nov 2026): publish the researched midpoint. These are market estimates, not the
 * shop's quote, and the page says so. lib/prices.ts decides from the date whether a rate is current, an earlier check
 * or too old to show; this file holds the words for each case.
 *
 * Update monthly in the owner's price sheet, tab "Indore market rates" (docs/price-sheet/README.md); the figures land in
 * content/prices.json. mid is (low + high) / 2.
 * Sources checked 2 Dec 2026 (TMT, chain link); perforated sheet last checked 8 Nov 2026:
 * - TMT: Tata nexarc Indore TMT price page (updated 9 Nov 2026; branded Fe 500D Tata Tiscon ₹64–70, JSW ₹65–72,
 *   Kamdhenu ₹64–72/kg retail; trade ₹57.7–58.1/kg); IndiaMART Indore TMT directory (updated 30 Nov 2026; JSW Fe 500D
 *   8 mm ₹55.50/kg, SAIL Fe 500D 10 mm ₹60/kg, Fe 500D 8 mm ₹62/kg). Range ₹55–72/kg.
 * - Chain link: IndiaMART Indore chain link directory (updated 30 Nov 2026; GI listings mostly ₹59–90/kg, e.g. Maurya
 *   ₹70, Himachal ₹73, Vansh ₹81, S.K. Hardware ₹82); TradeIndia Indore chain link fence page (undated, read 2 Dec 2026;
 *   GI ₹66–94/kg, e.g. Taj ₹66, Al Aqmar Tata ₹79, Maurya ₹80, Wiremate ₹82). Heavy-gauge, 1 inch and coated mesh
 *   (₹105–150/kg) left out. Range ₹60–85/kg.
 * - Perforated sheet (8 Nov 2026): plain MS sheet ₹70–92/kg (Aug 2026 metro average) plus a 10–25 % perforation adder,
 *   cross-checked with an MS perforated sheet listing at ₹120/kg: ₹90–130/kg.
 */
import type { IndorePageSlug } from "@/content/indorePages";
import { formatDay, marketRate } from "../lib/prices.ts";

type Bi = { en: string; hi: string };

export type MarketRate = {
  /** YYYY-MM-DD, India time. */
  asOf: string;
  low: number;
  high: number;
  /** (low + high) / 2. */
  mid: number;
  /** "past" is shown only as an earlier check, never as the rate now. */
  state: "current" | "past";
};

type MarketWords = {
  /** What the range covers, shown under the figure. */
  basis: Bi;
  /** Short product phrase for the FAQ question. */
  topic: Bi;
  /** How to get a quotation: always true, so it stands with or without a rate. */
  ask: Bi;
};

const ask = (en: string, hi: string): Bi => ({
  en: `${en} Ask whether GST and freight are included in the quotation or extra.`,
  hi: `${hi} कोटेशन में जीएसटी और भाड़ा शामिल हैं या अलग, यह भी पूछें।`,
});

/** The pages that carry a dated market rate. */
export const marketWords: Partial<Record<IndorePageSlug, MarketWords>> = {
  "tmt-bars": {
    basis: { en: "branded Fe 500D TMT bars, by brand and diameter", hi: "ब्रांडेड Fe 500D टीएमटी सरिया, ब्रांड और डायमीटर के हिसाब से" },
    topic: { en: "TMT bar (sariya)", hi: "सरिया" },
    ask: ask(
      "To get a sariya rate, send the size, grade, quantity and delivery PIN code.",
      "सरिया का रेट पूछने के लिए साइज़, ग्रेड, मात्रा और डिलीवरी का पिन कोड भेजें।",
    ),
  },
  "chain-link-fencing-jaali": {
    basis: { en: "GI chain link jali, by wire gauge and mesh opening", hi: "जीआई चेन लिंक जाली, तार की मोटाई और जाली के छेद के हिसाब से" },
    topic: { en: "chain link fencing (taar fencing jali)", hi: "चेन लिंक जाली (तार फेंसिंग)" },
    ask: ask(
      "To get a chain link rate, send the mesh opening, wire thickness, height, total length and delivery PIN code.",
      "चेन लिंक जाली का रेट पूछने के लिए खाने का साइज़, तार की मोटाई, ऊँचाई, कुल लंबाई और डिलीवरी का पिन कोड भेजें।",
    ),
  },
  "perforated-sheets": {
    basis: { en: "MS perforated sheet, by thickness and hole pattern", hi: "एमएस परफोरेटेड शीट, मोटाई और छेद के पैटर्न के हिसाब से" },
    topic: { en: "perforated sheet (chaddar jali)", hi: "चादर जाली (परफोरेटेड शीट)" },
    ask: ask(
      "To get a perforated sheet rate, send MS or GI, the thickness, hole size and pattern, sheet size, quantity and delivery PIN code.",
      "चादर जाली का रेट पूछने के लिए एमएस या जीआई, मोटाई, छेद का साइज़ और पैटर्न, शीट का साइज़, मात्रा और डिलीवरी का पिन कोड भेजें।",
    ),
  },
};

/** The rate a page may show now, or null. Call it while rendering, never once at the top of a file. */
export function marketRateNow(slug: string, now?: number): MarketRate | null {
  const r = slug in marketWords ? marketRate(slug, now) : null;
  return r && { ...r, mid: (r.low + r.high) / 2 };
}

/** "₹58.5", "₹73": one decimal only when needed. */
export function rupees(n: number): string {
  return `₹${Number.isInteger(n) ? n.toLocaleString("en-IN") : n.toFixed(1)}`;
}

/** "₹55–72". */
export function rupeeRange(r: { low: number; high: number }): string {
  return `${rupees(r.low)}–${rupees(r.high).slice(1)}`;
}

/** "₹55–72/kg (2 Dec 2026)": the range and the full day it was checked, for titles and descriptions. */
export function rateTag(r: Pick<MarketRate, "asOf" | "low" | "high">, hi: boolean): string {
  return `${rupeeRange(r)}/kg (${formatDay(r.asOf, hi)})`;
}

/**
 * Fill the "{rate}" token of a title or description (IndorePage.rateTitle / rateDescription). Only a current rate may
 * stand there; otherwise the page's evergreen title or description is used.
 */
export function withRate(template: string | undefined, fallback: string, r: MarketRate | null, hi: boolean): string {
  return template && r?.state === "current" ? template.replace("{rate}", rateTag(r, hi)) : fallback;
}

/** One sentence that dates a rate and calls it what it is. */
export function datedRate(slug: IndorePageSlug, r: MarketRate, hi: boolean): string {
  const w = marketWords[slug]!;
  const day = formatDay(r.asOf, hi);
  if (hi) {
    const range = `${day} को इंदौर बाज़ार में ${w.basis.hi}, लगभग ${rupeeRange(r)} प्रति किलो था।`;
    return r.state === "current"
      ? `${range} यह बाज़ार का अनुमान है, हमारा कोटेशन नहीं, और महीने के बीच भी बदल सकता है।`
      : `पिछली बार देखा गया भाव: ${range} यह बाज़ार का अनुमान है, हमारा कोटेशन नहीं, और उसके बाद भाव बदल सकता है।`;
  }
  const range = `on ${day} the Indore market rate for ${w.basis.en}, ran about ${rupeeRange(r)} per kg.`;
  return r.state === "current"
    ? `${range[0].toUpperCase()}${range.slice(1)} This is a market estimate, not our quote, and it can move within the month.`
    : `Earlier check: ${range} This was a market estimate, not our quote, and the rate may have changed since.`;
}

/** The rate question of the page. The answer always starts from what is true now, and any figure carries its date. */
export function marketRateFaq(slug: IndorePageSlug, r: MarketRate | null, hi: boolean): { question: string; answer: string } {
  const w = marketWords[slug]!;
  if (r?.state === "current")
    return hi
      ? { question: `इंदौर में ${w.topic.hi} का रेट क्या है?`, answer: `${datedRate(slug, r, hi)} ${w.ask.hi}` }
      : { question: `What is the ${w.topic.en} rate in Indore?`, answer: `${datedRate(slug, r, hi)} ${w.ask.en}` };
  const earlier = r ? ` ${datedRate(slug, r, hi)}` : "";
  return hi
    ? { question: `इंदौर में आज ${w.topic.hi} का रेट कैसे पता करें?`, answer: `रेट बाज़ार के साथ बदलता है, इसलिए उसी दिन का रेट हमसे फ़ोन या व्हाट्सएप पर पूछिए। ${w.ask.hi}${earlier}` }
    : { question: `How do I get today's ${w.topic.en} rate in Indore?`, answer: `The rate moves with the market, so call or WhatsApp us for that day's rate. ${w.ask.en}${earlier}` };
}
