import Link from "@/components/LocaleLink";
import { site } from "@/content/site";
import { getProductReviewSet } from "@/content/productReviews";
import { tt, whenText, type Lang } from "@/lib/locale";
import { ReviewQuote } from "@/components/trust/ReviewQuote";

type Props = { productSlug: string; productName: string; lang?: Lang; max?: number };

/**
 * Real Google reviews. Swipes sideways on phones, three across on desktop. Picked by getReviewsForProduct, so a newer or better review takes a slot without any edit here.
 */
export function ProductReviewsRail({ productSlug, productName, lang = "en", max = 10 }: Props) {
  const t = tt(lang);
  const { items, directCount } = getProductReviewSet(productSlug, max);
  if (items.length === 0) return null;
  // A product heading only when every review shown names the product. Otherwise these are shop reviews.
  const allDirect = directCount === items.length;
  const heading = allDirect
    ? lang === "hi"
      ? `${productName} के बारे में खरीदार क्या कहते हैं`
      : `What buyers say about ${productName}`
    : lang === "hi"
      ? "हमारी दुकान के गूगल रिव्यू"
      : "Reviews of our shop";
  const scopeNote = allDirect
    ? null
    : lang === "hi"
      ? directCount > 0
        ? `ये दुकान के रिव्यू हैं। इनमें से ${directCount} में ${productName} का नाम आता है।`
        : `ये पूरी दुकान के रिव्यू हैं, सिर्फ़ ${productName} के नहीं।`
      : directCount > 0
        ? `These are reviews of the shop. ${directCount} of them ${directCount === 1 ? "names" : "name"} ${productName}.`
        : `These are reviews of the shop and its range, not of ${productName} alone.`;
  return (
    <section className="surface-light hm-sec" aria-labelledby="product-reviews-heading">
      <div className="page-container">
        <div className="hm-head">
          <h2 id="product-reviews-heading">{heading}</h2>
          <p>
            <b className="text-foreground">
              {lang === "hi"
                ? `गूगल पर दुकान की रेटिंग ${site.googleReview.rating}, ${site.googleReview.reviewCount} रिव्यू।`
                : `The shop is rated ${site.googleReview.rating} on Google from ${site.googleReview.reviewCount} reviews.`}
            </b>{" "}
            {scopeNote} {lang === "hi" && "ये असली समीक्षाएँ हैं, ठीक वैसी ही जैसी ग्राहकों ने गूगल पर लिखीं (मूल भाषा में)।"}
          </p>
        </div>
        <ul className="pd-reviews" tabIndex={0} aria-label={heading}>
          {items.map((r) => (
            <li key={r.id}>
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
