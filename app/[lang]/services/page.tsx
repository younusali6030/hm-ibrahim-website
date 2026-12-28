import type { Metadata } from "next";
import { buildPageMeta, pageUrl } from "@/lib/seo";
import { localize } from "@/lib/localize";
import { allProducts } from "@/content/products";
import { isCutToSize } from "@/components/product/specSheet";
import { tt, type Lang } from "@/lib/locale";
import { siteHi } from "@/content/hi/site";
import Link from "@/components/LocaleLink";
import { baseUrl, site } from "@/lib/site";
import { services } from "@/content/services";
import { SeoJsonLd } from "@/components/SeoJsonLd";
import { PageHero } from "@/components/site/PageHero";
import { Seam } from "@/components/site/Seam";
import { ReviewsList } from "@/components/trust/ReviewsList";
import { ClosingBand } from "@/components/site/ClosingBand";
import { T } from "@/lib/i18n";
import Image from "next/image";
import { OrderJourney, OrderRail, OrderScene, type OrderSceneCopy, type PrepStep } from "@/components/services/OrderPrep";

function servicesPageSchema(lang: Lang) {
  const hi = lang === "hi";
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: hi ? `सेवाएँ, ${siteHi.name}` : `Services, ${site.name}`,
    description: hi
      ? `${siteHi.name}, सियागंज, इंदौर से रिटेल, थोक, बल्क ऑर्डर, गोदाम और डिलीवरी।`
      : `Retail, wholesale, bulk orders, warehouse and delivery from ${site.name}, Siyaganj, Indore.`,
    url: pageUrl("services", lang),
  };
}

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params;
  return buildPageMeta({
    lang: params.lang as Lang,
    title: "Services: Retail, Wholesale and Bulk Supply",
    description: `Retail, wholesale, bulk orders, warehouse and delivery. How ${site.name} serves builders, contractors and customers in Indore.`,
    path: "services",
  });
}

/** One photograph per service, each of different real material. */
const PHOTOS: Record<string, { src: string; position?: string; en: string; hi: string }> = {
  retail: { src: "/services/service-retail-customers.jpg", position: "50% 0%", en: "Customers at the counter in our Siyaganj shop", hi: "हमारी सियागंज की दुकान के काउंटर पर ग्राहक" },
  wholesale: { src: "/services/service-wholesale-wire.jpg", position: "60% 20%", en: "Shoeb sitting among stacks of binding wire and Tata Wiron coils", hi: "बाइंडिंग तार और टाटा वायरॉन के कॉइल के ढेर के बीच बैठे शोएब" },
  contractor: { src: "/services/service-bulk-truck.jpg", position: "4% 50%", en: "A truck loaded with CM and Border chain link rolls, steel bars stacked beside it", hi: "सीएम और बॉर्डर चेन लिंक के रोल से लदा ट्रक, पास में रखे स्टील के सरिये" },
  warehouse: { src: "/services/service-warehouse-shoeb.jpg", position: "72% 40%", en: "Shoeb in the godown with concertina wire coils and wrapped stock", hi: "गोदाम में कंसर्टिना तार के कॉइल और पैक किए हुए स्टॉक के साथ शोएब" },
  delivery: { src: "/services/service-delivery-loading.jpg", position: "45% 30%", en: "Rolls of plastic mesh tied onto an auto rickshaw outside the shop", hi: "दुकान के बाहर ऑटो रिक्शा पर बाँधे जा रहे प्लास्टिक जाली के रोल" },
  fabrication: { src: "/services/service-cutting-weldmesh.jpg", en: "Welded mesh being cut from the roll with a bolt cutter", hi: "बोल्ट कटर से रोल में से काटी जा रही वेल्डमेश" },
};

