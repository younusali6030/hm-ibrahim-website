import type { Metadata } from "next";
import { buildPageMeta } from "@/lib/seo";
import { notFound } from "next/navigation";
import Link from "@/components/LocaleLink";
import { PageAsk } from "@/components/conversion/PageAsk";
import { quoteLink } from "@/lib/enquiry";
import { indorePageSlugs, getIndorePage } from "@/content/indorePages";
import { getProductBySlug, getProductImages, getCategoryBySlug } from "@/content/products";
import { site, baseUrl } from "@/lib/site";
import { getWhatsAppLink, telHref } from "@/lib/utils";
import { JsonLdBreadcrumb } from "@/components/JsonLdBreadcrumb";
import { SeoJsonLd } from "@/components/SeoJsonLd";
import { faqPage, itemList } from "@/lib/schema";
import { localePath } from "@/lib/locale";
import { PageHero } from "@/components/site/PageHero";
import { Seam } from "@/components/site/Seam";
import { Faqs } from "@/components/site/Faqs";
import { ReviewsList } from "@/components/trust/ReviewsList";
import { ClosingBand } from "@/components/site/ClosingBand";
import { ProductTile } from "@/components/catalog/ProductTile";
import { SizeTable } from "@/components/catalog/SizeTable";
import { tileFor } from "@/components/catalog/tile";
import { MessageCircle } from "lucide-react";
import { indoreSupport } from "@/content/indoreSupport";
import { indorePagesHi } from "@/content/hi/indore";
import { siteHi } from "@/content/hi/site";
import { datedRate, marketRateFaq, marketRateNow, marketWords, rupeeRange, rupees, withRate } from "@/content/marketRates";
import { formatDay } from "@/lib/prices";
import { indoreRateFaq } from "@/content/indoreRates";
import { indoreTable } from "@/lib/sizeTables";
import { localize } from "@/lib/localize";
import { tt, type Lang } from "@/lib/locale";

type Props = { params: Promise<{ lang: string; slug: string }> };

