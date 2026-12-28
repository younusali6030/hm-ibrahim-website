/**
 * Rules for the owner's price sheet. Pure functions, no network: scripts/pull-prices.mjs uses them on every build and
 * tests/priceSheet.test.mjs guards them. The sheet's own "Check" column repeats the same rules in formulas.
 */
export const UNITS = ["kg", "metre", "sq m", "piece"];
/** A price more than this many times above or below the one on record is taken for a typing mistake (an extra zero). */
export const BIG_JUMP = 4;
/** Their Hindi price line is written for this unit only (lib/localize.ts). */
export const FIXED_UNIT = new Set(["pigeon-spikes", "sr-hoe-faurdha-with-handle"]);

export const PRICE_TAB = "Prices";
export const MARKET_TAB = "Indore market rates";

/** Sheet code of a row: the product's slug, or slug#2 for a second price line. */
export const codeOf = (slug, i) => (i ? `${slug}#${i + 1}` : slug);

const blank = (v) => v === undefined || v === null || String(v).trim() === "";
const num = (v) => {
  if (typeof v === "number") return v;
  const s = String(v).replace(/[₹,\s]/g, "");
  return /^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
};
/** Google and Excel both count days from 30 Dec 1899. */
const isoDate = (v) => {
  if (typeof v === "number" && v > 0) return new Date(Math.round((v - 25569) * 86400000)).toISOString().slice(0, 10);
  const s = String(v ?? "").trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) ? s : null;
};

/** Rows as objects keyed by the header text, so moved columns still work. Rows without a code are ignored. */
function table(values, tab, needed, problems, optional = []) {
  const head = (values?.[0] ?? []).map((h) => String(h).trim());
  const missing = needed.filter((n) => !head.includes(n));
  if (missing.length) {
    problems.push(`Tab "${tab}": column heading missing: ${missing.join(", ")}`);
    return new Map();
  }
  const rows = new Map();
  values.slice(1).forEach((r, i) => {
    const row = Object.fromEntries([...needed, ...optional.filter((n) => head.includes(n))].map((n) => [n, r[head.indexOf(n)]]));
    const code = String(row.Code ?? "").trim();
    if (!code) {
      if (!blank(row.Low) || !blank(row.High)) problems.push(`Tab "${tab}", row ${i + 2}: has a price but no code`);
      return;
    }
    if (rows.has(code)) problems.push(`Tab "${tab}", row ${i + 2}: ${code} is there twice`);
    rows.set(code, row);
  });
  return rows;
}

function checkRange(name, row, was, problems) {
  const low = num(row.Low);
  const high = num(row.High);
  if (blank(row.Low) || blank(row.High) || Number.isNaN(low) || Number.isNaN(high)) problems.push(`${name}: type a number in both Low and High`);
  else if (low <= 0 || !Number.isInteger(low) || !Number.isInteger(high)) problems.push(`${name}: whole rupees only`);
  else if (high < low) problems.push(`${name}: Low is more than High`);
  else {
    const far = (a, b) => b && (a > b * BIG_JUMP || a < b / BIG_JUMP);
    if (was && (far(low, was.low) || far(high, was.high))) problems.push(`${name}: ₹${low}–${high} is very different from ₹${was.low}–${was.high}, check the zeros`);
  }
  return { low, high };
}

/**
 * @param current content/prices.json as it stands: it decides which products exist, their notes, and what "very different" means
 * @param today YYYY-MM-DD, India time
 * @returns {{ prices: object | null, problems: string[], changed: string[] }} prices is null when anything is wrong
 */
export function readPriceSheet({ prices: priceValues, market: marketValues }, current, today) {
  const problems = [];
  const changed = [];
  const next = { products: {}, market: {} };

  const rows = table(priceValues, PRICE_TAB, ["Low", "High", "Per", "Code"], problems, ["Checked on"]);
  const known = new Set();
  for (const [slug, lines] of Object.entries(current.products)) {
    next.products[slug] = lines.map((was, i) => {
      const code = codeOf(slug, i);
      known.add(code);
      const row = rows.get(code);
      if (!row) {
        // A price added on the website first ("new") must not stop the build while the owner's sheet has no row for it yet.
        if (rows.size && !was.new) problems.push(`${code}: row is missing from the sheet`);
        return was;
      }
      const unit = String(row.Per ?? "").trim();
      if (!UNITS.includes(unit)) problems.push(`${code}: "Per" must be one of ${UNITS.join(", ")}`);
      else if (FIXED_UNIT.has(slug) && unit !== was.unit) problems.push(`${code}: "Per" must stay ${was.unit}`);
      const none = blank(row.Low) && blank(row.High);
      const { low, high } = none ? { low: null, high: null } : checkRange(code, row, unit === was.unit ? was : null, problems);
      // Optional: a price with a date is shown with it, and taken off the site 90 days later (lib/prices.ts).
      const dated = !none && !blank(row["Checked on"]);
      const checked = dated ? isoDate(row["Checked on"]) : undefined;
      if (dated && (!checked || checked > today)) problems.push(`${code}: "Checked on" must be a date, not in the future`);
      if (low !== was.low || high !== was.high || unit !== was.unit || checked !== was.checked) changed.push(code);
      const { checked: _, ...rest } = was;
      return { ...rest, low, high, unit, ...(checked ? { checked } : {}) };
    });
    const empty = next.products[slug].filter((r) => r.low === null).length;
    if (empty && empty !== lines.length) problems.push(`${slug}: fill all its price rows, or leave all of them empty`);
  }
  for (const code of rows.keys()) if (!known.has(code)) problems.push(`${code}: not a product on the website`);

  const market = table(marketValues, MARKET_TAB, ["Low", "High", "Checked on", "Code"], problems);
  for (const [slug, was] of Object.entries(current.market)) {
    const row = market.get(slug);
    if (!row) {
      if (market.size) problems.push(`${slug}: row is missing from "${MARKET_TAB}"`);
      continue;
    }
    const { low, high } = checkRange(`${slug} (market)`, row, was, problems);
    if (low === high) problems.push(`${slug} (market): Low and High must differ`);
    const asOf = isoDate(row["Checked on"]);
    if (!asOf || asOf > today) problems.push(`${slug} (market): "Checked on" must be a date, not in the future`);
    if (low !== was.low || high !== was.high || asOf !== was.asOf) changed.push(`${slug} (market)`);
    next.market[slug] = { asOf, low, high };
  }
  for (const code of market.keys()) if (!(code in current.market)) problems.push(`${code}: not a page with a market rate`);

  return { prices: problems.length ? null : next, problems, changed };
}

/** One product per line, so a price change is one readable line in the history. */
export function printPrices({ products, market }) {
  const block = (o) => Object.entries(o).map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(",\n");
  return `{\n  "products": {\n${block(products)}\n  },\n  "market": {\n${block(market)}\n  }\n}\n`;
}
