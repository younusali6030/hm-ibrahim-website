import type { Bi } from "@/lib/sizeTables";
import type { MarketSizes as Sizes } from "@/content/marketSizes";
import type { Lang } from "@/lib/locale";
import "@/components/site/page.css";

/**
 * The sizes this product is made in, and how to pick one (content/marketSizes.ts). They are sizes to order, not a stock
 * list, and the first paragraph says so. The first table is open; the rest open on a tap, so a phone page stays short.
 */
export function MarketSizes({ sizes, name, lang, heading }: { sizes: Sizes | undefined; name: string; lang: Lang; heading?: string }) {
  if (!sizes) return null;
  const hi = lang === "hi";
  const say = (x: string | Bi) => (typeof x === "string" ? x : x[lang]);
  const grid = (g: Sizes["tables"][number]) => (
    <div className="cmp cmp-fit" tabIndex={0} role="region" aria-label={say(g.caption)}>
      <table>
        <caption>{say(g.caption)}</caption>
        <thead>
          <tr>
            {g.head.map((h) => (
              <th key={h.en} scope="col">
                {say(h)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {g.rows.map(([first, ...cells], r) => (
            <tr key={r}>
              <th scope="row">{say(first)}</th>
              {cells.map((c, k) => (
                <td key={k}>{say(c)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
  const [first, ...rest] = sizes.tables;
  return (
    <section className="sizes" aria-labelledby="market-sizes-heading" data-market-sizes>
      <div>
        <h2 id="market-sizes-heading" className="h-md">
          {heading ?? (hi ? `${name}: ऑर्डर करने के साइज़` : `${name}: sizes you can order`)}
        </h2>
        <p className="answer">{say(sizes.lead)}</p>
        <p className="quiet">
          {hi
            ? "कई मानक साइज़ उपलब्ध हैं। साइज़, मात्रा और आज का स्टॉक हमारी टीम से पक्का कीजिए।"
            : "Multiple standard sizes available. Confirm the required size, quantity and current stock with our team."}
        </p>
      </div>
      <div>
        {first && grid(first)}
        {rest.map((g) => (
          <details key={g.caption.en} className="acc">
            <summary>{say(g.caption)}</summary>
            {grid(g)}
          </details>
        ))}
        {sizes.note && <p className="quiet">{say(sizes.note)}</p>}
      </div>
    </section>
  );
}
