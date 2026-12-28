import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";
import Link from "@/components/LocaleLink";
import { JsonLdBreadcrumb } from "@/components/JsonLdBreadcrumb";
import { SeoJsonLd } from "@/components/SeoJsonLd";
import { PageHero } from "@/components/site/PageHero";
import { Faqs } from "@/components/site/Faqs";
import { ClosingBand } from "@/components/site/ClosingBand";
import { Prices } from "@/components/ui/Prices";
import { allProducts, categories } from "@/content/products";
import { localNameFor } from "@/content/localNames";
import { marketRateNow, marketWords, rupeeRange } from "@/content/marketRates";
import { rateList, rateListFaqs } from "@/content/rateList";
import { quoteLink } from "@/lib/enquiry";
import { localize } from "@/lib/localize";
import { localePath, tt, type Lang } from "@/lib/locale";
import { faqPage, itemList } from "@/lib/schema";
import { formatDay, RATE_FOR } from "@/lib/prices";
import { buildPageMeta } from "@/lib/seo";
import { site } from "@/lib/site";
import { rateLines, workedCost } from "@/lib/sizeTables";
import { getWhatsAppLink } from "@/lib/utils";

const PATH = "/indore/rate-list";

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { title, description } = rateList;
  return buildPageMeta({
    lang: (await props.params).lang as Lang,
    title: title.en,
    description: description.en,
    hi: { title: title.hi, description: description.hi },
    path: PATH.slice(1),
  });
}

