/** Steel weighs d² ÷ 162 kg per metre, d in mm. The weight chart in the guide uses the same rule (tests/barWeight.test.mjs). */
export const BAR_SIZES = [6, 8, 10, 12, 16, 20, 25, 32] as const;
export type BarSize = (typeof BAR_SIZES)[number];

export const BAR_LENGTHS = { m12: 12, ft40: 12.192 } as const;
export type BarLength = keyof typeof BAR_LENGTHS;

/** Weight of `count` bars in kg, to 0.1 kg. */
export function barsWeight(size: number, length: BarLength, count: number): number {
  return Math.round(((size * size) / 162) * BAR_LENGTHS[length] * count * 10) / 10;
}

/** Adds the lines as they are shown, so the total always matches them. */
export function orderWeight(counts: Partial<Record<BarSize, number>>, length: BarLength): number {
  const tenths = BAR_SIZES.reduce((sum, s) => sum + Math.round(barsWeight(s, length, counts[s] ?? 0) * 10), 0);
  return tenths / 10;
}

/** Hindi digits, "50 pcs" or "1,000" typed into a box becomes a whole number; four digits at most. */
export function readCount(text: string): number {
  const digits = text.replace(/[\u0966-\u096f]/g, (d) => String(d.charCodeAt(0) - 0x0966)).replace(/,/g, "").match(/\d+/)?.[0] ?? "";
  return Number(digits.slice(0, 4));
}
