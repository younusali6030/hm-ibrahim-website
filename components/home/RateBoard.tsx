import Image from "next/image";
import Link from "@/components/LocaleLink";
import { allProducts, getCategoryBySlug, getProductBySlug, getProductImages } from "@/content/products";
import frontPhotos from "@/content/media/front-photos.json";
import { localNames } from "@/content/localNames";
import { rateText } from "@/lib/rateText";
import { tr } from "@/lib/localize";
import { tt, type Lang } from "@/lib/locale";

/** What the counter is asked for most. */
const ROWS = ["tmt-bars", "binding-wire", "barbed-wire", "chain-link-fencing", "gi-weldmesh", "ms-angles"];

/** Products whose front photo stands on white: shown whole, since this strip is wider than the photo. */
const ON_WHITE = new Set(frontPhotos.filter((f) => f.fit !== "cover").map((f) => f.slug));

/** Going rates from the catalogue's own indicativeRate. Nothing here is typed in twice. */
export function RateBoard({ lang }: { lang: Lang }) {
  const t = tt(lang);
  return (
    <div className="page-container hh-boardwrap">
      <div className="board surface-light">
        <div className="board-t">
          <h2>{t("Going rates", "चलते रेट")}</h2>
          <p>{t("Approximate. Size and quantity decide the final rate.", "अनुमानित। पक्का रेट साइज़ और मात्रा से तय होता है।")}</p>
          <Link href="/products">{t(`See all ${allProducts.length} products`, `सभी ${allProducts.length} प्रोडक्ट देखें`)}</Link>
        </div>
        {ROWS.map((slug) => {
          const p = getProductBySlug(slug);
          const rate = rateText(p?.indicativeRate, lang);
          if (!p || !rate) return null;
          const name = tr(p.name, lang);
          const say = localNames[slug][lang];
          return (
            <Link key={slug} href={`/products/${slug}`} className="board-r">
              <Image src={getProductImages(p, getCategoryBySlug(p.categorySlug))[0]} alt="" width={360} height={220} className={ON_WHITE.has(slug) ? "whole" : undefined} sizes="(min-width: 900px) 190px, 50vw" />
              <span className="board-b">
                <b>{name}</b>
                {!name.includes(say) && <span>{say}</span>}
                <span className="rate">
                  {rate.amount} <small>{rate.unit}</small>
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
