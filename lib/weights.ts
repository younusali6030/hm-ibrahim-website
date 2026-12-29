/**
 * Weights and conversions behind the size tables, the guides and the calculators. Small on purpose: the calculators run on
 * the visitor's phone, so nothing large may be imported here (the tables themselves are in lib/sizeTables.ts).
 * Every formula, its source and a worked example: private/phase-3d/CALCULATOR-FORMULAS-AND-SOURCES.md; tests/weights.test.mjs.
 */
const n = (x: number) => x.toLocaleString("en-IN");
/** Rounded the way a price is said at a counter. */
export const tidy = (x: number) => (x >= 10000 ? Math.round(x / 100) * 100 : x >= 1000 ? Math.round(x / 10) * 10 : x >= 100 ? Math.round(x / 5) * 5 : x >= 20 ? Math.round(x) : Math.round(x * 2) / 2);
/** "₹1,400–1,670" for a quantity at a rate. */
export function costOf(r: { low: number; high: number }, quantity: number): string {
  const [low, high] = [tidy(r.low * quantity), tidy(r.high * quantity)];
  return low === high ? `₹${n(low)}` : `₹${n(low)}–${n(high)}`;
}
/** The same for a weight that is itself a range: the least at the low rate to the most at the high rate. */
export function costRange(r: { low: number; high: number }, least: number, most: number): string {
  const [low, high] = [tidy(r.low * least), tidy(r.high * most)];
  return low === high ? `₹${n(low)}` : `₹${n(low)}–${n(high)}`;
}
/** kg per metre of a solid steel round of d mm. */
export const roundKg = (d: number) => (d * d) / 162;
export const flatKg = (w: number, t: number) => w * t * 0.00785;
/** kg per sq m of a square mesh: clear opening and wire in mm. */
export const meshKg = (opening: number, wire: number) => (2 * roundKg(wire) * 1000) / (opening + wire);
/** kg per sq m of chain link: two sets of wires at the mesh spacing, 5% more for the bends and the edges. */
export const chainLinkKg = (mesh: number, wire: number) => ((2 * roundKg(wire) * 1000) / mesh) * 1.05;
/** Part of a sheet that is holes, for round holes in a staggered pattern. */
export const openArea = (hole: number, pitch: number) => (0.9069 * hole * hole) / (pitch * pitch);

/* Rolled sections: IS 808:1989 */
/** Equal angles, kg per metre at 3, 4, 5, 6, 8 and 10 mm. */
export const ANGLE_KG: [string, (number | null)[]][] = [
  ["20 x 20", [0.9, 1.1, null, null, null, null]],
  ["25 x 25", [1.1, 1.4, 1.8, null, null, null]],
  ["30 x 30", [1.4, 1.8, 2.2, null, null, null]],
  ["40 x 40", [1.8, 2.4, 3.0, 3.5, null, null]],
  ["50 x 50", [2.3, 3.0, 3.8, 4.5, null, null]],
  ["65 x 65", [null, null, 4.9, 5.8, 7.7, 9.4]],
  ["75 x 75", [null, null, 5.7, 6.8, 8.9, 11.0]],
  ["100 x 100", [null, null, null, 9.2, 12.1, 14.9]],
];
/** Medium channels (ISMC): depth, flange, kg per metre. */
export const CHANNEL_KG = [[75, 40, 7.14], [100, 50, 9.56], [125, 65, 13.1], [150, 75, 16.8], [200, 75, 22.3], [250, 80, 30.6], [300, 90, 36.3]] as const;
/** Medium beams (ISMB). */
export const BEAM_KG = [[100, 50, 8.9], [125, 70, 13.3], [150, 75, 15.0], [200, 100, 24.2], [250, 125, 37.3], [300, 140, 46.0]] as const;


/* Barbed wire: IS 278:2009, grams per metre: line wire, barb wire, barb spacing, least, most ---------- */

export const BARBED_G: [number, number, number, number, number][] = [
  [2.5, 2.5, 75, 136, 155],
  [2.5, 2.5, 150, 108, 120],
  [2.5, 2.0, 75, 108, 125],
  [2.5, 2.0, 150, 89, 103],
  [2.24, 2.0, 75, 97, 106],
  [2.24, 2.0, 150, 78, 85],
];

export const ACRE = 4046.86;
/** Boundary in metres of a square plot. */
export const squareBoundary = (acres: number) => 4 * Math.sqrt(acres * ACRE);


/** kg per sq m of a welded mesh whose two clear openings differ, e.g. 25 x 50 mm. Equal openings give meshKg(). */
export const weldmeshKg = (a: number, c: number, wire: number) => roundKg(wire) * (1000 / (a + wire) + 1000 / (c + wire));

/** Hole layouts with an exact open-area formula. Slots and mixed patterns have none here: ask the maker. */
export type HolePattern = "round60" | "round90" | "square" | "hex";
/** Share of the sheet that is holes; hole and centre-to-centre pitch in the same unit (hexagon: across the flats). */
export function openShare(pattern: HolePattern, hole: number, pitch: number): number | null {
  if (!(hole > 0) || !(pitch > hole)) return null;
  const r = (hole / pitch) ** 2;
  return { round60: (Math.PI / (2 * Math.sqrt(3))) * r, round90: (Math.PI / 4) * r, square: r, hex: r }[pattern];
}
/**
 * kg per sq m of raised expanded metal, all sizes in mm. Every stroke feeds one strand width of plain sheet and stretches
 * it to half the short pitch, so the mesh is the plain sheet's weight x 2 x strand ÷ SWD. Null when no hole is left.
 */
export function expandedKg(strand: number, thickness: number, swd: number): number | null {
  if (!(strand > 0) || !(thickness > 0) || !(swd > 2 * strand)) return null;
  return (thickness * 7.85 * 2 * strand) / swd;
}

/** kg per sq m for each mm of thickness. */
export const SHEET_DENSITY = { ms: 7.85, gi: 7.85, ss: 7.93, al: 2.7 } as const;
export type SheetMetal = keyof typeof SHEET_DENSITY;

/** Clear opening in mm of a woven mesh with `count` holes to the inch. Null when the wires would leave no hole. */
export function meshOpening(count: number, wire: number): number | null {
  if (!(count > 0) || !(wire > 0)) return null;
  const o = 25.4 / count - wire;
  return o > 0 ? o : null;
}
/** Open area of a woven square mesh, 0 to 1. */
export const wovenOpenArea = (opening: number, wire: number) => (opening / (opening + wire)) ** 2;

/** Lengths, areas and weights: how many base units (m, sq m, kg) are in one. */
export const UNITS = {
  length: { mm: 0.001, inch: 0.0254, ft: 0.3048, m: 1 },
  area: { sqft: 0.09290304, sqm: 1, acre: 4046.8564224, hectare: 10000 },
  weight: { kg: 1, quintal: 100, tonne: 1000 },
} as const;
export type UnitKind = keyof typeof UNITS;
export function convert(kind: UnitKind, value: number, from: string, to: string): number {
  const u = UNITS[kind] as Record<string, number>;
  return (value * u[from]) / u[to];
}
