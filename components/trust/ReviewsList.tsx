import Link from "@/components/LocaleLink";
import { site } from "@/content/site";
import { googleReviews } from "@/content/reviews";
import { getReviewsForProduct, getReviewsForProducts, getReviewsForCategory } from "@/content/productReviews";
import { tt, whenText, type Lang } from "@/lib/locale";
import { ReviewQuote } from "@/components/trust/ReviewQuote";
import "@/components/site/site.css";

type Props = { max?: number; title?: string; productSlug?: string; productSlugs?: string[]; categorySlug?: string; lang?: Lang };

/** Real Google reviews, verbatim, in the same row the product pages use. */
export function ReviewsList({ max = 3, title, productSlug, productSlugs, categorySlug, lang = "en" }: Props) {
  const t = tt(lang);
  const heading = title ?? t("What buyers say on Google", "गूगल पर खरीदार क्या कहते हैं");
  const items = productSlugs?.length
    ? getReviewsForProducts(productSlugs, max)
    : productSlug
    ? getReviewsForProduct(productSlug, max)
    : categorySlug
      ? getReviewsForCategory(categorySlug, max)
      : googleReviews.slice(0, max);
  if (items.length === 0) return null;
  return (
    <section className="surface-light hm-sec" aria-labelledby="reviews-list-heading">
      <div className="page-container">
        <div className="hm-head">
          <h2 id="reviews-list-heading">{heading}</h2>
          <p>
            <b className="text-foreground">
              {lang === "hi"
                ? `गूगल पर दुकान की रेटिंग ${site.googleReview.rating}, ${site.googleReview.reviewCount} रिव्यू।`
                : `The shop is rated ${site.googleReview.rating} on Google from ${site.googleReview.reviewCount} reviews.`}
            </b>{" "}
            {lang === "hi" && "ये ग्राहकों की असली समीक्षाएँ हैं, ठीक वैसी ही जैसी उन्होंने गूगल पर लिखीं (मूल भाषा में)।"}
          </p>
        </div>
        <ul className="pd-reviews" tabIndex={0} aria-label={heading}>
          {items.map((r) => (
            <li key={r.author + r.text.slice(0, 12)}>
              <ReviewQuote text={r.text} more={t("Read more", "और पढ़ें")} less={t("Show less", "कम दिखाएँ")} />
              <p>
                <b>{r.author}</b>
                <span>
                  <span role="img" aria-label={lang === "hi" ? `5 में से ${r.rating} सितारे` : `${r.rating} out of 5 stars`} className="pd-stars">
                    {"★".repeat(r.rating)}
                  </span>
                  {r.when && <> {whenText(r.when, lang)}</>}
                </span>
              </p>
            </li>
          ))}
        </ul>
        <Link href={site.googleReview.profileUrl} target="_blank" rel="noopener noreferrer" className="link mt-6">
          {t("Read all reviews on Google", "गूगल पर सभी रिव्यू पढ़ें")}
        </Link>
      </div>
    </section>
  );
}
