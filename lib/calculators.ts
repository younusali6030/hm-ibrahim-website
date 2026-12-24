/**
 * Quantity rules behind the calculators in the guides and on the product pages (components/calc).
 * Each rule is the one its guide states; tests/calculators.test.mjs holds the two together. Quantities only, never a price.
 */
export type LengthUnit = "ft" | "m";
export const FT = 0.3048;
export const toMetres = (n: number, unit: LengthUnit) => (unit === "ft" ? n * FT : n);

/** "12.5", "1,200 ft" or Hindi digits typed into a box becomes a number; anything unreadable is 0. */
export function readNumber(text: string): number {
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

export function fence(o: { perimeter: number; gates: number; spacing: number; lines: number; mesh: boolean }) {
  const run = Math.max(0, o.perimeter - o.gates);
  if (!run) return null;
  return {
    run,
    rolls: o.mesh ? up((run * (1 + MESH_EXTRA)) / ROLL_METRES) : 0,
    barbed: up(run * o.lines),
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

/** Steel wire weighs d² ÷ 162 kg per metre, like a bar. */
export const wireKgPerMetre = (swg: Swg) => (SWG_MM[swg] * SWG_MM[swg]) / 162;
