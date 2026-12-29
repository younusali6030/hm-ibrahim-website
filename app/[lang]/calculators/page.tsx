import type { Metadata } from "next";
import Link from "@/components/LocaleLink";
import { JsonLdBreadcrumb } from "@/components/JsonLdBreadcrumb";
import { SeoJsonLd } from "@/components/SeoJsonLd";
import { UnitConverter } from "@/components/calc/SteelCalculators";
import { PageAsk } from "@/components/conversion/PageAsk";
import { ClosingBand } from "@/components/site/ClosingBand";
import { Faqs } from "@/components/site/Faqs";
import { PageHero } from "@/components/site/PageHero";
import { getPostBySlug } from "@/content/blog/posts";
import { extractToc } from "@/content/blog/toc";
import { calculatorCards, calculatorPage as c, formulas } from "@/content/calculators";
import { quoteLink } from "@/lib/enquiry";
import { localePath, tt, type Lang } from "@/lib/locale";
import { faqPage, itemList } from "@/lib/schema";
import { buildPageMeta, pageUrl } from "@/lib/seo";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata(props: Props): Promise<Metadata> {
  const lang = (await props.params).lang as Lang;
  return buildPageMeta({ lang, title: c.title.en, description: c.description.en, hi: { title: c.title.hi, description: c.description.hi }, path: "calculators" });
}

const ASK = {
  en: "Hello HM Ibrahim & Co., I worked out this material on your website and need the rate.\nItem, size and quantity: \nTown: ",
  hi: "नमस्ते एचएम इब्राहिम एंड कंपनी, मैंने आपकी वेबसाइट पर माल का हिसाब लगाया है और रेट चाहिए।\nआइटम, साइज़ और मात्रा: \nशहर: ",
};

/** The way in to every calculator. Each one lives in the guide that explains it; the link jumps to its heading there. */
export default async function CalculatorsPage(props: Props) {
  const lang = (await props.params).lang as Lang;
  const t = tt(lang);
  const cards = await Promise.all(
    calculatorCards.map(async (x) => {
      const post = await getPostBySlug(x.slug, lang);
      const section = post?.content.split(/\n(?=## )/).find((s) => s.includes(x.marker));
      const id = section && extractToc(section)[0]?.id;
      return { ...x, href: `/blog/${x.slug}${id ? `#${id}` : ""}` };
    }),
  );
  const faqs = c.faqs.map((f) => ({ question: f.q[lang], answer: f.a[lang] }));
  const crumbs = [
    { name: t("Home", "होम"), url: "/" },
    { name: t("Calculators", "कैलकुलेटर"), url: "/calculators" },
  ];
  const converter = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: t("Unit and wire gauge converter", "नाप और तार गेज कन्वर्टर"),
    url: pageUrl("calculators", lang),
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript",
    isAccessibleForFree: true,
    inLanguage: lang === "hi" ? "hi-IN" : "en-IN",
  };
  return (
    <>
      <PageAsk en={ASK.en} hi={ASK.hi} quoteHref={quoteLink({})} />
      <SeoJsonLd data={faqPage(faqs)!} lang={lang} />
      <SeoJsonLd data={itemList(c.title[lang], cards.map((x) => ({ name: x.name[lang], url: localePath(lang, `/blog/${x.slug}`) })))} lang={lang} />
      <SeoJsonLd data={converter} lang={lang} />
      <JsonLdBreadcrumb lang={lang} items={crumbs} />
      <PageHero
        long
        lang={lang}
        crumbs={crumbs}
        title={c.h1[lang]}
        lede={c.lede[lang]}
        photo={{ src: "/blog/product-range.webp", alt: t("The range we keep: wire mesh, chain link, TMT bars, angles and wire", "हमारे यहाँ का माल: तार जाली, चेन लिंक, सरिया, एंगल और तार"), whole: true }}
      />

      <section className="surface-light hm-sec" aria-labelledby="list-heading">
        <div className="page-container">
          <h2 id="list-heading" className="h-md">{t("Pick what you are buying", "क्या खरीदना है, चुनिए")}</h2>
          <ul className="rows mt-5 md:columns-2 md:gap-12" data-list="calculators">
            {cards.map((x) => (
              <li key={x.slug} className="break-inside-avoid">
                <Link href={x.href} className="link">{x.name[lang]}</Link>
                <span className="block">{x.gives[lang]}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="surface-light hm-sec !pt-0" aria-labelledby="units-heading">
        <div className="page-container">
          <h2 id="units-heading" className="h-md">{t("Convert feet, acres, kilos and gauge", "फ़ुट, एकड़, किलो और गेज बदलिए")}</h2>
          <p className="answer">{t("One acre is 43,560 sq ft or about 4,047 sq m. One quintal is 100 kg.", "एक एकड़ में 43,560 वर्ग फ़ुट या लगभग 4,047 वर्ग मीटर होते हैं। एक क्विंटल 100 किलो का होता है।")}</p>
          <div className="mt-7">
            <UnitConverter />
          </div>
        </div>
      </section>

      <section className="surface-light hm-sec !pt-0" aria-labelledby="formula-heading">
        <div className="page-container">
          <h2 id="formula-heading" className="h-md">{t("The formulas we use", "हम कौन से फ़ॉर्मूले लगाते हैं")}</h2>
          <div className="cmp cmp-fit mt-7" tabIndex={0} role="region" aria-label={t("The formulas we use", "हम कौन से फ़ॉर्मूले लगाते हैं")}>
            <table>
              <thead>
                <tr>
                  <th scope="col">{t("Item", "आइटम")}</th>
                  <th scope="col">{t("Formula", "फ़ॉर्मूला")}</th>
                  <th scope="col">{t("Where it comes from", "कहाँ से लिया")}</th>
                </tr>
              </thead>
              <tbody>
                {formulas.map((f) => (
                  <tr key={f.what.en}>
                    <th scope="row">{f.what[lang]}</th>
                    <td>{f.formula[lang]}</td>
                    <td>{f.source[lang]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="hm-links">
            <Link href="/blog" className="link">{t("All buying guides", "सारी खरीदारी गाइड")}</Link>
            <Link href="/resources" className="link">{t("Excel sheets, tables and a fence plan", "Excel शीट, तालिकाएँ और फेंस का प्लान")}</Link>
            <Link href="/resources#embed" className="link">{t("Put a calculator on your website", "अपनी वेबसाइट पर कैलकुलेटर लगाइए")}</Link>
            <Link href="/indore/rate-list" className="link">{t("Approximate rates", "अनुमानित रेट")}</Link>
          </p>
        </div>
      </section>

      <Faqs heading={t("Questions about the calculators", "कैलकुलेटर के बारे में सवाल")} faqs={faqs.map((f, i) => ({ id: `calculators-${i + 1}`, ...f }))} />
      <ClosingBand heading={t("Send us your list", "अपनी लिस्ट भेजिए")} quoteHref={quoteLink({})} waMessage={ASK[lang]} />
    </>
  );
}
