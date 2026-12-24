import { parseIndicativeRate, type RateUnit } from "@/lib/indicativeRate";
import type { Lang } from "@/lib/locale";

const UNIT_HI: Record<RateUnit, string> = { kg: "किलो", metre: "मीटर", "sq m": "वर्ग मीटर", piece: "पीस" };

/** "₹52–62" and "per kg", from the product's own indicativeRate. Null when the catalogue holds no figure. */
export function rateText(rate: string | undefined, lang: Lang): { amount: string; unit: string } | null {
  const r = parseIndicativeRate(rate);
  if (!r) return null;
  const n = (x: number) => x.toLocaleString("en-IN");
  return {
    amount: r.low === r.high ? `₹${n(r.low)}` : `₹${n(r.low)}–${n(r.high)}`,
    unit: lang === "hi" ? `प्रति ${UNIT_HI[r.unit]}` : `per ${r.unit}`,
  };
}
