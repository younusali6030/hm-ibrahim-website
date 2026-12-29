import type { Metadata } from "next";
import { buildPageMeta, pageUrl } from "@/lib/seo";
import { tt, type Lang } from "@/lib/locale";
import { indorePagesHi, indoreFaqsHi, indorePhotosHi, placesHi } from "@/content/hi/indore";
import { localize } from "@/lib/localize";
import Link from "@/components/LocaleLink";
import { quoteLink } from "@/lib/enquiry";
import Image from "next/image";
import { indorePageSlugs, getIndorePage, type IndorePage } from "@/content/indorePages";
import { getProductBySlug, getProductImages, getCategoryBySlug } from "@/content/products";
import { indoreFaqs, indorePhotos, outsideIndore, supplied } from "@/content/indoreStory";
import { baseUrl, localSeo } from "@/lib/site";
import { breadcrumbList, faqPage } from "@/lib/schema";
import { SeoJsonLd } from "@/components/SeoJsonLd";
import { PageHero } from "@/components/site/PageHero";
import { Seam } from "@/components/site/Seam";
import { Faqs } from "@/components/site/Faqs";
import { ClosingBand } from "@/components/site/ClosingBand";
import { NoPhoto } from "@/components/catalog/LedgerRow";
import { distanceKm } from "@/components/indore/distance";
import { RouteFinder } from "@/components/indore/RouteFinder";
import { IndoreReels } from "@/components/indore/IndoreReels";
import { regionPlaces } from "@/content/indoreRegion";
import { supplyPlaces } from "@/content/supplyArea";
import { site } from "@/content/site";
import { ReviewsList } from "@/components/trust/ReviewsList";
import { VisitUs } from "@/components/visit/VisitUs";
import { T } from "@/lib/i18n";
import "@/components/catalog/catalog.css";
import "@/components/indore/indore.css";

const { rajwadaNight, rajwadaDay, chhatri, choral } = indorePhotos;

const TITLE = "Iron & Hardware in Indore | Loha Mandi, Siyaganj, Est. 1939";
const DESCRIPTION =
  "Iron, wire mesh and hardware from Siyaganj's Loha Mandi, Indore, since 1939. We supply builders, schools, Pithampur factories and farmers across MP.";

/** Real places named on the page, also declared to search engines. */
const PLACES_MENTIONED = [
  "Siyaganj", "Loha Mandi", "Rajwada", "Sarafa Bazaar", "Chhappan Dukan", "Lal Bagh Palace", "Krishnapura Chhatris",
  "Khajrana", "Palasia", "Vijay Nagar", "Bhawarkuan", "Rau", "Mhow", "Sanwer Road", "Pithampur",
];

const TITLE_HI = "इंदौर में लोहा और हार्डवेयर | लोहा मंडी, सियागंज, 1939 से";
const DESCRIPTION_HI =
  "सियागंज की लोहा मंडी, इंदौर से 1939 से लोहा, वायर मेश और हार्डवेयर। बिल्डर, स्कूल, पीथमपुर की फैक्ट्रियाँ और पूरे मध्य प्रदेश के किसान हमसे माल लेते हैं।";

const pageSchema = (lang: Lang) => ({
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: lang === "hi" ? TITLE_HI : TITLE,
  description: lang === "hi" ? DESCRIPTION_HI : DESCRIPTION,
  url: pageUrl("indore", lang),
  inLanguage: lang === "hi" ? "hi-IN" : "en-IN",
  about: { "@type": "City", name: "Indore", containedInPlace: { "@type": "State", name: localSeo.state } },
  mentions: PLACES_MENTIONED.map((name) => ({ "@type": "Place", name: `${name}, Indore` })),
  primaryImageOfPage: { "@type": "ImageObject", url: `${baseUrl}${rajwadaNight.src}`, width: rajwadaNight.width, height: rajwadaNight.height },
});

