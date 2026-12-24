/**
 * Indore market rate shown on /indore/* pages: the midpoint of published market prices, dated, with the range it
 * came from. Owner decision D-018 (8 Nov 2026): publish the researched midpoint. These are market estimates, not the
 * shop's quote, and the page says so. Product pages keep the owner's own indicativeRate (content/products.ts).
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
import prices from "./prices.json" with { type: "json" };

export type MarketRate = {
  /** YYYY-MM-DD, India time. */
  asOf: string;
  low: number;
  high: number;
  mid: number;
  unit: "kg";
  /** What the range covers, shown under the figure. */
  basis: { en: string; hi: string };
  /** Short product phrase for the FAQ question. */
  topic: { en: string; hi: string };
};

function dated(slug: keyof typeof prices.market): Pick<MarketRate, "asOf" | "low" | "high" | "mid"> {
  const { asOf, low, high } = prices.market[slug];
  return { asOf, low, high, mid: (low + high) / 2 };
}

export const marketRates: Partial<Record<IndorePageSlug, MarketRate>> = {
  "tmt-bars": {
    ...dated("tmt-bars"),
    unit: "kg",
    basis: { en: "branded Fe 500D TMT bars, by brand and diameter", hi: "ब्रांडेड Fe 500D टीएमटी सरिया, ब्रांड और डायमीटर के हिसाब से" },
    topic: { en: "TMT bars (sariya)", hi: "सरिया" },
  },
  "chain-link-fencing-jaali": {
    ...dated("chain-link-fencing-jaali"),
    unit: "kg",
    basis: { en: "GI chain link jali, by wire gauge and mesh opening", hi: "जीआई चेन लिंक जाली, तार की मोटाई और जाली के छेद के हिसाब से" },
    topic: { en: "chain link fencing (taar fencing jali)", hi: "चेन लिंक जाली (तार फेंसिंग)" },
  },
  "perforated-sheets": {
    ...dated("perforated-sheets"),
    unit: "kg",
    basis: { en: "MS perforated sheet, by thickness and hole pattern", hi: "एमएस परफोरेटेड शीट, मोटाई और छेद के पैटर्न के हिसाब से" },
    topic: { en: "perforated sheet (chaddar jali)", hi: "चादर जाली (परफोरेटेड शीट)" },
  },
};

const MONTHS_HI = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"];
const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "8 Nov 2026" / "8 नवंबर 2026", without depending on the server's locale data. */
export function formatAsOf(asOf: string, hi: boolean): string {
  const [y, m, d] = asOf.split("-").map(Number);
  return `${d} ${(hi ? MONTHS_HI : MONTHS_EN)[m - 1]} ${y}`;
}

/** "₹58.5", "₹73": one decimal only when needed. */
export function rupees(n: number): string {
  return `₹${Number.isInteger(n) ? n.toLocaleString("en-IN") : n.toFixed(1)}`;
}

/**
 * "₹55–72/kg (Dec 2026)" / "₹55–72/kg (दिसंबर 2026)": the range and month a rate page puts in its title and
 * description (IndorePage.rateTitle / rateDescription, "{rate}" token), built from the same numbers as the box.
 */
export function rateTag(r: MarketRate, hi: boolean): string {
  const [y, m] = r.asOf.split("-").map(Number);
  return `${rupees(r.low)}–${rupees(r.high).slice(1)}/kg (${(hi ? MONTHS_HI : MONTHS_EN)[m - 1]} ${y})`;
}

/** Fill the "{rate}" token; without a rate the fallback text is used instead. */
export function withRate(template: string | undefined, fallback: string, r: MarketRate | undefined, hi: boolean): string {
  return template && r ? template.replace("{rate}", rateTag(r, hi)) : fallback;
}

/** The FAQ every rate page carries, built from the same numbers as the box so they never disagree. */
export function marketRateFaq(r: MarketRate, hi: boolean): { question: string; answer: string } {
  const date = formatAsOf(r.asOf, hi);
  return hi
    ? {
        question: `इंदौर में आज ${r.topic.hi} का रेट क्या है?`,
        answer: `${date} को इंदौर बाज़ार में ${r.basis.hi} लगभग ${rupees(r.low)}–${rupees(r.high)} प्रति किलो चल रहा था, यानी बीच का भाव लगभग ${rupees(r.mid)} प्रति किलो। यह बाज़ार का अनुमान है, हमारा कोटेशन नहीं, और महीने के बीच भी बदल सकता है। आज का रेट फ़ोन या व्हाट्सएप पर पूछिए।`,
      }
    : {
        question: `What is the ${r.topic.en} rate in Indore today?`,
        answer: `On ${date} the Indore market rate for ${r.basis.en} ran about ${rupees(r.low)}–${rupees(r.high)} per kg, a midpoint of about ${rupees(r.mid)} per kg. This is a market estimate, not our quote, and it can move within the month. Call or WhatsApp us for today's rate.`,
      };
}
