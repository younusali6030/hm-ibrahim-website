import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";
import Link from "@/components/LocaleLink";
import { JsonLdBreadcrumb } from "@/components/JsonLdBreadcrumb";
import { SeoJsonLd } from "@/components/SeoJsonLd";
import { ProductTile } from "@/components/catalog/ProductTile";
import { tileFor } from "@/components/catalog/tile";
import { PageAsk } from "@/components/conversion/PageAsk";
import { ClosingBand } from "@/components/site/ClosingBand";
import { Faqs } from "@/components/site/Faqs";
import { PageHero } from "@/components/site/PageHero";
import { Seam } from "@/components/site/Seam";
import { ReviewsList } from "@/components/trust/ReviewsList";
import { getProductBySlug } from "@/content/products";
import { wholesale as w } from "@/content/wholesale";
import { quoteLink } from "@/lib/enquiry";
import { localePath, tt, type Lang } from "@/lib/locale";
import { faqPage, itemList } from "@/lib/schema";
import { buildPageMeta } from "@/lib/seo";
import { site } from "@/lib/site";
import { getWhatsAppLink } from "@/lib/utils";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata(props: Props): Promise<Metadata> {
  const lang = (await props.params).lang as Lang;
  return buildPageMeta({ lang, title: w.title.en, description: w.description.en, hi: { title: w.title.hi, description: w.description.hi }, path: "wholesale" });
}

const ASK = {
  en: "Hello HM Ibrahim & Co., I need a wholesale rate for this list.\nItem, size and quantity: \nDelivery town: ",
  hi: "नमस्ते एचएम इब्राहिम एंड कंपनी, मुझे इस लिस्ट का थोक रेट चाहिए।\nआइटम, साइज़ और मात्रा: \nडिलीवरी का शहर: ",
};

/** For buyers in quantity. The range, what to send, and how the quotation works. */
export default async function WholesalePage(props: Props) {
  const lang = (await props.params).lang as Lang;
  const t = tt(lang);
  const products = w.range.map((s) => getProductBySlug(s)).filter((p): p is NonNullable<typeof p> => !!p);
  const tiles = products.map((p) => tileFor(p, lang));
  const faqs = w.faqs.map((f) => ({ question: f.q[lang], answer: f.a[lang] }));
  const crumbs = [
    { name: t("Home", "होम"), url: "/" },
    { name: t("Wholesale", "थोक"), url: "/wholesale" },
  ];
  return (
    <>
      <PageAsk en={ASK.en} hi={ASK.hi} quoteHref={quoteLink({ need: "wholesale" })} />
      <SeoJsonLd data={faqPage(faqs)!} lang={lang} />
      <SeoJsonLd data={itemList(w.rangeHeading[lang], tiles.map((p) => ({ name: p.name, url: localePath(lang, `/products/${p.slug}`) })))} lang={lang} />
      <JsonLdBreadcrumb lang={lang} items={crumbs} />
      <PageHero
        long
        lang={lang}
        crumbs={crumbs}
        title={w.h1[lang]}
        lede={w.lede[lang]}
        photo={{ src: "/services/service-bulk-truck.jpg", position: "4% 50%", alt: t("A truck loaded with CM and Border chain link rolls, steel bars stacked beside it", "सीएम और बॉर्डर चेन लिंक के रोल से लदा ट्रक, पास में रखे स्टील के सरिये") }}
      >
        <Link href={quoteLink({ need: "wholesale" })} className="btn btn-main">
          {t("Ask for the wholesale rate", "थोक भाव पूछें")}
        </Link>
        <a href={getWhatsAppLink(site.whatsapp, ASK[lang])} target="_blank" rel="noopener noreferrer" className="btn">
          <MessageCircle className="h-5 w-5" aria-hidden />
          {t("Send the list on WhatsApp", "व्हाट्सएप पर लिस्ट भेजें")}
          <span className="sr-only"> {t("(opens in a new tab)", "(नए टैब में खुलेगा)")}</span>
        </a>
      </PageHero>

      <section className="surface-light hm-sec" aria-labelledby="buyers-heading">
        <div className="page-container">
          <h2 id="buyers-heading" className="h-md">{w.buyersHeading[lang]}</h2>
          <p className="answer">{w.buyersLead[lang]}</p>
          <div className="cmp cmp-fit mt-7" tabIndex={0} role="region" aria-label={w.buyersHeading[lang]}>
            <table>
              <thead>
                <tr>
                  <th scope="col">{t("Buyer", "खरीदार")}</th>
                  <th scope="col">{t("Usual list", "आम लिस्ट")}</th>
                  <th scope="col">{t("What to send us", "हमें क्या भेजें")}</th>
                </tr>
              </thead>
              <tbody>
                {w.buyers.map((x) => (
                  <tr key={x.who.en}>
                    <th scope="row">{x.who[lang]}</th>
                    <td>{x.what[lang]}</td>
                    <td>{x.send[lang]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <Seam to="dark" />
      <section className="surface-dark hm-sec" aria-labelledby="range-heading">
        <div className="page-container">
          <h2 id="range-heading" className="h-md mb-7 md:mb-9">{w.rangeHeading[lang]}</h2>
          <ul className="pts" data-list="wholesale">
            {tiles.map((p) => (
              <ProductTile key={p.slug} item={p} />
            ))}
          </ul>
          <p className="hm-links">
            <Link href="/products" className="link">{t("See every product", "सारे उत्पाद देखें")}</Link>
          </p>
        </div>
      </section>
      <Seam to="light" />

      <section className="surface-light hm-sec">
        <div className="page-container two two-flip">
          <div>
            <h2 className="h-md">{w.stepsHeading[lang]}</h2>
            <ol className="order-steps rows mt-5">
              {w.steps.map((s) => (
                <li key={s.en}>{s[lang]}</li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="h-md">{w.compareHeading[lang]}</h2>
            <ul className="rows mt-5">
              {w.compare.map((s) => (
                <li key={s.en}>{s[lang]}</li>
              ))}
            </ul>
            <h2 className="h-md mt-12">{w.linksHeading[lang]}</h2>
            <ul className="rows mt-5">
              {w.links.map(([href, l]) => (
                <li key={href} className="rows-a">
                  <Link href={href}>{l[lang]}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <Faqs heading={t("Wholesale questions", "थोक खरीद के सवाल")} faqs={faqs.map((f, i) => ({ id: `wholesale-${i + 1}`, ...f }))} />
      <ReviewsList lang={lang} max={3} title={t("From buyers who used the counter", "काउंटर से माल लेने वाले खरीदारों की ज़ुबानी")} />
      <ClosingBand heading={t("Send the whole list", "पूरी लिस्ट भेजिए")} quoteHref={quoteLink({ need: "wholesale" })} waMessage={ASK[lang]} />
    </>
  );
}
