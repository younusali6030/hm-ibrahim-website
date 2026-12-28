import type { Product } from "../content/products";
import { enquirySpecs, OPTION_HI, SIZE_MEANS } from "../content/enquirySpecs.ts";
import { sheetKind } from "../components/product/specSheet.ts";
import { sizeGroups } from "./askChoices.ts";
import type { EnquiryBrand, SpecKey } from "./enquiry";

/** One question about a product. Each option: as shown on the button, as written in English, as written in Hindi. */
export type AskField = { k: SpecKey; options: [show: string, en: string, hi: string][] };
/** main: buttons on the card. more: under "More details". */
export type AskFields = { main: AskField[]; more: AskField[] };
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
    // Tata steel is obtained on request; where Tata Wiron is a brand button already, it is not asked twice.
    if ((product.tataOfficial || product.tataAvailable) && !product.brandVariants?.length) more.push({ k: "make", options: ["Tata", "Any brand"].map(option) });
    // Nothing on the size list: the first two questions move up to the card.
    return main.length ? { main, more } : { main: more.slice(0, 2), more: more.slice(2) };
  };
  return { any: build(), ...Object.fromEntries((product.brandVariants ?? []).map((v) => [v.brandId, build(v.brandId)])) };
}
