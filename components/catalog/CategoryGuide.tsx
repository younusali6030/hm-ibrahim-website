import Link from "@/components/LocaleLink";
import { quoteLink } from "@/lib/enquiry";
import type { Category } from "@/content/products";
import { categoryGuides, deliveryFacts, quoteUnit } from "@/content/categoryGuides";
import type { Lang } from "@/lib/locale";

type Guide = { slug: string; title: string; lang?: Lang };

type Props = {
  /** English record: spec and use-case strings are read from it. */
  categoryEn: Category;
  /** Localised record: names shown to the visitor. */
  category: Category;
  lang: Lang;
  guides: Guide[];
};

/**
 * "Used for" for a product with no use list: the use its own description already states ("... for reinforcement and
 * screening."). Nothing is guessed; a description that names no use gives an empty cell.
 */
function statedUse(descEn: string, descLocal: string, hi: boolean): string {
  const m = descEn.match(/\bfor\s+(.+?)\.?\s*$/i);
  if (!m) return "";
  if (hi) return descLocal;
  const v = m[1].replace(/\s+(in|with)\s+.*$/i, "").trim();
  return v.charAt(0).toUpperCase() + v.slice(1);
}

/**
 * What a buyer needs to decide, in the order they need it: the choice, a comparison drawn from the catalogue
 * data, what to send with the enquiry, how it reaches them, and the guides that go deeper.
 * Everything is data or reviewed copy; no price, stock level or delivery date is promised.
 */
export function CategoryGuide({ categoryEn, category, lang, guides }: Props) {
  const hi = lang === "hi";
  const g = categoryGuides[category.slug];
  if (!g) return null;
  const pick = (b: { en: string; hi: string }) => (hi ? b.hi : b.en);

  const rows = category.products.map((p, i) => {
    const en = categoryEn.products[i];
    return {
      slug: p.slug,
      name: p.name,
      material: p.materials?.slice(0, 3).join(", ") ?? "",
      types: p.variants?.slice(0, 3).join(", ") ?? "",
      unit: quoteUnit(en?.indicativeRate, hi),
      use: p.useCases?.slice(0, 2).join(", ") || statedUse(en?.shortDesc ?? "", p.shortDesc, hi),
    };
  });
  const showMaterial = rows.some((r) => r.material);
  const showTypes = rows.some((r) => r.types);
  const showUnit = rows.some((r) => r.unit);
  const showUse = rows.some((r) => r.use);

  return (
    <section className="surface-dark hm-sec" aria-labelledby="choose-heading">
      <div className="page-container">
        <div className="two two-flip">
          <div>
            <h2 id="choose-heading" className="h-md">
              {hi ? `${category.name}: कैसे चुनें` : `How to choose: ${category.name}`}
            </h2>
            <p className="say mt-5 text-[#dbe2e5]">{pick(g.decision)}</p>
          </div>
          <div className="oslip">
            <h3>{hi ? "रेट पूछते समय बताइए" : "Send with your enquiry"}</h3>
            <ul>
              {g.send.map((s, i) => (
                <li key={i}>{pick(s)}</li>
              ))}
            </ul>
            <Link href={quoteLink({ category: category.slug })} className="btn">
              {hi ? "रेट पूछें" : "Ask for the rate"}
            </Link>
          </div>
        </div>

        {rows.length > 1 && (showMaterial || showTypes || showUnit || showUse) && (
          <div className="cmp surface-light mt-10 md:mt-14" tabIndex={0} role="region" aria-label={hi ? "तुलना तालिका" : "Comparison table"}>
            <table>
              <caption className="sr-only">{hi ? `${category.name} की तुलना` : `${category.name} compared`}</caption>
              <thead>
                <tr>
                  <th scope="col">{hi ? "उत्पाद" : "Product"}</th>
                  {showMaterial && <th scope="col">{hi ? "मटेरियल" : "Material"}</th>}
                  {showTypes && <th scope="col">{hi ? "किस्में" : "Types"}</th>}
                  {showUnit && <th scope="col">{hi ? "आम तौर पर भाव प्रति" : "Usually quoted per"}</th>}
                  {showUse && <th scope="col">{hi ? "किस काम में" : "Used for"}</th>}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.slug}>
                    <th scope="row">
                      <Link href={`/products/${r.slug}`} className="inline-flex min-h-[44px] items-center underline decoration-primary decoration-2 underline-offset-4">
                        {r.name}
                      </Link>
                    </th>
                    {showMaterial && <td>{r.material || "–"}</td>}
                    {showTypes && <td>{r.types || "–"}</td>}
                    {showUnit && <td>{r.unit ?? "–"}</td>}
                    {showUse && <td>{r.use || "–"}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="two mt-10 md:mt-14">
          <div>
            <h3 className="h-sm">{hi ? "पिकअप और डिलीवरी" : "Pickup and delivery"}</h3>
            <ul className="mt-3 space-y-3 text-[#c3ced4]">
              <li>{pick(deliveryFacts.pickup)}</li>
              <li>{pick(deliveryFacts.nearby)}</li>
              <li>{pick(deliveryFacts.india)}</li>
            </ul>
          </div>
          {guides.length > 0 && (
            <div>
              <h3 className="h-sm">{hi ? "खरीदने से पहले पढ़ें" : "Read before you buy"}</h3>
              <ul className="rows mt-3">
                {guides.map((p) => (
                  <li key={p.slug} className="rows-a">
                    <Link href={`/blog/${p.slug}`} lang={p.lang && p.lang !== lang ? p.lang : undefined}>
                      {p.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
