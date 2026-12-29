import type { Metadata } from "next";
import Link from "@/components/LocaleLink";
import { CopyButton } from "@/components/CopyButton";
import { JsonLdBreadcrumb } from "@/components/JsonLdBreadcrumb";
import { SeoJsonLd } from "@/components/SeoJsonLd";
import { ClosingBand } from "@/components/site/ClosingBand";
import { PageHero } from "@/components/site/PageHero";
import { citable, factSheet, pressFiles } from "@/content/press";
import { tt, type Lang } from "@/lib/locale";
import { buildPageMeta, pageUrl } from "@/lib/seo";
import { entityIds } from "@/lib/site";
import "@/components/resources/resources.css";

type Props = { params: Promise<{ lang: string }> };

const META = {
  title: { en: "Press: Company Facts, Logos and Photos", hi: "प्रेस: कंपनी की जानकारी, लोगो और फ़ोटो" },
  description: {
    en: "Checked facts about HM Ibrahim & Co, Siyaganj, Indore, for journalists and directories: what we make, whose dealer we are, logos, photos and who to call.",
    hi: "पत्रकारों और डायरेक्टरी के लिए एचएम इब्राहिम एंड कंपनी, सियागंज, इंदौर की जाँची हुई जानकारी: हम क्या बनाते हैं, किसके डीलर हैं, लोगो, फ़ोटो और फ़ोन।",
  },
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const lang = (await props.params).lang as Lang;
  return buildPageMeta({ lang, title: META.title.en, description: META.description.en, hi: { title: META.title.hi, description: META.description.hi }, path: "press" });
}

const ASK = {
  en: "Hello, I am writing about HM Ibrahim & Co. My publication and question: ",
  hi: "नमस्ते, मैं एचएम इब्राहिम एंड कंपनी के बारे में लिख रहा/रही हूँ। मेरा प्रकाशन और सवाल: ",
};

export default async function PressPage(props: Props) {
  const lang = (await props.params).lang as Lang;
  const t = tt(lang);
  const crumbs = [
    { name: t("Home", "होम"), url: "/" },
    { name: t("Press", "प्रेस"), url: "/press" },
  ];
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: META.title[lang],
    url: pageUrl("press", lang),
    inLanguage: lang === "hi" ? "hi-IN" : "en-IN",
    about: { "@id": entityIds.organization },
  };
  return (
    <>
      <SeoJsonLd data={schema} lang={lang} />
      <JsonLdBreadcrumb lang={lang} items={crumbs} />
      <PageHero
        long
        lang={lang}
        crumbs={crumbs}
        title={t("Facts for the press", "प्रेस के लिए जानकारी")}
        lede={t("Writing about the shop, or adding it to a list? Use what is on this page. For anything else, please ring us.", "दुकान के बारे में लिख रहे हैं, या किसी सूची में जोड़ रहे हैं? इस पेज की जानकारी लीजिए। कुछ और चाहिए तो फ़ोन कीजिए।")}
      />

      <section className="surface-light hm-sec" aria-labelledby="facts-heading">
        <div className="page-container">
          <h2 id="facts-heading" className="h-md">{t("The shop in short", "दुकान, थोड़े शब्दों में")}</h2>
          <p className="say mt-4">{factSheet.about[lang]}</p>
          <p className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3" data-track="press">
            <CopyButton text={factSheet.about[lang]} id="company-description" label={t("Copy this text", "यह लिखावट कॉपी कीजिए")} />
            <a href={`/downloads/company-fact-sheet-${lang}.pdf`} download className="btn">{t("Fact sheet, PDF", "फ़ैक्ट शीट, PDF")}</a>
          </p>
          <div className="cmp cmp-fit mt-8" tabIndex={0} role="region" aria-label={t("Company facts", "कंपनी की जानकारी")}>
            <table>
              <tbody>
                {factSheet.facts.map((f) => (
                  <tr key={f.k.en}>
                    <th scope="row">{f.k[lang]}</th>
                    <td>{f.v[lang]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="quiet mt-3">{t("Checked on", "जाँच की तारीख")} {factSheet.checked[lang]}.</p>
        </div>
      </section>

      <section className="surface-light hm-sec !pt-0" aria-labelledby="word-heading">
        <div className="page-container two">
          <div>
            <h2 id="word-heading" className="h-md">{t("Please write it this way", "कृपया ऐसे लिखिए")}</h2>
            <ul className="rows mt-5">
              {factSheet.wording.map((x) => (
                <li key={x.en}>{x[lang]}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="h-md">{t("The family", "परिवार")}</h2>
            <ul className="rows mt-5">
              {factSheet.people.map((p) => (
                <li key={p.name.en}>
                  <b>{p.name[lang]}</b>
                  <span className="block">{p.line[lang]}</span>
                </li>
              ))}
            </ul>
            <p className="hm-links">
              <Link href="/about" className="link">{t("The full story", "पूरी कहानी")}</Link>
              <Link href="/brands" className="link">{t("Our brands and the ones we supply", "हमारे ब्रांड, और जो हम सप्लाई करते हैं")}</Link>
            </p>
          </div>
        </div>
      </section>

      <section className="surface-light hm-sec !pt-0" aria-labelledby="files-heading">
        <div className="page-container">
          <h2 id="files-heading" className="h-md">{t("Logos and photos", "लोगो और फ़ोटो")}</h2>
          <p className="say mt-4">{t("Use them to write about the shop. Please do not change the colours or suggest that we approve another product.", "दुकान के बारे में लिखने के लिए इस्तेमाल कीजिए। रंग मत बदलिए, और ऐसा मत दिखाइए कि हम किसी दूसरे माल की सिफ़ारिश करते हैं।")}</p>
          <ul className="press-files mt-7" data-track="press">
            {pressFiles.map((f) => (
              <li key={f.href}>
                <figure>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={f.href} alt={f.name[lang]} width={f.w} height={f.h} loading="lazy" decoding="async" className={f.photo ? "press-photo" : undefined} />
                  <figcaption>
                    <a href={f.href} download className="link">{f.name[lang]}</a>
                    <span className="block quiet">{f.what[lang]}, {f.w} x {f.h}</span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="surface-light hm-sec !pt-0" aria-labelledby="cite-heading">
        <div className="page-container">
          <h2 id="cite-heading" className="h-md">{t("Tables you can cite", "तालिकाएँ, जिनका हवाला दे सकते हैं")}</h2>
          <p className="say mt-4">
            {t("We worked these out ourselves and say how. To cite one, name HM Ibrahim & Co, Indore, the page title and the date you read it.", "ये हिसाब हमने खुद निकाले हैं और तरीका भी लिखा है। हवाला देते समय एचएम इब्राहिम एंड कंपनी, इंदौर, पेज का शीर्षक और पढ़ने की तारीख लिखिए।")}
          </p>
          <ul className="rows mt-6">
            {citable.map((x) => (
              <li key={x.href}>
                <Link href={x.href} className="link">{x.name[lang]}</Link>
                <span className="block">{x.method[lang]}</span>
              </li>
            ))}
          </ul>
          <p className="hm-links">
            <Link href="/resources#drawings" className="link">{t("Our drawings, free to use", "हमारे चित्र, मुफ़्त इस्तेमाल के लिए")}</Link>
          </p>
        </div>
      </section>

      <ClosingBand heading={t("Ask us directly", "सीधे हमसे पूछिए")} waMessage={ASK[lang]} />
    </>
  );
}
