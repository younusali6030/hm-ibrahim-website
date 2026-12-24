import type { SheetKind } from "../components/product/specSheet";
import type { RateUnit } from "./indicativeRate";

/**
 * What the buyer can pick on a product page. Sizes come only from the product's own `sizes` list in
 * content/products.ts; when that list holds nothing pickable the page asks for the size in words instead.
 */
export type SizeKey = "opening" | "size" | "gauge" | "height" | "length" | "coil";
export type SizeGroup = { key: SizeKey; options: string[] };

const ORDER: SizeKey[] = ["opening", "size", "gauge", "height", "length", "coil"];
const NOT_A_SIZE = /as per|subject to|available in|sold as|^packing/i;

export function sizeGroups(sizes: string[] | undefined, kind: SheetKind): SizeGroup[] {
  const groups = new Map<SizeKey, string[]>();
  // "Mesh: 1\"", "2\"", "Height: 3 ft", "4 ft": a label holds until the next one.
  let label: SizeKey | null = null;
  for (const raw of sizes ?? []) {
    if (/^packing/i.test(raw)) {
      label = null;
      continue;
    }
    if (NOT_A_SIZE.test(raw)) continue;
    const m = raw.match(/^([^:]+):\s*(.+)$/);
    if (m) label = /height/i.test(m[1]) ? "height" : /mesh|opening/i.test(m[1]) ? "opening" : /coil/i.test(m[1]) ? "coil" : null;
    const value = (m ? m[2] : raw)
      .replace(/\s+(cover|diameter)$/i, "")
      .replace(/\s*\(stocked\)$/i, "")
      .replace(/^([\d.]+) mm x ([\d.]+) mm$/, "$1 x $2 mm")
      .trim();
    const key: SizeKey =
      label ?? (/\b(swg|bwg)\b/i.test(value) ? "gauge" : /\bft$/.test(value) ? "length" : / x /.test(value) && kind === "mesh" ? "opening" : "size");
    const list = groups.get(key) ?? [];
    if (value && !list.includes(value)) list.push(value);
    groups.set(key, list);
  }
  return ORDER.flatMap((key) => {
    const options = groups.get(key);
    return options && options.length > 1 ? [{ key, options }] : [];
  });
}

export const SIZE_QUESTION: Record<SizeKey, { en: string; hi: string }> = {
  opening: { en: "Which mesh opening?", hi: "जाली का छेद कितना?" },
  size: { en: "Which size?", hi: "कौन सा साइज़?" },
  gauge: { en: "Which gauge?", hi: "कौन सा गेज?" },
  height: { en: "How high?", hi: "कितनी ऊँचाई?" },
  length: { en: "Which length?", hi: "कितनी लंबाई?" },
  coil: { en: "Which coil?", hi: "कौन सी कॉइल?" },
};

/** The picks as they are written in the message: `2" mesh, 5 ft high`. */
export function sizeWords(picks: Partial<Record<SizeKey, string>>, lang: "en" | "hi"): string {
  const hi = lang === "hi";
  const say: Partial<Record<SizeKey, (v: string) => string>> = {
    opening: (v) => (hi ? `${v} जाली` : `${v} mesh`),
    height: (v) => (hi ? `${v} ऊँची` : `${v} high`),
    length: (v) => (hi ? `${v} लंबाई` : `${v} long`),
    coil: (v) => (hi ? `${v} कॉइल` : `${v} coil`),
  };
  return ORDER.flatMap((k) => (picks[k] ? [say[k]?.(picks[k]!) ?? picks[k]!] : [])).join(", ");
}

export type QtyUnit = "kg" | "tonne" | "metre" | "ft" | "sq m" | "roll" | "coil" | "sheet" | "piece" | "packet";

export const UNIT_WORDS: Record<QtyUnit, { one: string; many: string; hi: string }> = {
  kg: { one: "kg", many: "kg", hi: "किलो" },
  tonne: { one: "tonne", many: "tonnes", hi: "टन" },
  metre: { one: "metre", many: "metres", hi: "मीटर" },
  ft: { one: "foot", many: "feet", hi: "फुट" },
  "sq m": { one: "sq m", many: "sq m", hi: "वर्ग मीटर" },
  roll: { one: "roll", many: "rolls", hi: "रोल" },
  coil: { one: "coil", many: "coils", hi: "कॉइल" },
  sheet: { one: "sheet", many: "sheets", hi: "शीट" },
  piece: { one: "piece", many: "pieces", hi: "पीस" },
  packet: { one: "packet", many: "packets", hi: "पैकेट" },
};

const UNITS: Record<SheetKind, QtyUnit[]> = {
  section: ["kg", "tonne", "piece"],
  wire: ["kg", "coil"],
  rope: ["metre", "kg", "coil"],
  mesh: ["roll", "metre", "ft", "sq m"],
  net: ["metre", "ft", "sq m", "piece"],
  sheet: ["sheet", "kg"],
  tool: ["piece"],
  nails: ["kg", "packet"],
};

/** The units this kind of item is bought in, always including the one its rate is quoted in. */
export function quantityUnits(kind: SheetKind, rateUnit: RateUnit | null): QtyUnit[] {
  const list = UNITS[kind];
  return rateUnit && !list.includes(rateUnit) ? [rateUnit, ...list] : list;
}

/** "500 kg", "1 roll", "5 रोल". Empty unless a real amount was typed. */
export function quantityWords(amount: string, unit: QtyUnit, lang: "en" | "hi"): string {
  const n = Number(amount.replace(/,/g, ""));
  if (!amount.trim() || !Number.isFinite(n) || n <= 0) return "";
  const w = UNIT_WORDS[unit];
  return `${amount.trim()} ${lang === "hi" ? w.hi : n === 1 ? w.one : w.many}`;
}
