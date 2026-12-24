import Image from "next/image";
import Link from "@/components/LocaleLink";
import { categories } from "@/content/products";
import { localize } from "@/lib/localize";
import { tt, type Lang } from "@/lib/locale";
import { RANGE_TILES } from "./rangeTiles";
import { LoopTile } from "./LoopTile";

export function RangeGrid({ lang }: { lang: Lang }) {
  const t = tt(lang);
  const cats = localize(categories, lang);
  return (
    <section className="surface-light hm-sec" aria-labelledby="ranges-heading">
      <div className="page-container">
        <div className="hm-head">
          <h2 id="ranges-heading">{t("Know it when you see it", "देखते ही पहचान जाएँगे")}</h2>
          <p>{t(`${cats.length} ranges. Open the one that looks like what you need.`, `${cats.length} रेंज। जो आपके काम का लगे, उसे खोलिए।`)}</p>
        </div>
        <ul className="bento">
          {RANGE_TILES.map(({ slug, src, wide }, i) => {
            const c = cats.find((x) => x.slug === slug);
            if (!c) return null;
            return (
              <li key={slug} className="settle">
                <div className="tile">
                  {i === 0 ? <LoopTile id="concertina" poster={src} /> : <Image src={src} alt="" fill sizes="(min-width: 900px) 620px, 50vw" className={wide && "tile-narrow"} />}
                  {wide && <Image src={wide} alt="" fill sizes="(min-width: 900px) 620px, 1px" className="tile-wide" />}
                  <Link href={`/categories/${slug}`} className="tile-b">
                    <b>{c.name}</b>
                    <span>{c.products.slice(0, 3).map((p) => p.name).join(", ")}</span>
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="hm-links">
          <Link href="/products" className="btn">
            {t("Browse all products", "सभी प्रोडक्ट देखें")}
          </Link>
          <Link href="/indore" className="link">
            {t("Buying in Indore: every product, pickup and delivery", "इंदौर में खरीदें: हर प्रोडक्ट, पिकअप और डिलीवरी")}
          </Link>
        </p>
      </div>
    </section>
  );
}