/** Every rate the site publishes, on one page: the dated market rates first, then each product by category. */
export default async function RateListPage(props: { params: Promise<{ lang: string }> }) {
  const lang = (await props.params).lang as Lang;
  const t = tt(lang);
  const hi = lang === "hi";
  const products = localize(allProducts, lang);
  const groups = localize(categories, lang).map((c) => ({ ...c, products: products.filter((p) => p.categorySlug === c.slug) }));
  const rated = allProducts.filter((p) => rateLines(p.slug).length > 0).length;

  const market = [
    { slug: "tmt-bars" as const, name: t("TMT bars (sariya)", "टीएमटी सरिया") },
    { slug: "chain-link-fencing-jaali" as const, name: t("Chain link jali", "चेन लिंक जाली") },
    { slug: "perforated-sheets" as const, name: t("MS perforated sheet (chaddar jali)", "एमएस परफोरेटेड शीट (चादर जाली)") },
  ].map((m) => {
    const r = marketRateNow(m.slug);
    return { ...m, now: r && { rate: rupeeRange(r), quintal: `₹${(r.low * 100).toLocaleString("en-IN")}–${(r.high * 100).toLocaleString("en-IN")}`, date: formatDay(r.asOf, hi) } };
  });
  const sariya = market[0].now;
  const faqs = rateListFaqs(market.flatMap((m) => (m.now ? [{ name: m.name, ...m.now }] : [])), site.phone, hi);
  const waMessage = t("Hi, I'd like today's rate. Item, size and quantity: ", "नमस्ते, मुझे आज का रेट चाहिए। आइटम, साइज़ और मात्रा: ");
  const crumbs = [
    { name: t("Home", "होम"), url: "/" },
    { name: t("Indore", "इंदौर"), url: "/indore" },
    { name: rateList.crumb[lang], url: PATH },
  ];

  return (
    <>
      <SeoJsonLd data={faqPage(faqs) ?? {}} lang={lang} />
      <SeoJsonLd data={itemList(rateList.h1[lang], products.map((p) => ({ name: p.name, url: localePath(lang, `/products/${p.slug}`) })))} lang={lang} />
      <JsonLdBreadcrumb lang={lang} items={crumbs} />
      <PageHero
        long
        crumbs={crumbs}
        lang={lang}
        title={rateList.h1[lang]}
        lede={t(
          `Approximate rates for ${rated} items at our Siyaganj counter, and what a common size or quantity comes to. Size, quality and quantity decide the final rate.`,
          `सियागंज के हमारे काउंटर के ${rated} आइटम के अनुमानित रेट, और आम साइज़ या मात्रा कितने की पड़ती है। पक्का रेट साइज़, क्वालिटी और मात्रा से तय होता है।`,
        )}
      >
        <a href={getWhatsAppLink(site.whatsapp, waMessage)} target="_blank" rel="noopener noreferrer" className="btn btn-main">
          <MessageCircle className="h-5 w-5" aria-hidden />
          {t("Ask today's rate", "आज का रेट पूछें")}
          <span className="sr-only"> {t("on WhatsApp (opens in a new tab)", "व्हाट्सएप पर (नए टैब में खुलेगा)")}</span>
        </a>
        <Link href="/contact" className="btn">
          {t("Send a list", "सूची भेजें")}
        </Link>
      </PageHero>

      <section className="surface-light hm-sec">
        <div className="page-container">
          <section className="sizes" aria-labelledby="market-heading">
            <div>
              <h2 id="market-heading" className="h-md">
                {t("Loha mandi bhav: Indore market rates", "इंदौर बाज़ार भाव, तारीख के साथ")}
              </h2>
              <p className="answer">
                <Prices
                  text={
                    sariya
                      ? t(
                          `When last checked, on ${sariya.date}, sariya in Indore ran about ${sariya.rate} per kg, which is ${sariya.quintal} a quintal. Ask us for today's rate.`,
                          `पिछली बार ${sariya.date} को देखा गया: इंदौर में सरिया लगभग ${sariya.rate} प्रति किलो था, यानी ${sariya.quintal} प्रति क्विंटल। आज का रेट हमसे पूछिए।`,
                        )
                      : marketWords["tmt-bars"]!.ask[lang]
                  }
                />
              </p>
            </div>
            <div>
              <div className="cmp cmp-fit" tabIndex={0} role="region" aria-labelledby="market-heading">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">{t("Item", "आइटम")}</th>
                      <th scope="col">{t("Per kg", "प्रति किलो")}</th>
                      <th scope="col">{t("Per quintal", "प्रति क्विंटल")}</th>
                      <th scope="col">{t("Checked on", "कब देखा")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {market.map((m) => (
                      <tr key={m.slug}>
                        <th scope="row">
                          <Link href={`/indore/${m.slug}`} className="link">
                            {m.name}
                          </Link>
                        </th>
                        {m.now ? (
                          <>
                            <td className="fig">{m.now.rate}</td>
                            <td className="fig">{m.now.quintal}</td>
                            <td>{m.now.date}</td>
                          </>
                        ) : (
                          <td colSpan={3}>
                            <Link href={`/indore/${m.slug}`} className="link">
                              {t("Ask for the rate", "रेट पूछें")}
                            </Link>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="quiet">
                {t(
                  "The range of published Indore prices on the day shown. A market estimate, not our quote; the rate may have changed since.",
                  "लिखी हुई तारीख को इंदौर के छपे हुए भावों की रेंज। यह बाज़ार का अनुमान है, हमारा कोटेशन नहीं, और उसके बाद भाव बदल सकता है।",
                )}
              </p>
            </div>
          </section>
        </div>
      </section>

      <section className="surface-light hm-sec" aria-labelledby="list-heading">
        <div className="page-container">
          <div className="hm-head">
            <h2 id="list-heading">{t("Price list by item", "हर आइटम की रेट लिस्ट")}</h2>
          </div>
          <nav aria-label={t("Price list sections", "रेट लिस्ट के हिस्से")} className="hm-links !mt-0">
            {groups.map((g) => (
              <a key={g.slug} href={`#${g.slug}`} className="link">
                {g.name}
              </a>
            ))}
          </nav>
          {groups.map((g) => (
            <section key={g.slug} id={g.slug} className="sizes rates" aria-labelledby={`${g.slug}-heading`}>
              <div>
                <h3 id={`${g.slug}-heading`} className="h-md">
                  <Link href={`/categories/${g.slug}`}>{g.name}</Link>
                </h3>
              </div>
              <div className="cmp cmp-fit">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">{t("Item", "आइटम")}</th>
                      <th scope="col">{t("Approx. rate", "अनुमानित रेट")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {g.products.map((p) => {
                      const lines = rateLines(p.slug);
                      const local = localNameFor(p.slug, p.name, lang);
                      const cost = workedCost(p.slug);
                      return (
                        <tr key={p.slug}>
                          <th scope="row">
                            <Link href={`/products/${p.slug}`} className="link">
                              {p.name}
                            </Link>
                            {local && <span> ({local})</span>}
                            {cost && (
                              <small>
                                <Prices text={cost[lang]} />
                              </small>
                            )}
                          </th>
                          <td>
                            {lines.map((l) => (
                              <p key={l.unit.en}>
                                <b>{l.amount}</b> <span>{l.unit[lang]}</span>
                              </p>
                            ))}
                            {lines.length > 0 && RATE_FOR[p.slug] && (
                              <p>
                                <span>{RATE_FOR[p.slug][hi ? 1 : 0]}</span>
                              </p>
                            )}
                            {!lines.length && (
                              <Link href={quoteLink({ product: p.slug, category: p.categorySlug })} className="link">
                                {t("Ask for the rate", "रेट पूछें")}
                              </Link>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </div>
      </section>

      <Faqs heading={t("Questions about these rates", "इन रेट के बारे में सवाल")} faqs={faqs} />
      <ClosingBand
        heading={t("Want the exact rate for your list?", "अपनी सूची का पक्का रेट चाहिए?")}
        waMessage={waMessage}
      />
    </>
  );
}
