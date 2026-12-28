import { parseIndicativeRate, type RateUnit } from "@/lib/indicativeRate";
import { formatDay, indicativeRate, priceDay, RATE_FOR } from "@/lib/prices";
import type { Lang } from "@/lib/locale";

const UNIT_HI: Record<RateUnit, string> = { kg: "किलो", metre: "मीटर", "sq m": "वर्ग मीटर", piece: "पीस" };

/**
 * "₹52–62" and "per kg", or "per kg, 2 Dec 2026" when the price has a date. Null when there is no price, or it is too
 * old to show (lib/prices.ts). Call it while rendering.
 */
export function rateText(slug: string, lang: Lang, now?: number): { amount: string; unit: string } | null {
  const r = parseIndicativeRate(indicativeRate(slug, now));
  if (!r) return null;
  const n = (x: number) => x.toLocaleString("en-IN");
  const day = priceDay(slug, now);
  const only = RATE_FOR[slug]?.[lang === "hi" ? 1 : 0];
  return {
    amount: r.low === r.high ? `₹${n(r.low)}` : `₹${n(r.low)}–${n(r.high)}`,
    unit: (lang === "hi" ? `प्रति ${UNIT_HI[r.unit]}` : `per ${r.unit}`) + (only ? ` (${only})` : "") + (day ? `, ${formatDay(day, lang === "hi")}` : ""),
  };
}
