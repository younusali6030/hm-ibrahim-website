import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/LocaleLink";
import { ShopProof } from "@/components/trust/ShopProof";
import { PageAsk } from "@/components/conversion/PageAsk";
import { quoteLink } from "@/lib/enquiry";
import Image from "next/image";
import { inHouseBrands, getBrandById } from "@/content/brands";
import type { BrandId } from "@/content/brands";
import { brandPageVisuals, CHAIN_LINK_HEIGHTS } from "@/content/brandPages";
import { getProductBySlug } from "@/content/products";
import { baseUrl, site } from "@/lib/site";
import { buildPageMeta, pageUrl } from "@/lib/seo";
import { localize, tr } from "@/lib/localize";
import { tt, type Lang } from "@/lib/locale";
import { siteHi } from "@/content/hi/site";
import { SeoJsonLd } from "@/components/SeoJsonLd";
import { BrandVideo } from "../BrandVideo";
import { PageHero } from "@/components/site/PageHero";
import { Seam } from "@/components/site/Seam";
import { ClosingBand } from "@/components/site/ClosingBand";
import { Faqs } from "@/components/site/Faqs";
import { MarketSizes } from "@/components/product/MarketSizes";
import { brandGuides } from "@/content/brandGuides";
import { faqPage } from "@/lib/schema";

type Props = { params: Promise<{ lang: string; slug: string }> };

const validSlugs: BrandId[] = ["cm", "border", "tata"];