export default async function ServicesPage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params;
  const lang = params.lang as Lang;
  const t = tt(lang);
  const items = localize(services, lang);
  // One source for "what the counter cuts": the same rule that puts the "Cut to size" stamp on a product page.
  const cutNames = allProducts.filter(isCutToSize).map((p) => localize(p, lang).name);
  const PREP: PrepStep[] = [
    { key: "list", label: t("Send your list", "अपनी सूची भेजिए"), line: t("Share the product, size and quantity.", "उत्पाद, साइज़ और मात्रा बताइए।") },
    { key: "check", label: t("We check the details", "हम ब्योरा जाँचते हैं"), line: t("We confirm specifications, stock and the quotation.", "हम स्पेसिफ़िकेशन, स्टॉक और कोटेशन पक्का करते हैं।") },
    { key: "prepare", label: t("Material is prepared", "माल तैयार होता है"), line: t("Your confirmed order is measured, counted or packed as appropriate.", "आपका पक्का ऑर्डर ज़रूरत के हिसाब से नापा, गिना या पैक किया जाता है।") },
    { key: "handover", label: t("Pickup or delivery", "पिकअप या डिलीवरी"), line: t("Arrange collection or discuss delivery for your location.", "खुद ले जाने की व्यवस्था कीजिए, या अपनी जगह के लिए डिलीवरी पर बात कीजिए।") },
  ];
  // Words over the hero picture. An example list and the shop's own handover terms: no sizes, rates or stock figures.
  const SCENE: OrderSceneCopy = {
    listTitle: t("Your list", "आपकी सूची"),
    example: t("example", "उदाहरण"),
    items: [t("Welded mesh", "वेल्डेड मेश"), t("Binding wire", "बाइंडिंग वायर"), t("TMT bars", "टीएमटी सरिया")],
    fieldsTitle: t("Details we confirm", "हम ये ब्योरा पक्का करते हैं"),
    fields: [t("Material", "माल"), t("Size", "साइज़"), t("Quantity", "मात्रा")],
    preparedTitle: t("Your order", "आपका ऑर्डर"),
    prepared: t("Grouped and secured", "इकट्ठा और बँधा हुआ"),
    handover: [
      { term: t("Pickup", "पिकअप"), detail: t("Siyaganj counter", "सियागंज काउंटर") },
      { term: t("Delivery", "डिलीवरी"), detail: t("Confirmed with your quotation", "कोटेशन के साथ तय") },
    ],
  };
  return (
    <>
      <SeoJsonLd data={servicesPageSchema(lang)} lang={lang} />
      <OrderJourney>
        <PageHero
          title={<T en="One counter for a single coil or a whole site" hi="एक काउंटर: एक कॉइल से पूरी साइट तक" />}
          long
          lede={t("We serve retail customers, wholesalers, contractors and industrial buyers with supply and support to match the order.", "हम रिटेल ग्राहकों, थोक व्यापारियों, ठेकेदारों और औद्योगिक खरीदारों को ऑर्डर के हिसाब से सप्लाई और सहयोग देते हैं।")}
          art={<OrderScene copy={SCENE} />}
          footer={<OrderRail steps={PREP} heading={t("Your order, from list to collection", "आपका ऑर्डर: सूची से माल उठाने तक")} />}
        >
          <Link href="/contact" className="btn btn-main"><T en="Get a quote" hi="कोटेशन पाएँ" /></Link>
          <Link href="/products" className="btn"><T en="Browse the range" hi="पूरी रेंज देखें" /></Link>
        </PageHero>
      </OrderJourney>
      <Seam to="light" />

      <section className="surface-light hm-sec !pt-8 md:!pt-14" aria-labelledby="services-heading">
        <div className="page-container">
          <div className="hm-head">
            <h2 id="services-heading">{t("Six ways we serve", "सेवा के छह तरीके")}</h2>
          </div>
          <ul className="svc">
            {items.map((s) => {
              const photo = PHOTOS[s.slug];
              return (
                <li key={s.slug} className="settle">
                  {photo && (
                    <div className="tile">
                      <Image src={photo.src} alt={t(photo.en, photo.hi)} fill sizes="(min-width: 900px) 56vw, 100vw" style={{ objectPosition: photo.position }} />
                    </div>
                  )}
                  <h3>{s.title}</h3>
                  <p className="say quiet">{s.description}</p>
                  {s.slug === "fabrication" && cutNames.length > 0 && (
                    <p className="say">
                      {t("Cut to size at the counter: ", "काउंटर पर नाप से काटा जाता है: ")}
                      {cutNames.join(", ")}
                      {t(". Everything else is sold in its standard length or pack.", "। बाकी सब कुछ उसकी मानक लंबाई या पैक में बिकता है।")}
                    </p>
                  )}
                  {(s.slug === "delivery" || s.slug === "fabrication") && (
                    <p className="quiet">{t("Subject to availability. Please enquire at the time of order.", "उपलब्धता के अनुसार। कृपया ऑर्डर के समय पूछ लें।")}</p>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="mt-8">
            <Link href="/wholesale" className="link">{t("Wholesale supply for shops, contractors and industry", "दुकानदार, ठेकेदार और उद्योग के लिए थोक सप्लाई")}</Link>
          </p>
        </div>
      </section>

      <ReviewsList lang={lang} max={3} title={t("From buyers who used the counter", "काउंटर से माल लेने वाले खरीदारों की ज़ुबानी")} />

      <ClosingBand heading={t("Send the list", "अपनी सूची भेजिए")} waMessage={t("Hi, I'd like a rate for an order. Product, size and quantity: ", "नमस्ते, मुझे एक ऑर्डर का रेट चाहिए। उत्पाद, साइज़ और मात्रा: ")} />
    </>
  );
}