export function generateStaticParams() {
  return indorePageSlugs.map((slug) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const { slug } = params;
  const lang = params.lang as Lang;
  const base = getIndorePage(slug);
  if (!base) return { title: "Products in Indore" };
  const page = lang === "hi" ? { ...base, ...indorePagesHi[base.slug] } : base;
  const rate = marketRateNow(base.slug);
  const hi = lang === "hi";
  const title = withRate(page.rateTitle, page.title, rate, hi);
  const description = withRate(page.rateDescription, page.description, rate, hi);
  // A page with a rate title keeps both of its Hindi titles, dated and evergreen, in content/hi/indore.ts, so the static
  // table in content/hi/seo.ts must not answer for it (TASK-035, TASK-045).
  const hiRate = hi && page.rateTitle ? { title, description } : undefined;
  return buildPageMeta({ lang, title, description, hi: hiRate, path: `indore/${page.slug}` });
}

export default async function IndoreLandingPage(props: Props) {
  const params = await props.params;
  const { slug } = params;
  const lang = params.lang as Lang;
  const t = tt(lang);
  const hi = lang === "hi";
  const base = getIndorePage(slug);
  if (!base) notFound();
  const page = hi ? { ...base, ...indorePagesHi[base.slug] } : base;

  const products = base.productSlugs.map((s) => getProductBySlug(s)).filter((p): p is NonNullable<typeof p> => !!p);
  const hero = products[0] ? getProductImages(products[0], getCategoryBySlug(products[0].categorySlug))[0] : undefined;
  const topic = page.topic ?? (hi ? page.h1.replace(/^इंदौर में /, "") : page.h1.replace(/ in Indore$/, ""));
  // Null once the check is too old; "past" is shown only as an earlier check (lib/prices.ts).
  const rate = marketRateNow(base.slug);
  const words = marketWords[base.slug];
  // The rate question goes first: it is what "<product> rate today Indore" searches ask.
  const rateFaq = words ? marketRateFaq(base.slug, rate, hi) : indoreRateFaq(base, topic, lang);
  const pageFaqs = [...(rateFaq ? [rateFaq] : []), ...(page.faqs ?? [])];
  const faqSchema = faqPage(pageFaqs);
  const sizes = indoreTable(base.slug);
  const waMessage = hi
    ? `नमस्ते, मुझे ${topic} में रुचि है। कृपया भाव और उपलब्धता बताइए।`
    : `Hi, I'm interested in ${topic}. Please share price and availability.`;
  const productsL = localize(products, lang);
  // The products this page points to, as a list: they are visible below, so the markup matches the page.
  const productList = itemList(
    hi ? `${page.h1}: संबंधित उत्पाद` : `${page.h1}: related products`,
    productsL.map((p) => ({ name: p.name, url: localePath(lang, `/products/${p.slug}`) }))
  );

  const topicEn = base.topic ?? base.h1.replace(/ in Indore$/, "");
  const topicHi = indorePagesHi[base.slug]?.topic ?? topic;
  return (
    <>
      <PageAsk
        en={`Hello HM Ibrahim & Co., I need ${topicEn}. Please share the rate and availability.\nSize: \nQuantity: `}
        hi={`नमस्ते एचएम इब्राहिम एंड कंपनी, मुझे ${topicHi} चाहिए। कृपया रेट और उपलब्धता बताइए।\nसाइज़: \nमात्रा: `}
        quoteHref={quoteLink({ product: base.productSlugs[0] })}
      />
      {faqSchema && <SeoJsonLd data={faqSchema} lang={lang} />}
      {productsL.length > 0 && <SeoJsonLd data={productList} lang={lang} />}
      <JsonLdBreadcrumb
        lang={lang}
        items={[
          { name: t("Home", "होम"), url: "/" },
          { name: t("Indore", "इंदौर"), url: "/indore" },
          { name: page.h1, url: `/indore/${page.slug}` },
        ]}
      />
      <PageHero
        long={page.h1.length > 24}
        crumbs={[
          { name: t("Home", "होम"), url: "/" },
          { name: t("Indore", "इंदौर"), url: "/indore" },
          { name: page.h1, url: `/indore/${page.slug}` },
        ]}
        lang={lang}
        title={page.h1}
        lede={page.intro}
        photo={hero ? { src: hero, alt: hi ? `${page.h1}: एच एम इब्राहिम एंड कंपनी, सियागंज` : `${page.h1} from HM Ibrahim & Co, Siyaganj` } : undefined}
      >
        <Link href={quoteLink({ product: page.productSlugs[0] })} className="btn btn-main">
          {t("Get a quote", "कोटेशन पाएँ")}
        </Link>
        <a href={getWhatsAppLink(site.whatsapp, waMessage)} target="_blank" rel="noopener noreferrer" className="btn">
          <MessageCircle className="h-5 w-5" aria-hidden />
          {t("WhatsApp for a rate", "रेट के लिए व्हाट्सएप")}
        </a>
      </PageHero>

      {sizes && (
        <section className="surface-light hm-sec">
          <div className="page-container">
            <SizeTable table={sizes} lang={lang} />
          </div>
        </section>
      )}

      <section className="surface-light hm-sec">
        <div className="page-container two two-flip">
          <div>
            <div className="say">
              {page.intro2 && <p>{page.intro2}</p>}
              <p>
                {hi ? (
                  <>
                    हम <strong>सियागंज, इंदौर</strong> में हैं, और सियागंज, लोहा मंडी, नई सियागंज, देवास, उज्जैन, महू, पीथमपुर और आसपास के इलाकों में माल देते हैं। पूरे भारत से ऑर्डर स्वीकार किए जाते हैं; डिलीवरी की व्यवस्था हर कोटेशन के साथ तय की जाती है।
                  </>
                ) : (
                  <>
                    We are in <strong>Siyaganj, Indore</strong>, and supply Siyaganj, Loha Mandi, New Siyaganj, Dewas, Ujjain, Mhow, Pithampur and nearby areas. Orders accepted across India; delivery arrangements confirmed with each quotation.
                  </>
                )}
              </p>
            </div>
            {page.specs.length > 0 && (
              <>
                <h2 className="h-md mt-12">{t("What we offer", "हम क्या देते हैं")}</h2>
                <ul className="rows mt-5">
                  {page.specs.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </>
            )}
            {page.useCases.length > 0 && (
              <>
                <h2 className="h-md mt-12">{t("Used for", "उपयोग")}</h2>
                <ul className="rows mt-5">
                  {page.useCases.map((u) => (
                    <li key={u}>{u}</li>
                  ))}
                </ul>
              </>
            )}
            <h2 className="h-md mt-12">{t("Before you order", "ऑर्डर से पहले देखें")}</h2>
            <ul className="rows mt-5">
              {indoreSupport[base.slug].map((l) => (
                <li key={l.href} className="rows-a">
                  <Link href={l.href}>{l[lang]}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid gap-10 max-md:-order-1">
            {words && (
              <section className="oslip" aria-labelledby="market-rate-heading">
                <h2 id="market-rate-heading">
                  {rate?.state === "current"
                    ? t("Indore market rate", "इंदौर बाज़ार भाव")
                    : hi
                      ? `${words.topic.hi} का रेट पूछें`
                      : `Ask for the ${words.topic.en} rate`}
                </h2>
                {rate?.state === "current" && (
                  <>
                    <p>{hi ? `${formatDay(rate.asOf, true)} को, लगभग` : `On ${formatDay(rate.asOf, false)}, about`}</p>
                    <p className="oslip-n !mt-1">
                      {rupees(rate.mid)} <small>{hi ? "प्रति किलो" : "per kg"}</small>
                    </p>
                    <p>
                      {hi
                        ? `${rupeeRange(rate)} प्रति किलो का बीच का भाव, ${words.basis.hi}। यह बाज़ार का अनुमान है, हमारा कोटेशन नहीं, और महीने के बीच भी बदल सकता है।`
                        : `Midpoint of ${rupeeRange(rate)} per kg for ${words.basis.en}. A market estimate, not our quote; it can move within the month.`}
                    </p>
                  </>
                )}
                <p>{words.ask[lang]}</p>
                <a href={getWhatsAppLink(site.whatsapp, waMessage)} target="_blank" rel="noopener noreferrer" className="btn">
                  {t("Ask us today's rate", "आज का रेट पूछें")}
                  <span className="sr-only"> {t("on WhatsApp (opens in a new tab)", "व्हाट्सएप पर (नए टैब में खुलेगा)")}</span>
                </a>
                {rate?.state === "past" && <p>{datedRate(base.slug, rate, hi)}</p>}
              </section>
            )}
            {/* How to order (TASK-033): only facts already stated on the site (hours, address, orderReach). */}
            <section className={words ? "" : "oslip"} aria-labelledby="how-to-order-heading">
              <h2 id="how-to-order-heading" className={words ? "h-md" : undefined}>{t("How to order in Indore", "इंदौर में ऑर्डर कैसे करें")}</h2>
              <ol className={"order-steps" + (words ? " rows mt-4" : "")}>
                <li>
                  {hi ? "उत्पाद, साइज़ और मात्रा " : "Send the product, size and quantity on "}
                  <a href={getWhatsAppLink(site.whatsapp, waMessage)} target="_blank" rel="noopener noreferrer" className="font-bold underline decoration-2 underline-offset-4">
                    {hi ? "व्हाट्सएप" : "WhatsApp"}
                  </a>
                  {hi ? " पर भेजें या " : ", or call "}
                  <a href={telHref(site.phone)} className="whitespace-nowrap font-bold underline decoration-2 underline-offset-4">{site.phone}</a>
                  {hi ? " पर कॉल करें।" : "."}
                </li>
                <li>{hi ? "हम उस दिन के बाज़ार के हिसाब से आपके ऑर्डर का रेट बताते हैं।" : "We quote the rate for your order at that day's market."}</li>
                <li>
                  {hi
                    ? `${siteHi.address.line1}, ${siteHi.address.line2} से ले जाएँ (${siteHi.hours.weekdays}), या डिलीवरी पूछें। ${siteHi.orderReach}`
                    : `Collect from ${site.address.line1}, ${site.address.line2} (${site.hours.weekdays}), or ask for delivery. ${site.orderReach}`}
                </li>
              </ol>
            </section>
          </div>
        </div>
      </section>

      {products.length > 0 && (
        <>
          <Seam to="dark" />
          <section className="surface-dark hm-sec" aria-labelledby="related-heading">
            <div className="page-container">
              <h2 id="related-heading" className="h-md mb-7 md:mb-9">{t("Sizes and rates, item by item", "हर आइटम के साइज़ और रेट")}</h2>
              <ul className="pts" data-list="indore_page">
                {products.map((p) => {
                  const item = tileFor(p, lang);
                  // The market rate above speaks for the page's own product: never two different rates for one item on a page.
                  const clash = rate && p.slug === page.productSlugs[0] && item.rate?.amount !== rupeeRange(rate);
                  return <ProductTile key={p.slug} item={clash ? { ...item, rate: null } : item} />;
                })}
              </ul>
              <p className="hm-links">
                <Link href="/indore/rate-list" className="link">
                  {t("Rates of everything else we sell", "बाकी सारे सामान के रेट")}
                </Link>
              </p>
            </div>
          </section>
          <Seam to="light" />
        </>
      )}

      <Faqs heading={t("Common questions", "आम सवाल")} faqs={pageFaqs.map((f, i) => ({ id: `${page.slug}-${i + 1}`, question: f.question, answer: f.answer }))} />
      <ReviewsList lang={lang} max={4} productSlugs={page.productSlugs} />

      <ClosingBand
        heading={hi ? `${topic} चाहिए?` : `Need ${topic}?`}
        quoteHref={quoteLink({ product: page.productSlugs[0] })}
        waMessage={waMessage}
      />
    </>
  );
}
