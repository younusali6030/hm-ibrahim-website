import Image from "next/image";
import { site } from "@/content/site";
import { tt, type Lang } from "@/lib/locale";
import { FindLink } from "@/components/find/FindLink";
import { RateBoard } from "./RateBoard";
import "./home.css";

/**
 * The shop, cut out of its street and lit like evening on the page's own dark, so the signboard is the skyline.
 * Once per load the two shutters roll up and the light comes on; a mask keeps them behind the stock.
 */
export function HomeHero({ lang }: { lang: Lang }) {
  const t = tt(lang);
  const rating = site.googleReview;
  const words = lang === "hi" ? ["जाली", "सरिया", "काला तार", "गेंती"] : ["Jali", "Sariya", "Kala taar", "Geti"];
  return (
    <section className="hh" aria-label={t("HM Ibrahim & Co, Siyaganj, Indore, since 1939", "एच एम इब्राहिम एंड कंपनी, सियागंज, इंदौर, 1939 से")}>
      <div className="hh-top">
        <div className="hh-shop">
          <Image
            src="/home/hero-shop-night.jpg"
            alt={t("The HM Ibrahim & Co shop in Siyaganj, Indore: blue signboard above, rolls of mesh and coils of wire stacked outside", "सियागंज, इंदौर में एचएम इब्राहिम एंड कंपनी की दुकान: ऊपर नीला बोर्ड, बाहर जाली के रोल और तार के बंडल")}
            width={2476}
            height={1603}
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 900px) 74vw, 122vw"
          />
          <div className="hh-shutters" aria-hidden>
            <i />
            <i />
          </div>
        </div>
        <div className="hh-copy">
          <h1 className="hh-title">
            {lang === "hi" ? (
              "लोहा, तार और जाली, इंदौर में"
            ) : (
              <>
                Iron, wire and&nbsp;mesh in&nbsp;Indore
              </>
            )}
          </h1>
          <div className="hh-rest">
            <p className="hh-sub">{t("Find your item, see the approximate rate, then ask us for today’s price.", "अपना सामान ढूँढिए, अनुमानित रेट देखिए, फिर आज का भाव पूछिए।")}</p>
            <FindLink className="hh-find" label={t("Find a product", "प्रोडक्ट ढूँढिए")}>
              <span>{t("Sariya, jali, kala taar…", "सरिया, जाली, काला तार…")}</span>
              <b>{t("Search", "खोजिए")}</b>
            </FindLink>
            <p className="hh-words">
              {words.map((w) => (
                <FindLink key={w} query={w}>
                  {w}
                </FindLink>
              ))}
            </p>
            <ul className="hh-facts">
              {rating.verified && (
                <li>
                  <a href={rating.profileUrl} target="_blank" rel="noopener noreferrer">
                    <b>{t(`${rating.rating} on Google`, `गूगल पर ${rating.rating}`)}</b>
                    <span>{t(`${rating.reviewCount} reviews`, `${rating.reviewCount} रिव्यू`)}</span>
                  </a>
                </li>
              )}
              <li>
                <b>{t("Since 1939", "1939 से")}</b>
                <span>{t("in Indore", "इंदौर में")}</span>
              </li>
              <li>
                <b>{t("Tata Wiron", "टाटा वायरॉन")}</b>
                <span>{t("authorised dealer", "अधिकृत डीलर")}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <RateBoard lang={lang} />
    </section>
  );
}
