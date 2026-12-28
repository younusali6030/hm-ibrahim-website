import Image from "next/image";
import Link from "@/components/LocaleLink";
import { getCategoryBySlug, getProductBySlug, getProductImages } from "@/content/products";
import frontPhotos from "@/content/media/front-photos.json";
import { localNames } from "@/content/localNames";
import { rateText } from "@/lib/rateText";
import { tr } from "@/lib/localize";
import { tt, type Lang } from "@/lib/locale";

/** What the counter is asked for most. */
const ROWS = ["tmt-bars", "binding-wire", "barbed-wire", "chain-link-fencing", "gi-weldmesh", "ms-angles"];

/** Products whose front photo stands on white: shown whole, since this strip is wider than the photo. */
const ON_WHITE = new Set(frontPhotos.filter((f) => f.fit !== "cover").map((f) => f.slug));

/** Approximate rates from the price sheet (lib/prices.ts). An item whose price has run out stays, without a figure. */
export function RateBoard({ lang }: { lang: Lang }) {
  const t = tt(lang);
  return (
    <div className="page-container hh-boardwrap">
      <div className="board surface-light">
        <div className="board-t">
          <h2>{t("Approximate rates", "अनुमानित रेट")}</h2>
          <p>{t("Size and quantity decide the final rate. Ask us for the current one.", "पक्का रेट साइज़ और मात्रा से तय होता है। अभी का रेट हमसे पूछिए।")}</p>
          <Link href="/indore/rate-list">{t("See the full price list", "पूरी रेट लिस्ट देखें")}</Link>
        </div>
        {ROWS.map((slug) => {
          const p = getProductBySlug(slug);
          const rate = rateText(slug, lang);
          if (!p) return null;
          const name = tr(p.name, lang);
          const say = localNames[slug][lang];
          return (
            <Link key={slug} href={`/products/${slug}`} className="board-r">
              <Image src={getProductImages(p, getCategoryBySlug(p.categorySlug))[0]} alt="" width={360} height={220} className={ON_WHITE.has(slug) ? "whole" : undefined} sizes="(min-width: 900px) 190px, 50vw" />
              <span className="board-b">
                <b>{name}</b>
                {!name.includes(say) && <span>{say}</span>}
                {rate ? (
                  <span className="rate">
                    {rate.amount} <small>{rate.unit}</small>
                  </span>
                ) : (
                  <span>{t("Ask for the rate", "रेट पूछें")}</span>
                )}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
