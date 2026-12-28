/**
 * Old addresses that carried details after "?" (TASK-037, Dec 2026).
 *
 * Google treated every "/contact?product=…" and "/products?q=…" as a page of its own: 218 copies beside 262 real pages.
 * The form and the product list now read those details after "#", which search engines ignore. This file says where an
 * old address went, so saved and shared links keep working and Google is told that each copy has moved for good.
 * Used by proxy.ts, so it must stay small: no catalogue import. tests/crawlPaths.test.mjs keeps the list true.
 */
const DETAILS: Record<string, readonly string[]> = {
  "/contact": ["product", "category", "brand", "size", "qty", "quantity", "location"],
  "/products": ["q", "tata", "category"],
};

/** ?category= values that have a page of their own; the old names are the ones next.config.mjs also redirects. */
export const RANGE_PAGES: Record<string, string> = {
  "structural-items": "structural-items",
  "fencing-material": "fencing-material",
  wiremesh: "wiremesh",
  "welded-mesh": "welded-mesh",
  "perforated-sheets": "perforated-sheets",
  wires: "wires",
  "construction-tools": "construction-tools",
  nails: "nails",
  "safety-nets-equipments": "safety-nets-equipments",
  "iron-steel": "structural-items",
  "frp-bars": "structural-items",
  fibermesh: "structural-items",
  "chicken-mesh": "wiremesh",
  "plastic-hexa": "wiremesh",
};

/** Where an old address lives now, or null when nothing has moved. Other parameters (utm_source…) stay after "?". */
export function movedAddress(pathname: string, search: URLSearchParams): { pathname: string; search: string; hash: string } | null {
  // The quote form moved to /contact. Handled here, not in next.config.mjs, so that an old /quote?product=x link takes
  // one redirect instead of two.
  const quote = pathname.match(/^(\/hi)?\/quote$/);
  if (quote) {
    const to = `${quote[1] ?? ""}/contact`;
    return movedAddress(to, search) ?? { pathname: to, search: search.toString(), hash: "" };
  }
  const m = pathname.match(/^(\/hi)?(\/contact|\/products)$/);
  if (!m) return null;
  const rest = new URLSearchParams(search);
  const details = new URLSearchParams();
  for (const key of DETAILS[m[2]]) {
    const value = rest.get(key);
    if (value) details.set(key, value);
    rest.delete(key);
  }
  if (!details.toString()) return null;
  const home = m[1] ?? "";
  // A list filtered by one range only is that range's page.
  const range = Object.hasOwn(RANGE_PAGES, details.get("category") ?? "") ? RANGE_PAGES[details.get("category") ?? ""] : null;
  if (m[2] === "/products" && range && !details.has("q") && !details.has("tata")) {
    return { pathname: `${home}/categories/${range}`, search: rest.toString(), hash: "" };
  }
  return { pathname, search: rest.toString(), hash: details.toString() };
}
