import { LISTED, OWN_WORDS, SPEC_RULES } from "../content/specRules.ts";
import type { EnquiryBrand, SpecKey } from "./enquiry";

/** The words chosen, by question. */
export type Picks = Partial<Record<SpecKey, string>>;
type Rules = { hidden: Set<SpecKey>; only: Partial<Record<SpecKey, string[]>> };

const applies = (r: (typeof SPEC_RULES)[string][number], brand: EnquiryBrand | null | undefined, picks: Picks) =>
  (!r.brand || r.brand.includes(brand ?? "none")) && Object.entries(r.when ?? {}).every(([k, v]) => v.includes(picks[k as SpecKey] ?? ""));

/** What the brand and the answers so far leave open. */
export function limits(slug: string, brand: EnquiryBrand | null | undefined, picks: Picks): Rules {
  const out: Rules = { hidden: new Set(), only: {} };
  for (const r of rulesOf(slug)) {
    if (!applies(r, brand, picks)) continue;
    r.hide?.forEach((k) => out.hidden.add(k));
    for (const [k, v] of Object.entries(r.only ?? {}) as [SpecKey, string[]][]) out.only[k] = out.only[k]?.filter((x) => v.includes(x)) ?? v;
  }
  return out;
}
const rulesOf = (slug: string) => (Object.hasOwn(SPEC_RULES, slug) ? SPEC_RULES[slug] : []);

/** Can the customer write this one in their own words, even when the words equal a size we list for another brand? */
export const ownWords = (slug: string, k: SpecKey) => Object.hasOwn(OWN_WORDS, slug) && OWN_WORDS[slug].includes(k);

/** Is it one of our own listed sizes, and not something the customer wrote or a calculator worked out? */
const listed = (slug: string, k: SpecKey, v: string) => !!LISTED[slug]?.[k]?.includes(v) || rulesOf(slug).some((r) => r.only?.[k]?.includes(v));

/**
 * The answers that still go together. Rules are in question order, so one pass settles them. "own" names the question
 * answered in the customer's own words.
 */
export function settle(slug: string, brand: EnquiryBrand | null | undefined, picks: Picks, own: readonly SpecKey[] = []): Picks {
  const next = { ...picks };
  for (const r of rulesOf(slug)) {
    if (!applies(r, brand, next)) continue;
    // A line of details from a shared link travels as "size": it stays. A listed mark such as 5M does not.
    for (const k of r.hide ?? []) if (!own.includes(k) && !(k === "size" && next.size && !MARKS.test(next.size))) delete next[k];
    for (const [k, v] of Object.entries(r.only ?? {}) as [SpecKey, string[]][]) {
      const p = next[k];
      if (p && !v.includes(p) && !own.includes(k) && listed(slug, k, p)) delete next[k];
    }
  }
  return next;
}
/** The sizes that a rule hides as a whole: SR hammer marks, Tata Wiron's binding wire list, and "not sure". */
const MARKS = /^(\d+M|0\.\d\d mm|1\.22 mm|\?)$/;