/** Each photo with its author and licence, so search engines and readers see the credit. */
const imageSchemas = (lang: Lang) => Object.entries(indorePhotos).map(([key, p]) => ({
  "@context": "https://schema.org",
  "@type": "ImageObject",
  contentUrl: `${baseUrl}${p.src}`,
  name: lang === "hi" ? indorePhotosHi[key].subject : p.subject,
  description: lang === "hi" ? indorePhotosHi[key].alt : p.alt,
  width: p.width,
  height: p.height,
  creditText: `${p.author} / Wikimedia Commons`,
  creator: { "@type": "Person", name: p.author },
  copyrightNotice: `${p.author}, ${p.license}`,
  license: p.licenseUrl,
  acquireLicensePage: p.sourceUrl,
}));

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params;
  const lang = params.lang as Lang;
  return buildPageMeta({
    lang,
    title: TITLE,
    description: DESCRIPTION,
    path: "indore",
    image: {
      url: "/indore/og-indore.jpg",
      alt:
        lang === "hi"
          ? "रात में राजवाड़ा, इंदौर: सियागंज में 1939 से एचएम इब्राहिम एंड कंपनी, लोहा और हार्डवेयर"
          : "Rajwada, Indore, at night: HM Ibrahim & Co, iron and hardware in Siyaganj since 1939",
    },
  });
}

function imageFor(page: IndorePage) {
  const p = page.productSlugs.map((s) => getProductBySlug(s)).find(Boolean);
  if (!p) return null;
  return getProductImages(p, getCategoryBySlug(p.categorySlug))[0] ?? null;
}

const PLACES = [
  "Siyaganj", "Loha Mandi", "Rajwada", "Sarafa Bazaar", "Chhappan Dukan", "Lal Bagh", "Khajrana",
  "Palasia", "Vijay Nagar", "Rau", "Mhow", "Pithampur",
];

/** Bands of straight-line distance, in km. The road is longer: the shop supplies up to about 300 to 400 km, which the page does not state (owner, 21 Dec 2026). */
const BANDS = [
  { to: 75, en: "Up to 75 km", hi: "75 किमी तक" },
  { to: 150, en: "75 to 150 km", hi: "75 से 150 किमी" },
  { to: Infinity, en: "Over 150 km", hi: "150 किमी से आगे" },
];