export function generateStaticParams() {
  return validSlugs.map((slug) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const { slug } = params;
  const lang = params.lang as Lang;
  const brandEn = getBrandById(slug as BrandId);
  const brand = localize(brandEn, lang);
  const visuals = localize(brandPageVisuals[slug as BrandId], lang);
  if (!brand?.pageContent || !validSlugs.includes(brand.id)) return { title: "Brand" };
  const isTata = brand.id === "tata";
  const description = isTata
    ? lang === "hi"
      ? `${siteHi.name}, सियागंज, इंदौर: अधिकृत टाटा वायरॉन डीलर। जीआई, बाइंडिंग और कांटेदार तार, चेन लिंक फेंसिंग (जाली)। रेट पूछें।`
      : `${site.name} is an authorised Tata Wiron dealer at Siyaganj, Indore: GI, binding and barbed wire and chain link fencing (jali). Ask for the rate.`
    : lang === "hi"
      ? `${brand.pageContent.subtitle} ${brand.name} कांटेदार तार और चेन लिंक फेंसिंग (जाली), ${siteHi.name}, सियागंज, इंदौर द्वारा 1939 से निर्मित और विक्रीत।`
      : `${brand.pageContent.subtitle} ${brand.name} barbed wire and chain link fencing (jali), made and sold by ${site.name}, Siyaganj, Indore since 1939.`;
  return buildPageMeta({
    lang,
    title: isTata
      ? lang === "hi"
        ? "इंदौर में अधिकृत टाटा वायरॉन डीलर: तार और जाली"
        : "Authorised Tata Wiron Dealer in Indore: Wire, Fencing"
      : `${brand.name} Barbed Wire & Chain Link Fencing in Indore`,
    description,
    path: `brands/${brand.id}`,
    ...(visuals ? { image: { url: visuals.hero.src, alt: visuals.hero.alt } } : {}),
  });
}

export default async function BrandPage(props: Props) {
  const params = await props.params;
  const { slug } = params;
  const lang = params.lang as Lang;
  const t = tt(lang);
  const hi = lang === "hi";
  if (!validSlugs.includes(slug as BrandId)) notFound();
  const brandEn = getBrandById(slug as BrandId);
  const brand = localize(brandEn, lang);
  const visuals = localize(brandPageVisuals[slug as BrandId], lang);
  if (!brandEn || !brand?.pageContent || !visuals) notFound();

  const isTata = brand.id === "tata";
  const RANGE: { slug: string; label: string; blurb: string; askBrand?: string; specs?: { label: string; value: string }[] }[] = [
    ...(isTata
      ? [{ slug: "gi-wire", label: t("GI wire", "जीआई तार"), blurb: t("Galvanised wire in coils, 8 to 18 SWG, for binding, light fencing and general use.", "बाँधने, हल्की फेंसिंग और सामान्य उपयोग के लिए कॉइल में गैल्वनाइज़्ड तार, 8 से 18 SWG।") }]
      : []),
    { slug: "barbed-wire", label: t("Barbed wire", "कांटेदार तार"), blurb: isTata ? t("Coils for farms, boundaries and security fencing, with Tata's coating.", "खेत, बाउंड्री और सुरक्षा फेंसिंग के लिए टाटा की कोटिंग वाले कॉइल।") : t("Single and double strand coils for farms, boundaries and security.", "खेत, बाउंड्री और सुरक्षा के लिए सिंगल और डबल स्ट्रैंड कॉइल।") },
    { slug: "chain-link-fencing", label: t("Chain link fencing (jali)", "चेन लिंक फेंसिंग (जाली)"), blurb: t("Rolls in a range of mesh sizes and heights for compounds, grounds and industry.", "कंपाउंड, मैदान और उद्योग के लिए अलग-अलग खानों और ऊँचाइयों के रोल।") },
    // Tata's own tools (Tata Agrico), not part of the Wiron wire line, so the enquiry carries the brand "Tata".
    ...(isTata
      ? [{
          slug: "binding-wire",
          label: t("Binding wire (kala taar)", "बाइंडिंग तार (काला तार)"),
          blurb: t("Soft black wire for tying sariya, in Tata's 5 kg bundles.", "सरिया बाँधने का नरम काला तार, टाटा के 5 किलो के बंडल में।"),
        },
        {
          slug: "sr-hoe-faurdha",
          label: t("Tata faurdha (hoe) blades", "टाटा फावड़े के फाल"),
          blurb: t("Tata Agrico blades from 1 to 1.8 kg for farm and site digging. The handle is fitted after purchase.", "खेत और साइट की खुदाई के लिए टाटा एग्रिको के 1 से 1.8 किलो के फाल। दस्ता खरीद के बाद लगता है।"),
          askBrand: "Tata",
          specs: [
            { label: t("Weights Tata makes", "टाटा के वज़न"), value: t("1, 1.05, 1.2, 1.25, 1.4, 1.6 and 1.8 kg", "1, 1.05, 1.2, 1.25, 1.4, 1.6 और 1.8 किलो") },
          ],
        },
        {
          slug: "sr-pickaxe-geti",
          label: t("Tata geti, ghan and sabbal", "टाटा गेंती, घन और सब्बल"),
          blurb: t("Tata Agrico pickaxe heads, sledge hammer heads and crowbars for breaking, digging and prying.", "तोड़ने, खोदने और उखाड़ने के लिए टाटा एग्रिको की गेंती, घन के हेड और सब्बल।"),
          askBrand: "Tata",
          specs: [
            { label: t("Pickaxe heads", "गेंती के हेड"), value: t("1.4 to 4 kg", "1.4 से 4 किलो") },
            { label: t("Hammer heads", "घन के हेड"), value: t("0.45 to 9 kg", "0.45 से 9 किलो") },
            { label: t("Crowbars", "सब्बल"), value: t("33 inch, 4 ft and 5.5 ft", "33 इंच, 4 फीट और 5.5 फीट") },
          ],
        },
        {
          slug: "shovel-d-handle",
          label: t("Tata shovels", "टाटा बेलचे"),
          blurb: t("Square-mouth shovel with the D handle fitted, for lifting sand, gravel, soil and concrete mix. A Tata tool, separate from the Wiron wire line.", "D हैंडल लगा चौकोर मुँह का बेलचा, रेत, गिट्टी, मिट्टी और कंक्रीट उठाने के लिए। यह टाटा का औज़ार है, वायरॉन तार की लाइन से अलग।"),
          askBrand: "Tata",
          specs: [
            { label: t("Type", "प्रकार"), value: t("Square blade with D handle (complete tool)", "चौकोर फाल, D हैंडल सहित (पूरा औज़ार)") },
            { label: t("Finish", "फ़िनिश"), value: t("Black", "काला") },
          ],
        }]
      : []),
  ];

  const { title, subtitle, body, prominentTagline } = brand.pageContent;
  const others = inHouseBrands.filter((b) => b.id !== brand.id).map((b) => localize(b, lang));
  const guide = brandGuides[brand.id];
  const faqs = guide.faqs.map((f) => ({ question: f.q[lang], answer: f.a[lang] }));
  const addr = hi ? siteHi.address : site.address;

  const schema = {
    "@context": "https://schema.org",
    "@type": "Brand",
    name: brand.name,
    url: pageUrl(`brands/${slug}`, lang),
    logo: `${baseUrl}${visuals.logoClear}`,
    description: subtitle,
    brand: { "@type": "Organization", name: hi ? siteHi.name : site.name },
  };

  return (
    <>
      <PageAsk
        en={`Hello HM Ibrahim & Co., I need ${brandEn.name} products. Please share the rate.\nProduct and size: \nQuantity: `}
        hi={`नमस्ते एचएम इब्राहिम एंड कंपनी, मुझे ${tr(brandEn.name, "hi")} का माल चाहिए। कृपया रेट बताइए।\nउत्पाद और साइज़: \nमात्रा: `}
        quoteHref={quoteLink({ brand: brandEn.id })}
      />
      <SeoJsonLd
        data={schema}
        lang={lang}
      />
      <SeoJsonLd data={faqPage(faqs)!} lang={lang} />
      <PageHero
        crumbs={[
          { name: t("Home", "होम"), url: "/" },
          { name: t("Brands", "ब्रांड"), url: "/brands" },
          { name: brand.name, url: `/brands/${brand.id}` },
        ]}
        lang={lang}
        tone={brand.id}
        title={title}
        lede={subtitle}
        photo={{ src: visuals.hero.src, alt: visuals.hero.alt }}
        after={
          <p className="mt-5 font-semibold">
            {isTata
              ? t("Made by Tata. We are an authorised Tata Wiron dealer at Siyaganj, Indore.", "टाटा का बनाया हुआ। हम सियागंज, इंदौर में टाटा वायरॉन के अधिकृत डीलर हैं।")
              : t("Our own brand. Sold from our shop at Siyaganj, Indore.", "हमारा अपना ब्रांड। हमारी सियागंज, इंदौर की दुकान से।")}
          </p>
        }
      >
        <Link href={quoteLink({ brand: brand.id })} className="btn btn-main">
          {hi ? `${brand.name} का कोटेशन पाएँ` : `Get a ${brand.name} quote`}
        </Link>
        <a href="#range" className="btn">
          {t("See the range", "रेंज देखिए")}
        </a>
      </PageHero>

      <section className="surface-light hm-sec" aria-label={hi ? `${brand.name} एक नज़र में` : `${brand.name} at a glance`}>
        <div className="page-container">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
            <span className="relative block h-16 w-28 shrink-0">
              <Image src={visuals.logoClear} alt={hi ? `${brand.name} लोगो` : `${brand.name} logo`} fill className="object-contain object-left" sizes="112px" />
            </span>
            {prominentTagline && <p className="say-lead">{prominentTagline}</p>}
          </div>
          <ShopProof className="mt-6" />
          <dl className="facts mt-8">
            {visuals.facts.map((f) => (
              <div key={f.small}>
                <dt>{f.small}</dt>
                <dd>{f.big}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="range" className="surface-light hm-sec scroll-mt-24" aria-labelledby="range-heading">
        <div className="page-container">
          <div className="hm-head">
            <h2 id="range-heading">{isTata ? t("What we stock from Tata", "टाटा का हम क्या-क्या रखते हैं") : hi ? `${brand.name} क्या बनाता है` : `What ${brand.name} makes`}</h2>
          </div>
          <ul className="brange">
            {RANGE.map((r) => {
              const product = localize(getProductBySlug(r.slug), lang);
              const variant = product?.brandVariants?.find((v) => v.brandId === brand.id);
              const pic = visuals.range?.[r.slug];
              const src = pic?.src ?? variant?.images[0];
              if (!product || !src) return null;
              const specs = r.specs ?? variant?.specs;
              const useCases = variant?.useCases ?? product.useCases;
              const askBrand = r.askBrand ?? brand.id;
              const spoken = r.askBrand ? r.label : `${brand.name} ${r.label}`;
              return (
                <li key={r.slug}>
                  <div className="brange-pic">
                    <Image src={src} alt={pic?.alt ?? spoken} fill sizes="(min-width: 900px) 620px, 100vw" className={pic ? "rounded-[5px] object-cover" : "object-contain p-4"} />
                  </div>
                  <div>
                    <h3 className="h-md">{r.label}</h3>
                    <p className="say quiet mt-3">{r.blurb}</p>
                    {specs && (
                      <dl className="sheet">
                        {specs.map((s) => (
                          <div key={s.label}>
                            <dt>{s.label}</dt>
                            <dd>{s.value}</dd>
                          </div>
                        ))}
                        {useCases && (
                          <div>
                            <dt>{t("Used for", "उपयोग")}</dt>
                            <dd>{useCases.join(", ")}</dd>
                          </div>
                        )}
                      </dl>
                    )}
                    <div className="ph-acts">
                      <Link href={quoteLink({ product: product.slug, category: product.categorySlug, brand: askBrand })} className="btn btn-main">
                        {t("Ask for the rate", "रेट पूछें")}
                        <span className="sr-only">: {spoken}</span>
                      </Link>
                      <Link href={`/products/${product.slug}`} className="btn">
                        {t("Full details", "पूरी जानकारी")}
                        <span className="sr-only">: {r.label}</span>
                      </Link>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="surface-light hm-sec">
        <div className="page-container">
          <MarketSizes sizes={guide.sizes} name={brand.name} heading={guide.heading[lang]} lang={lang} />
          <p className="mt-6 flex flex-wrap items-center gap-x-7">
            {guide.links.map((l) => (
              <Link key={l.href} href={l.href} className="link">
                {l.label[lang]}
              </Link>
            ))}
          </p>
          {isTata && (
            <figure className="mt-8 max-w-[400px]">
              <Image src="/brands/tata-wiron-dealer-board.jpg" alt={t("Tata Wiron Aayush board above our shop in Siyaganj, naming HM Ibrahim and Company as an authorised seller", "सियागंज की हमारी दुकान के ऊपर टाटा वायरॉन आयुष का बोर्ड, जिस पर अधिकृत विक्रेता में एचएम इब्राहिम एंड कंपनी का नाम है")} width={400} height={213} sizes="(min-width: 440px) 400px, 100vw" className="h-auto w-full rounded-[5px]" />
              <figcaption className="quiet mt-3">{t("The Tata Wiron board above our shop at Siyaganj, Indore.", "सियागंज, इंदौर की हमारी दुकान के ऊपर टाटा वायरॉन का बोर्ड।")}</figcaption>
            </figure>
          )}
        </div>
      </section>

      <Seam to="dark" />
      <section className="surface-dark hm-sec" aria-labelledby="story-heading">
        <div className={"page-container" + (isTata ? "" : " two two-flip")}>
          <div>
            <h2 id="story-heading" className="h-md">{hi ? `खरीदार ${brand.name} क्यों माँगते हैं` : `Why buyers ask for ${brand.name}`}</h2>
            <div className="say mt-6 text-[#dbe2e5]">
              {body.split(/\n\n+/).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              <p>
                {hi
                  ? `हमारी दुकान ${addr.line1}, ${addr.line2}, ${addr.city} से बिकता है। रिटेल और थोक।`
                  : `Sold from our shop at ${addr.line1}, ${addr.line2}, ${addr.city}. Retail and wholesale.`}
              </p>
            </div>
          </div>
          {!isTata && <BrandVideo />}
        </div>
      </section>
      <Seam to="light" />

      <section className="surface-light hm-sec" aria-labelledby="gallery-heading">
        <div className="page-container">
          <div className="hm-head">
            <h2 id="gallery-heading">
              {visuals.heights
                ? hi ? `${brand.name} चेन लिंक, हर ऊँचाई में` : `${brand.name} chain link, by height`
                : hi ? `हमारी शेल्फ पर ${brand.name}` : `${brand.name} on our shelves`}
            </h2>
          </div>
          {visuals.heights && (
            <div className="hts">
              <div className="hts-pics">
                {visuals.heights.map((h) => (
                  <div key={h.src} style={{ flexGrow: h.ratio, aspectRatio: h.ratio }}>
                    <Image src={h.src} alt={h.alt} fill sizes="(min-width: 900px) 440px, 55vw" />
                  </div>
                ))}
              </div>
              <div className="hts-list">
                <ul aria-label={t("Roll heights", "रोल की ऊँचाई")}>
                  {CHAIN_LINK_HEIGHTS.map((h) => (
                    <li key={h}>
                      <b>{h}</b> {t("ft", "फीट")}
                    </li>
                  ))}
                </ul>
                <p className="say">{t("Tell us the height you need when you order.", "ऑर्डर देते समय बताइए कि कितनी ऊँचाई चाहिए।")}</p>
              </div>
            </div>
          )}
          {visuals.gallery && (
            <ul className="pics" tabIndex={0} aria-label={hi ? `${brand.name} की तस्वीरें` : `Photos of ${brand.name} stock`}>
              {visuals.gallery.map((g) => (
                <li key={g.src}>
                  <div className={"tile" + (isTata ? " tile-white" : "")}>
                    <Image src={g.src} alt={g.alt} fill sizes="(min-width: 900px) 50vw, 78vw" />
                  </div>
                </li>
              ))}
            </ul>
          )}
          {others.length > 0 && (
            <p className="mt-6 flex flex-wrap items-center gap-x-7">
              {others.map((o) => o && (
                <Link key={o.id} href={`/brands/${o.id}`} className="link">
                  {o.id === "tata" ? t("See Tata Wiron", "टाटा वायरॉन देखें") : hi ? `${o.name} देखें` : `See ${o.name}`}
                </Link>
              ))}
            </p>
          )}
        </div>
      </section>

      <Faqs heading={hi ? `${brand.name} के बारे में सवाल` : `Questions about ${brand.name}`} faqs={faqs.map((f, i) => ({ id: `brand-${i + 1}`, ...f }))} />

      <ClosingBand
        heading={hi ? `अपनी साइट के लिए ${brand.name} चाहिए?` : `Need ${brand.name} for your site?`}
        headingId="close-heading"
        quoteHref={quoteLink({ brand: brand.id })}
        waMessage={hi ? `नमस्ते, मुझे ${brand.name} ब्रांड का तार चाहिए। उत्पाद, साइज़ और मात्रा: ` : `Hi, I need ${brand.name} brand wire. Product, size and quantity: `}
      />
    </>
  );
}
