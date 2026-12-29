/**
 * Quantity rules behind the calculators in the guides and on the product pages (components/calc).
 * Each rule is the one its guide states; tests/calculators.test.mjs holds the two together. Quantities only, never a price.
 */
export type LengthUnit = "ft" | "m";
export const FT = 0.3048;
export const toMetres = (n: number, unit: LengthUnit) => (unit === "ft" ? n * FT : n);

/** "12.5", "1,200 ft" or Hindi digits typed into a box becomes a number; anything unreadable, negative or over a million is 0. */
export function readNumber(text: string): number {
  if (/^\s*[-\u2212]/.test(text)) return 0; // no length, count or rate is below zero
  const s = text.replace(/[\u0966-\u096f]/g, (d) => String(d.charCodeAt(0) - 0x0966)).replace(/,/g, "");
  const n = Number(s.match(/\d+(\.\d+)?|\.\d+/)?.[0] ?? 0);
  return n < 1e6 ? n : 0;
}

/** Rounding up must not add one because of a stray 0.0000001. */
const up = (n: number) => Math.max(0, Math.ceil(n - 1e-6));

/* Fence. Roll length: "15 m, CM and Border" in content/products.ts. */
export const ROLL_METRES = 15;
export const MESH_EXTRA = 0.05;
/** Corner and gate posts. */
export const EXTRA_POSTS = 4;

/** `extra` is the allowance for joints and tying, on the jali. `wireExtra` is the same on the barbed wire: none unless it is asked for. */
export function fence(o: { perimeter: number; gates: number; spacing: number; lines: number; mesh: boolean; extra?: number; wireExtra?: number }) {
  const run = Math.max(0, o.perimeter - o.gates);
  if (!run) return null;
  return {
    run,
    rolls: o.mesh ? up((run * (1 + (o.extra ?? MESH_EXTRA))) / ROLL_METRES) : 0,
    barbed: up(run * o.lines * (1 + (o.wireExtra ?? 0))),
    posts: up(run / o.spacing) + EXTRA_POSTS,
  };
}

/** Cover blocks for a slab: one per square of the grid, 10% extra, rounded up to the next ten. */
export const BLOCK_EXTRA = 0.1;
export function coverBlocks(squareMetres: number, spacing: number): number {
  return up(((squareMetres / (spacing * spacing)) * (1 + BLOCK_EXTRA)) / 10) * 10;
}

/** Pigeon net, in feet: 6 inches more on every side so it can be pulled tight. */
export const NET_MARGIN_FT = 0.5;
export const NET_MAX_WIDTH_FT = 20;
export function net(width: number, height: number, count: number) {
  if (!width || !height || !count) return null;
  const tidy = (n: number) => Math.round(n * 10) / 10;
  const w = tidy(width + 2 * NET_MARGIN_FT);
  const h = tidy(height + 2 * NET_MARGIN_FT);
  return { w, h, area: up(w * h * count), joined: Math.min(w, h) > NET_MAX_WIDTH_FT };
}

/** SWG in mm, as in the wire gauge guide. */
export const SWG_MM = { 8: 4.06, 10: 3.25, 12: 2.64, 14: 2.03, 16: 1.63, 18: 1.22 } as const;
export type Swg = keyof typeof SWG_MM;
export const GI_GAUGES: Swg[] = [8, 10, 12, 14, 16, 18];
export const BINDING_GAUGES: Swg[] = [16, 18];

/** Wire gauges in mm: gauge, SWG (Imperial), BWG (Birmingham). Compared with published tables on 28 December 2026. */
export const GAUGE_MM: readonly (readonly [number, number, number])[] = [
  [1, 7.62, 7.62], [2, 7.01, 7.21], [3, 6.4, 6.58], [4, 5.89, 6.05], [5, 5.38, 5.59], [6, 4.88, 5.16], [7, 4.47, 4.57], [8, 4.06, 4.19],
  [9, 3.66, 3.76], [10, 3.25, 3.4], [11, 2.95, 3.05], [12, 2.64, 2.77], [13, 2.34, 2.41], [14, 2.03, 2.11], [15, 1.83, 1.83], [16, 1.63, 1.65],
  [17, 1.42, 1.47], [18, 1.22, 1.24], [19, 1.02, 1.07], [20, 0.91, 0.89], [21, 0.81, 0.81], [22, 0.71, 0.71], [23, 0.61, 0.64], [24, 0.56, 0.56],
];
/** The gauge closest to a measured thickness, in both systems. Null outside the table (thinner than 24 or thicker than 1). */
export function nearestGauge(mm: number) {
  if (!(mm >= 0.53) || mm > 7.95) return null;
  const pick = (col: 1 | 2) => GAUGE_MM.reduce((best, g) => (Math.abs(g[col] - mm) < Math.abs(best[col] - mm) ? g : best));
  const [s, b] = [pick(1), pick(2)];
  return { swg: s[0], swgMm: s[1], bwg: b[0], bwgMm: b[2] };
}

/** Steel wire weighs d² ÷ 162 kg per metre, like a bar. */
export const wireKgPerMetre = (swg: Swg) => (SWG_MM[swg] * SWG_MM[swg]) / 162;

/** Boundary in metres of a square of this many square metres. Only an assumption: every other shape has a longer one. */
export const squareSide = (squareMetres: number) => 4 * Math.sqrt(squareMetres);

/** Barbed wire: kilos and coils for a length, from the least and most grams a metre may weigh (IS 278:2009). */
export function barbedNeed(metres: number, grams: readonly [number, number], coilKg: number) {
  const kg: [number, number] = [(metres * grams[0]) / 1000, (metres * grams[1]) / 1000];
  return { kg, coils: [up(kg[0] / coilKg), up(kg[1] / coilKg)] as [number, number] };
}

/** The other way round: how much fence the wire already bought will make. The heavier the wire, the shorter it runs. */
export function barbedReach(kg: number, grams: readonly [number, number], lines: number, extra: number) {
  const wire: [number, number] = [(kg * 1000) / grams[1], (kg * 1000) / grams[0]];
  const each = lines * (1 + extra);
  return { wire, fence: [wire[0] / each, wire[1] / each] as [number, number] };
}

/** Cost of parts at the rates a visitor typed. Null when nothing is priced. */
export function ownCost(parts: { low: number; high: number; rate: number }[]): [number, number] | null {
  if (!parts.length) return null;
  return parts.reduce<[number, number]>((sum, p) => [sum[0] + p.low * p.rate, sum[1] + p.high * p.rate], [0, 0]);
}
/** "₹9,200" or "₹9,200–10,720", to the rupee. */
export function rupees([low, high]: [number, number]): string {
  const [a, b] = [low, high].map((n) => Math.round(n).toLocaleString("en-IN"));
  return a === b ? `₹${a}` : `₹${a}–${b}`;
}

/** Chain link: rolls to buy, the area they cover and what they weigh. */
export function chainLink(o: { run: number; heightM: number; kgPerSqM: number; extra: number; roll: number }) {
  if (!(o.run > 0)) return null;
  const rolls = up((o.run * (1 + o.extra)) / o.roll);
  const area = rolls * o.roll * o.heightM;
  return { rolls, area, kg: area * o.kgPerSqM };
}
