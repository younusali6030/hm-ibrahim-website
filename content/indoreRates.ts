import { getProductBySlug } from "@/content/products";
import { localPageForProductSlug, type IndorePage } from "@/content/indorePages";
import { ratePhrase } from "@/lib/sizeTables";
import { tr } from "@/lib/localize";
import { site } from "@/lib/site";
import type { Lang } from "@/lib/locale";

/**
 * "What is the rate of wire rope in Indore?", answered with the approximate rates of the page's own products. For the
 * /indore/* pages without a dated market rate (content/marketRates.ts). Every figure comes from content/prices.json.
 */
export function indoreRateFaq(page: Pick<IndorePage, "slug" | "productSlugs">, topic: string, lang: Lang): { question: string; answer: string } | null {
  const own = page.productSlugs.filter((s) => localPageForProductSlug[s] === page.slug);
  // A page that owns one product lists the products sold beside it too.
  const rates = (own.length > 1 ? own : page.productSlugs).flatMap((slug) => {
    const p = getProductBySlug(slug);
    const rate = ratePhrase(slug);
    return p && rate ? [`${tr(p.name, lang)} ${rate[lang]}`] : [];
  });
  if (!rates.length) return null;
  const list = rates.slice(0, 6).join("; ");
  return lang === "hi"
    ? {
        question: `इंदौर में ${topic} का रेट क्या है?`,
        answer: `अनुमानित रेट: ${list}। साइज़, क्वालिटी और मात्रा से पक्का रेट तय होता है। आज के रेट के लिए ${site.phone} पर कॉल या व्हाट्सएप कीजिए।`,
      }
    : {
        question: `What is the rate of ${topic} in Indore?`,
        answer: `Approximate rates: ${list}. The size, the quality and the quantity decide the final rate. For today's rate, call or WhatsApp ${site.phone}.`,
      };
}
