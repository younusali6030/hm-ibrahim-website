import type { Metadata } from "next";
import Link from "@/components/LocaleLink";
import { JsonLdBreadcrumb } from "@/components/JsonLdBreadcrumb";
import { SeoJsonLd } from "@/components/SeoJsonLd";
import { PageAsk } from "@/components/conversion/PageAsk";
import { EmbedPicker } from "@/components/resources/EmbedPicker";
import { ClosingBand } from "@/components/site/ClosingBand";
import { PageHero } from "@/components/site/PageHero";
import { diagrams } from "@/content/diagrams";
import { embedCode, embeds } from "@/content/embeds";
import { downloads, fileFor, resourceGroups, resourcePage as c } from "@/content/resources";
import { quoteLink } from "@/lib/enquiry";
import { tt, type Lang } from "@/lib/locale";
import { itemList } from "@/lib/schema";
import { buildPageMeta } from "@/lib/seo";
import { baseUrl } from "@/lib/site";
import "@/components/resources/resources.css";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata(props: Props): Promise<Metadata> {
  const lang = (await props.params).lang as Lang;
  return buildPageMeta({ lang, title: c.title.en, description: c.description.en, hi: { title: c.title.hi, description: c.description.hi }, path: "resources" });
}

const ASK = {
  en: "Hello HM Ibrahim & Co., I used a plan or table from your website and need the rate.\nItem, size and quantity: \nTown: ",
  hi: "नमस्ते एचएम इब्राहिम एंड कंपनी, मैंने आपकी वेबसाइट का प्लान या तालिका देखी है और रेट चाहिए।\nआइटम, साइज़ और मात्रा: \nशहर: ",
};

/** Files to keep, then the way in to every calculator, table and guide by subject. */
export default async function ResourcesPage(props: Props) {
  const lang = (await props.params).lang as Lang;
  const t = tt(lang);
  const crumbs = [
    { name: t("Home", "होम"), url: "/" },
    { name: t("Resources", "काम की चीज़ें"), url: "/resources" },
  ];
  return (
    <>
      <PageAsk en={ASK.en} hi={ASK.hi} quoteHref={quoteLink({})} />
      <SeoJsonLd data={itemList(c.title[lang], downloads.map((d) => ({ name: d.name[lang], url: fileFor(d.file, lang) })))} lang={lang} />
      <JsonLdBreadcrumb lang={lang} items={crumbs} />
      <PageHero long lang={lang} crumbs={crumbs} title={c.h1[lang]} lede={c.lede[lang]} />

      <section className="surface-light hm-sec scroll-mt-24" id="downloads" aria-labelledby="downloads-heading">
        <div className="page-container">
          <h2 id="downloads-heading" className="h-md">{t("Downloadable resources", "डाउनलोड कीजिए")}</h2>
          <ul className="rows res-files mt-5" data-track="resources">
            {downloads.map((d) => (
              <li key={d.file}>
                <div>
                  <h3 className="h-sm">{d.name[lang]}</h3>
                  <p>{d.gives[lang]}</p>
                  <Link href={d.about} className="link">{t("The page it comes from", "यह जिस पेज से है")}</Link>
                </div>
                <a href={fileFor(d.file, lang)} download className="btn">
                  {t("Download", "डाउनलोड")} <span className="sr-only">{d.name[lang]}</span>
                </a>
                <span className="quiet">{d.kind[lang]}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 max-w-[62ch]">
            {t(
              "All weights are theoretical, and every quantity is an estimate for buying material, not a structural design. The files hold no rates of ours: you type the rate you were quoted.",
              "सारे वज़न हिसाब से निकले हैं, और हर मात्रा माल खरीदने का अंदाज़ा है, स्ट्रक्चर का डिज़ाइन नहीं। इन फ़ाइलों में हमारा कोई रेट नहीं है: जो रेट आपको मिला है, वही लिखिए।",
            )}
          </p>
        </div>
      </section>

      <section className="surface-light hm-sec !pt-0" aria-labelledby="find-heading">
        <div className="page-container">
          <h2 id="find-heading" className="h-md">{t("Find a table, a calculator or a guide", "तालिका, कैलकुलेटर या गाइड ढूँढिए")}</h2>
          <div className="res-groups mt-7" data-list="resources">
            {resourceGroups.map((g) => (
              <section key={g.id} id={g.id} className="scroll-mt-24" aria-labelledby={`${g.id}-h`}>
                <h3 id={`${g.id}-h`} className="h-sm">{g.title[lang]}</h3>
                <ul>
                  {g.links.map((x) => (
                    <li key={x.href + x.name.en}>
                      <Link href={x.href} className="link">{x.name[lang]}</Link>
                      <span className="block">{x.gives[lang]}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </section>

      <section className="surface-light hm-sec !pt-0 scroll-mt-24" id="drawings" aria-labelledby="drawings-heading">
        <div className="page-container">
          <h2 id="drawings-heading" className="h-md">{t("Drawings you can use", "चित्र, जो आप इस्तेमाल कर सकते हैं")}</h2>
          <p className="say mt-4">
            {t("We drew these ourselves. Use them in a quotation, a class or an article, free. A credit to HM Ibrahim & Co is welcome but not required.", "ये चित्र हमने खुद बनाए हैं। कोटेशन, क्लास या लेख में मुफ़्त इस्तेमाल कीजिए। एचएम इब्राहिम एंड कंपनी का नाम लिखें तो अच्छा, पर ज़रूरी नहीं।")}
          </p>
          <ul className="res-draw mt-7">
            {diagrams.map((d) => (
              <li key={d.name}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/diagrams/${d.name}-${lang}.svg`} alt={d.title[lang]} width={800} height={d.h} loading="lazy" decoding="async" />
                <p>
                  <Link href={`/blog/${d.guide}`} className="link">{d.title[lang]}</Link>
                </p>
                <p className="res-draw-files">
                  {(["png", "svg"] as const).map((x) => (
                    <a key={x} href={`/diagrams/${d.name}-${lang}.${x}`} download className="link">
                      {x.toUpperCase()} <span className="sr-only">{t(`file, ${d.title.en}`, `फ़ाइल, ${d.title.hi}`)}</span>
                    </a>
                  ))}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="surface-light hm-sec !pt-0 scroll-mt-24" id="embed" aria-labelledby="embed-heading">
        <div className="page-container">
          <h2 id="embed-heading" className="h-md">{t("Put a calculator on your website", "अपनी वेबसाइट पर कैलकुलेटर लगाइए")}</h2>
          <p className="say mt-4">
            {t("Pick one and paste the code into your page. It is free, needs no account and has no visitor tracking in it. A credit is up to you.", "एक चुनिए और कोड अपने पेज में पेस्ट कीजिए। यह मुफ़्त है, अकाउंट नहीं चाहिए और इसमें विज़िटर की कोई ट्रैकिंग नहीं है। नाम देना या न देना आपकी मर्ज़ी है।")}
          </p>
          <EmbedPicker options={embeds.map((e) => ({ id: e.id, name: e.name[lang], code: embedCode(e, lang, baseUrl), view: `/embed/${lang}/${e.id}` }))} />
          <p className="hm-links">
            <Link href="/press" className="link">{t("Writing about us? Facts, logos and photos", "हमारे बारे में लिख रहे हैं? जानकारी, लोगो और फ़ोटो")}</Link>
          </p>
        </div>
      </section>

      <ClosingBand heading={t("Worked out your list?", "लिस्ट बन गई?")} quoteHref={quoteLink({})} waMessage={ASK[lang]} />
    </>
  );
}