export default async function IndoreIndexPage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params;
  const lang = params.lang as Lang;
  const t = tt(lang);
  const hi = lang === "hi";
  const pages = indorePageSlugs.map((s) => getIndorePage(s)).filter((p): p is IndorePage => p != null);
  const faqSource = hi ? indoreFaqsHi : indoreFaqs;
  const faqs = faqSource.map((f, i) => ({ ...f, id: `indore-${i + 1}` }));
  const reach = regionPlaces
    .map((p) => ({ id: p.id, name: hi ? p.nameHi : p.name, km: distanceKm(p.lat, p.lon) }))
    .sort((a, b) => a.km - b.km);
  const reachMax = Math.max(...reach.map((r) => r.km));
  const supply = supplyPlaces
    .map((p) => ({ name: hi ? p.nameHi : p.name, big: p.big, km: distanceKm(p.lat, p.lon) }))
    .sort((a, b) => a.km - b.km);
  const areas = [
    { label: t("Indore and next to it", "इंदौर और आसपास"), places: (hi ? placesHi : PLACES).map((name) => ({ name, big: true as boolean | undefined })) },
    ...BANDS.map((b, i) => ({
      label: hi ? b.hi : b.en,
      places: supply.filter((p) => p.km <= b.to && p.km > (BANDS[i - 1]?.to ?? 0)),
    })),
  ];
  const pageH1 = (page: IndorePage) => (hi ? indorePagesHi[page.slug].h1 : page.h1);

  return (
    <>
      <SeoJsonLd
        lang={lang}
        data={[
          pageSchema(lang),
          breadcrumbList([
            { name: t("Home", "होम"), url: "/" },
            { name: t("Indore", "इंदौर"), url: "/indore" },
          ]),
          faqPage(faqSource) ?? {},
          ...imageSchemas(lang),
        ]}
      />

      <PageHero
        long
        crumbs={[
          { name: t("Home", "होम"), url: "/" },
          { name: t("Indore", "इंदौर"), url: "/indore" },
        ]}
        lang={lang}
        title={<T en="We have sold iron to Indore since 1939. We watched it grow." hi="हम 1939 से इंदौर को लोहा बेच रहे हैं। हमने इसे बढ़ते देखा है।" />}
        lede={t(
          "One counter in Siyaganj, Indore's iron and hardware market. The same promise since the day it opened: the right material, a fair rate, and a straight answer.",
          "सियागंज, इंदौर के लोहा-हार्डवेयर बाज़ार में एक काउंटर। जिस दिन खुला, उसी दिन से एक ही वादा: सही माल, सही रेट, सीधा जवाब।"
        )}
        photo={{ src: rajwadaNight.src, alt: hi ? indorePhotosHi.rajwadaNight.alt : rajwadaNight.alt, position: "50% 58%" }}
        after={
          <dl className="facts mt-8 max-w-xl">
            <div>
              <dt>{t("Counter opened", "काउंटर खुला")}</dt>
              <dd>1939</dd>
            </div>
            <div>
              <dt>{t(`On Google, from ${site.googleReview.reviewCount} reviews`, `गूगल पर, ${site.googleReview.reviewCount} रिव्यू`)}</dt>
              <dd>{site.googleReview.rating}</dd>
            </div>
          </dl>
        }
      >
        <Link href="/contact" className="btn btn-main">
          <T en="Get a quote" hi="कोटेशन पाएँ" />
        </Link>
        <a href="#visit" className="btn">
          <T en="Visit our Indore shop" hi="हमारी इंदौर की दुकान पर आइए" />
        </a>
      </PageHero>

      <section id="visit" className="surface-light hm-sec scroll-mt-16" aria-label={t("Visit the counter", "काउंटर पर आइए")}>
        <div className="page-container two">
          <VisitUs source="indore_visit" />
          <RouteFinder />
        </div>
      </section>

      <section className="surface-light hm-sec" aria-labelledby="story-heading">
        <div className="page-container">
          <h2 id="story-heading" className="h-md max-w-[22ch]">
            <T
              en="The commercial capital of Madhya Pradesh, and the counter that has supplied it since 1939"
              hi="मध्य प्रदेश की व्यावसायिक राजधानी, और वह काउंटर जो 1939 से इसे सप्लाई कर रहा है"
            />
          </h2>
          <div className="two mt-8 md:mt-12">
            <figure>
              <div className="tile !aspect-[4/3] !h-auto">
                <Image src={rajwadaDay.src} alt={hi ? indorePhotosHi.rajwadaDay.alt : rajwadaDay.alt} fill sizes="(min-width: 900px) 500px, 100vw" />
              </div>
              {/* Rajwada is a landmark of the city, not a place we supplied. */}
              <figcaption className="quiet mt-2">{t("Rajwada, Indore: the city we supply", "राजवाड़ा, इंदौर: वह शहर जिसे हम सप्लाई करते हैं")}</figcaption>
            </figure>
            <div className="say">
              <p>
                <T
                    en="Indore is the largest city in Madhya Pradesh and its commercial capital. It grew from a Holkar trading town around Rajwada and the old bazaars into a city that trades, manufactures and builds: the factories of Pithampur and the Sanwer Road industrial area on one side, Sarafa Bazaar and Chhappan Dukan on the other, and new buildings going up along AB Road, Vijay Nagar, Bhawarkuan and the Super Corridor."
                    hi="इंदौर मध्य प्रदेश का सबसे बड़ा शहर और उसकी व्यावसायिक राजधानी है। होल्कर काल के एक व्यापारिक कस्बे से, राजवाड़ा और पुराने बाज़ारों के आसपास बढ़ते हुए यह ऐसा शहर बना जो व्यापार करता है, बनाता है और निर्माण करता है: एक तरफ पीथमपुर की फैक्ट्रियाँ और सांवेर रोड का औद्योगिक क्षेत्र, दूसरी तरफ सराफा बाज़ार और छप्पन दुकान, और एबी रोड, विजय नगर, भंवरकुआँ और सुपर कॉरिडोर पर उठती नई इमारतें।"
                  />
              </p>
              <p>
                <T
                    en="Siyaganj and Loha Mandi are where that building starts. For generations, builders and fabricators from Palasia and Vijay Nagar to Rau and Mhow have come to these lanes for iron, steel, wire, mesh and hardware. Our counter at 60 Siyaganj Main Road, opposite Tijori Gali, opened in 1939 and has been here ever since."
                    hi="इस निर्माण की शुरुआत सियागंज और लोहा मंडी से होती है। पीढ़ियों से पलासिया और विजय नगर से लेकर राऊ और महू तक के बिल्डर और फैब्रिकेटर लोहा, स्टील, तार, जाली और हार्डवेयर के लिए इन्हीं गलियों में आते रहे हैं। 60 सियागंज मेन रोड, तिजोरी गली के सामने, हमारा काउंटर 1939 में खुला और तब से यहीं है।"
                  />
              </p>
              <p className="say-lead">
                <T
                    en="We did not build Indore. Contractors, fabricators, schools, factories and farmers did. But every one of them needed material they could trust, at a rate that was fair, from someone who would still be there for the next order. That has been our whole job."
                    hi="इंदौर हमने नहीं बनाया। उसे ठेकेदारों, फैब्रिकेटरों, स्कूलों, फैक्ट्रियों और किसानों ने बनाया। लेकिन हर किसी को भरोसे का माल चाहिए था, सही रेट पर, और ऐसे आदमी से जो अगले ऑर्डर पर भी वहीं मिले। हमारा पूरा काम यही रहा है।"
                  />
              </p>
            </div>
          </div>
        </div>
      </section>

      <Seam to="dark" />
      <section className="surface-dark hm-sec" aria-labelledby="city-heading">
        <div className="page-container">
          <div className="hm-head">
            <h2 id="city-heading">
              <T en="Indore, as we have watched it grow" hi="इंदौर, जैसा हमने उसे बढ़ते देखा" />
            </h2>
          </div>
          <ul className="pics" tabIndex={0} aria-label={t("Photos of Indore and our shop", "इंदौर और हमारी दुकान की तस्वीरें")}>
            {[
              { src: chhatri.src, alt: hi ? indorePhotosHi.chhatri.alt : chhatri.alt, label: t("Krishnapura Chhatris", "कृष्णपुरा छत्रियाँ") },
              {
                src: "/about/storefront-hero.jpg",
                alt: t(
                  "The HM Ibrahim & Co counter at 60 Siyaganj Main Road, Indore, with wire mesh and chain link out front",
                  "60 सियागंज मेन रोड, इंदौर पर एच एम इब्राहिम एंड कंपनी का काउंटर, आगे वायर मेश और चेन लिंक रखे हुए"
                ),
                label: t("Our counter, Siyaganj", "हमारा काउंटर, सियागंज"),
              },
              { src: choral.src, alt: hi ? indorePhotosHi.choral.alt : choral.alt, label: t("Choral dam, Mhow", "चोरल डैम, महू") },
              {
                src: "/about/warehouse-stock-1.png",
                alt: t(
                  "CM and Border barbed wire and chain link coils stacked in the HM Ibrahim & Co warehouse",
                  "एचएम इब्राहिम एंड कंपनी के गोदाम में रखे सीएम और बॉर्डर के कांटेदार तार और चेन लिंक के कॉइल"
                ),
                label: t("Our stock", "हमारा स्टॉक"),
              },
            ].map((p) => (
              <li key={p.src}>
                <div className="tile">
                  <Image src={p.src} alt={p.alt} fill sizes="(min-width: 900px) 58vw, 78vw" />
                </div>
                <p>{p.label}</p>
              </li>
            ))}
          </ul>
          <p className="say mt-8 text-[#dbe2e5]">
            <T
                en="Rajwada and Sarafa Bazaar in the old city, Chhappan Dukan and Palasia, Lal Bagh Palace, Khajrana, the Krishnapura Chhatris, and out to Rau, Mhow, the Choral dam and the Pithampur industrial area. Builders and fabricators working across all of them come to Siyaganj for iron, wire and mesh."
                hi="पुराने शहर में राजवाड़ा और सराफा बाज़ार, छप्पन दुकान और पलासिया, लाल बाग पैलेस, खजराना, कृष्णपुरा छत्रियाँ, और आगे राऊ, महू, चोरल डैम और पीथमपुर औद्योगिक क्षेत्र तक। इन सब जगहों पर काम करने वाले बिल्डर और फैब्रिकेटर लोहा, तार और जाली के लिए सियागंज आते हैं।"
              />
          </p>
        </div>
      </section>
      <Seam to="light" />

      <section className="surface-light hm-sec" aria-labelledby="reach-heading">
        <div className="page-container two two-stick">
          <div>
            <h2 id="reach-heading" className="h-md">
              <T en="How far our Indore counter is from Dewas, Ujjain, Mhow and Pithampur" hi="हमारा इंदौर काउंटर देवास, उज्जैन, महू और पीथमपुर से कितनी दूर है" />
            </h2>
            <p className="say quiet mt-4">
              <T
                en="Straight-line distance from 60 Siyaganj Main Road to each town centre. The road is longer. Delivery arrangements are confirmed with each quotation."
                hi="60 सियागंज मेन रोड से हर शहर के केंद्र तक की सीधी दूरी। सड़क से दूरी इससे ज़्यादा होती है। डिलीवरी की व्यवस्था हर कोटेशन के साथ तय होती है।"
              />
            </p>
          </div>
          <div>
            <p className="quiet mb-2">{t("Choose a town to enquire for it.", "पूछताछ के लिए कोई शहर चुनिए।")}</p>
            <ul className="rows reach">
              {reach.map((r) => (
                <li key={r.id} className="!py-0">
                  <Link href={quoteLink({ location: r.name })} className="link">
                    {r.name}
                  </Link>
                  <i aria-hidden="true" style={{ ["--w" as string]: `${Math.round((r.km / reachMax) * 100)}%` }} />
                  <b>
                    {r.km} <small>{t("km", "किमी")}</small>
                  </b>
                </li>
              ))}
            </ul>
            <h3 className="h-md mt-12">{t("Big city or small village, one counter in Indore.", "बड़ा शहर हो या छोटा गाँव, काउंटर एक ही: इंदौर में।")}</h3>
            <p className="say mt-3">{t("Some of the places we supply:", "जिन जगहों पर हमारा माल जाता है, उनमें से कुछ:")}</p>
            <dl className="places">
              {areas.map((a) => (
                <div key={a.label}>
                  <dt>{a.label}</dt>
                  <dd>
                    <ul>
                      {a.places.map((p) => (
                        <li key={p.name} className={p.big ? "places-big" : undefined}>
                          {p.name}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-6">
              {t("Your town or village not here?", "आपका शहर या गाँव यहाँ नहीं है?")}{" "}
              <Link href="/contact" className="link">
                {t("Tell us where you need it", "बताइए माल कहाँ चाहिए")}
              </Link>
            </p>
          </div>
        </div>
      </section>

      <section className="surface-light hm-sec scroll-mt-24" id="outside-indore" aria-labelledby="outside-heading">
        <div className="page-container two">
          <div>
            <h2 id="outside-heading" className="h-md">{outsideIndore.heading[lang]}</h2>
            <p className="say mt-4">{outsideIndore.lead[lang]}</p>
            <ol className="order-steps rows mt-5">
              {outsideIndore.steps.map((s) => (
                <li key={s.en}>{s[lang]}</li>
              ))}
            </ol>
          </div>
          <div>
            <h3 className="h-md">{outsideIndore.linksHeading[lang]}</h3>
            <ul className="rows mt-5">
              {outsideIndore.links.map((l) => (
                <li key={l.href} className="rows-a">
                  <Link href={l.href}>{l[lang]}</Link>
                </li>
              ))}
            </ul>
            <h3 className="h-sm mt-8">{outsideIndore.toolsHeading[lang]}</h3>
            <ul className="mt-2">
              {outsideIndore.tools.map((l) => (
                <li key={l.href} className="py-1.5">
                  <Link href={l.href} className="link">{l[lang]}</Link>
                </li>
              ))}
            </ul>
            <Link href="/contact" className="btn btn-main mt-8">
              {t("Send your list", "अपनी लिस्ट भेजें")}
            </Link>
          </div>
        </div>
      </section>

      <Seam to="dark" />
      <section className="surface-dark hm-sec scroll-mt-24" id="supplied" aria-labelledby="supplied-heading">
        <div className="page-container two two-flip">
          <div>
            <h2 id="supplied-heading" className="h-md">
              <T en="From a school campus to a farmer's boundary" hi="स्कूल के कैंपस से किसान की मेड़ तक" />
            </h2>
            <ul className="rows supplied mt-7">
              {supplied.map((s) => (
                <li key={s.name}>
                  <h3><T en={s.name} hi={s.nameHi} /></h3>
                  <p><T en={s.line} hi={s.lineHi} /></p>
                </li>
              ))}
            </ul>
            <p className="say-lead mt-8">
              <T
                  en="We grow when Indore grows. We aim to be the counter this city's builders, factories and farmers trust first, and to keep contributing to its growth."
                  hi="इंदौर बढ़ता है तो हम बढ़ते हैं। हमारा लक्ष्य है कि इस शहर के बिल्डर, फैक्ट्रियाँ और किसान सबसे पहले हम पर भरोसा करें, और हम इसकी तरक्की में योगदान देते रहें।"
                />
            </p>
          </div>
          <div>
            <p className="mb-5 text-[#dbe2e5]">
              <T
                en="Real stock and real customers, filmed at our Indore shop. Tap a video to play it with sound."
                hi="असली माल और असली ग्राहक, हमारी इंदौर की दुकान पर फ़िल्माए गए। आवाज़ के साथ चलाने के लिए वीडियो पर टैप करें।"
              />
            </p>
            <IndoreReels />
          </div>
        </div>
      </section>
      <Seam to="light" />

      <section className="surface-light hm-sec scroll-mt-24" id="range" aria-labelledby="range-heading">
        <div className="page-container">
          <div className="hm-head">
            <h2 id="range-heading">
              <T en="What we supply in Indore" hi="इंदौर में हम क्या-क्या देते हैं" />
            </h2>
            <p>
              <T
                  en="Across Indore, from Palasia, Vijay Nagar, Bhawarkuan and Rau to the Super Corridor and Sanwer Road, and to Mhow, Pithampur, Dewas and Ujjain. Orders accepted across India; delivery arrangements confirmed with each quotation."
                  hi="पूरे इंदौर में, पलासिया, विजय नगर, भंवरकुआँ और राऊ से लेकर सुपर कॉरिडोर और सांवेर रोड तक, और महू, पीथमपुर, देवास और उज्जैन तक। पूरे भारत से ऑर्डर स्वीकार किए जाते हैं; डिलीवरी की व्यवस्था हर कोटेशन के साथ तय की जाती है।"
                />
            </p>
          </div>
          <ul className="pts">
            {pages.map((page) => {
              const img = imageFor(page);
              return (
                <li key={page.slug} className="pt">
                  <div className="tile pt-pic">
                    {img ? <Image src={img} alt="" fill sizes="(min-width: 1200px) 290px, (min-width: 640px) 32vw, 48vw" /> : <NoPhoto name={pageH1(page)} />}
                  </div>
                  <h3>
                    <Link href={`/indore/${page.slug}`}>{pageH1(page)}</Link>
                  </h3>
                </li>
              );
            })}
          </ul>
          <p className="hm-links">
            <Link href="/indore/rate-list" className="link">
              {t("See every rate on one page", "सारे रेट एक पेज पर देखें")}
            </Link>
          </p>
        </div>
      </section>

      <Faqs heading={<T en="What people ask us about buying iron in Indore" hi="इंदौर में लोहा खरीदने के बारे में लोग क्या पूछते हैं" />} faqs={faqs} />
      <ReviewsList lang={lang} max={3} title={t("What Indore buyers say", "इंदौर के खरीदार क्या कहते हैं")} />

      <ClosingBand
        heading={t("Need iron, wire or mesh in Indore?", "इंदौर में लोहा, तार या जाली चाहिए?")}
        headingId="indore-close-heading"
        waMessage={t("Hi, I'm in Indore and would like a rate. Product, size and quantity: ", "नमस्ते, मैं इंदौर में हूँ और रेट जानना चाहता हूँ। उत्पाद, साइज़ और मात्रा: ")}
      />
    </>
  );
}
