import { site } from "@/content/site";
import { googleReviews, fiveStarShare } from "@/content/reviews";
import { tt, whenText, type Lang } from "@/lib/locale";
import { ReviewQuote } from "@/components/trust/ReviewQuote";

/** One sentence lifted word for word from a review below it, set large. */
const LEAD = { author: "Rehan khan", words: "It took me half an hour in the market but no shop has the variety which this shop has." };

export function GoogleReviews({ lang = "en" }: { lang?: Lang }) {
  const t = tt(lang);
  const g = site.googleReview;
  const lead = googleReviews.find((r) => r.author === LEAD.author && r.text.includes(LEAD.words));
  const rest = googleReviews.filter((r) => r !== lead).slice(0, 3);
  return (
    <section className="surface-light hm-sec" aria-labelledby="reviews-heading">
      <div className="page-container">
        <h2 id="reviews-heading" className="sr-only">
          {t("What buyers say", "खरीदार क्या कहते हैं")}
        </h2>
        <div className="rev">
          {lead && (
            <figure className="rev-lead">
              <blockquote lang="en">“{LEAD.words}”</blockquote>
              <figcaption>
                <b>{lead.author}</b>, {t("Google review", "गूगल रिव्यू")}, {whenText(lead.when, lang)}
              </figcaption>
            </figure>
          )}
          {g.verified && (
            <a href={g.profileUrl} target="_blank" rel="noopener noreferrer" className="rev-score">
              <b>{g.rating}</b>
              <span>
                <i aria-hidden="true">★★★★★</i>
                {t(`${g.reviewCount} reviews on Google, ${Math.round(fiveStarShare * 100)}% five‑star`, `गूगल पर ${g.reviewCount} रिव्यू, ${Math.round(fiveStarShare * 100)}% पाँच सितारा`)}
                <u>{t("Read them all", "सभी पढ़िए")}</u>
              </span>
            </a>
          )}
        </div>
        <ul className="rev-more" tabIndex={0} aria-label={t("More Google reviews", "और गूगल रिव्यू")}>
          {rest.map((r) => (
            <li key={r.author} className="settle">
              <ReviewQuote text={r.text} more={t("Read more", "और पढ़ें")} less={t("Show less", "कम दिखाएँ")} />
              <p className="rev-by">
                <b>{r.author}</b>
                {r.when && `, ${whenText(r.when, lang)}`}
                <span className="sr-only">, {t(`${r.rating} out of 5 stars`, `5 में से ${r.rating} सितारे`)}</span>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
