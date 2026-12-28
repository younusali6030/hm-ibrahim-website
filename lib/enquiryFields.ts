import type { Product } from "../content/products";
import { CARD_FIRST, CARD_OWN, enquirySpecs, OPTION_HI, SIZE_MEANS } from "../content/enquirySpecs.ts";
import { marketSizes } from "../content/marketSizes.ts";
import { sheetKind } from "../components/product/specSheet.ts";
import { sizeGroups } from "./askChoices.ts";
import type { EnquiryBrand, SpecKey } from "./enquiry";

/** One question about a product. Each option: as shown on the button, as written in English, as written in Hindi. */
export type AskField = { k: SpecKey; options: [show: string, en: string, hi: string][]; /** Takes the customer's own words too ("Another"). One per card. */ own?: true };
/** main: buttons on the card. more: under "More details". */
export type AskFields = { main: AskField[]; more: AskField[] };
/** Smallest first, when every option is a measure in the same unit (`3/4"`, "6 ft", "25 x 50 mm"); otherwise as given. */
function inOrder(options: AskField["options"]): AskField["options"] {
  const unit = (v: string) => (/^\d/.test(v) ? v.replace(/[\d./ x]/g, "") : null);
  const first = options.length ? unit(options[0][0]) : null;
  if (first === null || options.some(([show]) => unit(show) !== first)) return options;
  const size = (v: string) => v.split(" x ").map((n) => { const [a, b] = n.match(/[\d./]+/)?.[0].split("/").map(Number) ?? [0]; return b ? a / b : a; });
  return [...options].sort(([a], [b]) => size(a)[0] - size(b)[0] || (size(a)[1] ?? 0) - (size(b)[1] ?? 0));
}

/** "any" is the list before a brand is chosen. */
export type AskFieldsByBrand = { any: AskFields } & Partial<Record<EnquiryBrand, AskFields>>;

/** `2"` → "2 inches", "2 x 2 in" → "2 x 2 inches". A bare quote mark is easily lost or misread in a message. */
export function writtenOut(v: string): string {
  return v
    .replace(/([\d.]+)"/g, (_, n: string) => `${n} ${Number(n) > 1 ? "inches" : "inch"}`)
    .replace(/(\d) in$/, "$1 inches")
    .replace(/(\d+)\/(\d+) inches/, "$1/$2 inch");
}

/** The same in Hindi. Millimetres and gauge numbers stay as the trade writes them. */
export function writtenHi(v: string, dictionary: (s: string) => string): string {
  if (OPTION_HI[v]) return OPTION_HI[v];
  // Sizes by rule, so that one unit is spelled one way; words from the dictionary.
  if (!/^\d/.test(v)) return dictionary(v);
  return writtenOut(v)
    .replace(/ inch(es)?/g, " इंच")
    .replace(/(\d) ft\b/g, "$1 फीट")
    .replace(/(\d) kg\b/g, "$1 किलो")
    .replace(/(\d) m\b/g, "$1 मीटर");
}

/** Everything that can be chosen for a product, per brand. Server only: `hindi` reads the full dictionary. */
export function askFields(product: Product, hindi: (s: string) => string): AskFieldsByBrand {
  const kind = sheetKind(product);
  const option = (v: string): AskField["options"][number] => [v, writtenOut(v), writtenHi(v, hindi)];
  const build = (brand?: EnquiryBrand): AskFields => {
    const sizes = (brand && product.brandVariants?.find((v) => v.brandId === brand)?.sizes) ?? product.sizes;
    const main: AskField[] = sizeGroups(sizes, kind).map((g) => ({ k: g.key === "size" ? (SIZE_MEANS[product.slug] ?? "size") : g.key, options: g.options.map(option) }));
    const more: AskField[] = (enquirySpecs[product.slug] ?? []).flatMap((c) => {
      const options = brand === "tata" && c.tata !== undefined ? c.tata : c.options;
      return options?.length && !main.some((m) => m.k === c.k) ? [{ k: c.k, options: options.map(option) }] : [];
    });
    // The standard sizes the trade makes: added to a question already asked, or asked under "More details".
    for (const c of marketSizes[product.slug]?.ask ?? []) {
      const wanted = brand === "tata" ? c.tata : c.options;
      if (!wanted?.length) continue;
      const asked = [...main, ...more].find((f) => f.k === c.k);
      if (!asked) more.push({ k: c.k, options: wanted.map(option) });
      else asked.options = inOrder([...asked.options, ...wanted.filter((v) => !asked.options.some(([show]) => show === v)).map(option)]);
    }
    // Tata steel is obtained on request; where Tata Wiron is a brand button already, it is not asked twice.
    if ((product.tataOfficial || product.tataAvailable) && !product.brandVariants?.length && !more.some((f) => f.k === "make")) more.push({ k: "make", options: ["Tata", "Any brand"].map(option) });
    const card = CARD_FIRST[product.slug]?.flatMap((k) => [...main, ...more].find((f) => f.k === k) ?? []);
    const all = card?.length
      ? { main: card, more: [...main, ...more].filter((f) => !card.includes(f)) }
      : // Nothing on the size list: the first two questions move up to the card.
        main.length ? { main, more } : { main: more.slice(0, 2), more: more.slice(2) };
    const own = all.main.find((f) => f.k === CARD_OWN[product.slug]) ?? all.main[0];
    if (own) own.own = true;
    return all;
  };
  return { any: build(), ...Object.fromEntries((product.brandVariants ?? []).map((v) => [v.brandId, build(v.brandId)])) };
}
