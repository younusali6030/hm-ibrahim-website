import Link from "@/components/LocaleLink";
import { indorePages, type IndorePageSlug } from "@/content/indorePages";
import { indoreLinkLabels } from "@/content/indoreLinks";
import { indorePagesHi } from "@/content/hi/indore";
import type { Lang } from "@/lib/locale";
import "@/components/site/page.css";

/**
 * "Buy in Indore": links from a guide or video to the /indore/* landing pages for the products it covers (TASK-032).
 * Renders nothing when no Indore page matches.
 */
export function IndoreBuyLinks({ slugs, lang, className = "" }: { slugs: IndorePageSlug[]; lang: Lang; className?: string }) {
  if (slugs.length === 0) return null;
  const hi = lang === "hi";
  return (
    <section className={className} aria-labelledby="indore-buy-heading">
      <h2 id="indore-buy-heading" className="h-md">
        {hi ? "इंदौर में खरीदें" : "Buy in Indore"}
      </h2>
      <ul className="rows mt-4">
        {slugs.map((slug) => (
          <li key={slug}>
            <Link href={`/indore/${slug}`} className="link text-lg">
              {hi ? `इंदौर में ${indoreLinkLabels[slug].hi}` : `${indoreLinkLabels[slug].en} in Indore`}
            </Link>
            <p className="quiet max-w-[62ch]">{hi ? indorePagesHi[slug].description : indorePages[slug].description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
