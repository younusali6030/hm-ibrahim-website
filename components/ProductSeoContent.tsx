import type { ReactNode } from "react";
import NextLink from "next/link";
import Link from "@/components/LocaleLink";
import { ProductTile, type TileItem } from "@/components/catalog/ProductTile";
import type { ProductSeoContent as ProductSeoContentType } from "@/content/productSeoContent";
import { tt, type Lang } from "@/lib/locale";

type Props = {
  content: ProductSeoContentType;
  category: { slug: string; name: string } | null;
  similar: TileItem[];
  posts: { slug: string; title: string; lang?: Lang }[];
  /** Shop reviews, placed between the guide and the questions. */
  reviews?: ReactNode;
  lang?: Lang;
};

/** Everything under the spec sheet: similar products, the buying guide, reviews, questions and reading. */
export function ProductSeoContent({ content, category, similar, posts, reviews, lang = "en" }: Props) {
  const t = tt(lang);
  const guide: [string, string][] = [
    [t("Overview", "संक्षिप्त परिचय"), content.overview],
    [t("Uses in Indore", "इंदौर में उपयोग"), content.usesInIndore],
    [t("Buying guide", "खरीदने की गाइड"), content.buyingGuide],
    [t("Pricing factors", "रेट किन बातों पर निर्भर करता है"), content.pricingFactors],
    [t("Why buy from HM Ibrahim & Co", "एच एम इब्राहिम एंड कंपनी से क्यों खरीदें"), content.whyUs],
    [t("Service area", "सेवा क्षेत्र"), content.serviceArea],
  ];
  return (
    <>
      {similar.length > 0 && (
        <section className="surface-light hm-sec" aria-labelledby="similar-heading">
          <div className="page-container">
            <div className="hm-head">
              <h2 id="similar-heading">{t("Not this one?", "यह नहीं चाहिए?")}</h2>
              {category && (
                <Link href={`/categories/${category.slug}`} className="link">
                  {t(`All ${category.name.toLowerCase()}`, `${category.name}: पूरी रेंज`)}
                </Link>
              )}
            </div>
            <ul className="pts pts-row">
              {similar.map((s) => (
                <ProductTile key={s.slug} item={s} />
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="surface-light hm-sec" aria-labelledby="guide-heading">
        <div className="page-container pd-ask">
          <h2 id="guide-heading">{t("Before you buy", "खरीदने से पहले")}</h2>
          <div>
            {guide
              .filter(([, text]) => text)
              .map(([title, text], i) => (
                <details key={title} className="acc" open={i === 0}>
                  <summary>
                    <h3>{title}</h3>
                  </summary>
                  <p>{text}</p>
                </details>
              ))}
          </div>
        </div>
      </section>

      {reviews}

      {(content.faqs.length > 0 || posts.length > 0) && (
        <section className="surface-light hm-sec" aria-labelledby="product-faq-heading">
          <div className="page-container pd-ask">
            <div>
              <h2 id="product-faq-heading">{t("Questions buyers ask", "खरीदार क्या पूछते हैं")}</h2>
              {posts.length > 0 && (
                <div className="pd-read">
                  <h3>{t("Read more", "और पढ़ें")}</h3>
                  <ul>
                    {posts.map((b) => (
                      <li key={b.slug}>
                        {b.lang && b.lang !== lang ? (
                          // No Hindi edition: link the English guide directly and say so, not a Hindi URL with English text.
                          <NextLink href={`/blog/${b.slug}`} hrefLang="en" lang="en" className="link">
                            {b.title} <span lang="hi">(अंग्रेज़ी में उपलब्ध)</span>
                          </NextLink>
                        ) : (
                          <Link href={`/blog/${b.slug}`} className="link">
                            {b.title}
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <div>
              {content.faqs.map((f, i) => (
                <details key={f.question} className="acc" open={i === 0}>
                  <summary>
                    <h3>{f.question}</h3>
                  </summary>
                  <p>{f.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
