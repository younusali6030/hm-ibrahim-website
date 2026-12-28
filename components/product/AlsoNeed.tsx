import Image from "next/image";
import Link from "@/components/LocaleLink";
import { AddToQuote } from "@/components/quote/AddToQuote";
import type { TileItem } from "@/components/catalog/ProductTile";
import { tt, type Lang } from "@/lib/locale";

/** Things the same job usually needs (content/relatedProducts.ts), each one tap away from the quotation. */
export function AlsoNeed({ items, lang }: { items: TileItem[]; lang: Lang }) {
  const t = tt(lang);
  if (!items.length) return null;
  return (
    <section className="page-container pd-more" aria-labelledby="also-heading">
      <h2 id="also-heading">{t("You may also need", "इसके साथ ये भी लग सकता है")}</h2>
      <ul className="also" data-list="related_accessories">
        {items.map((p) => (
          <li key={p.slug}>
            <span className="also-pic">{p.image && <Image src={p.image} alt="" fill sizes="88px" loading="lazy" />}</span>
            <div>
              <Link href={`/products/${p.slug}`}>{p.name}</Link>
              {(p.size || p.say) && <p>{p.size ?? p.say}</p>}
            </div>
            <AddToQuote item={{ slug: p.slug, specs: [] }} source="related_accessories" short />
          </li>
        ))}
      </ul>
    </section>
  );
}
