import type { Metadata } from "next";
import Link from "@/components/LocaleLink";
import { quoteLink } from "@/lib/enquiry";
import Image from "next/image";
import { site } from "@/content/site";
import { buildPageMeta } from "@/lib/seo";
import { getWhatsAppLink } from "@/lib/utils";
import { stockedBrands } from "@/content/stockedBrands";
import { categories, getProductBySlug } from "@/content/products";
import { compareBrands } from "@/components/product/specSheet";
import { getBrandById, type BrandId } from "@/content/brands";
import { PageHero } from "@/components/site/PageHero";
import { BrandPanels } from "@/components/home/BrandsSplit";
import { ClosingBand } from "@/components/site/ClosingBand";
import { T } from "@/lib/i18n";
import { localize } from "@/lib/localize";
import { tt, type Lang } from "@/lib/locale";

// The root layout template appends " | HM Ibrahim & Co", so the title here carries no business name.
export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params;
  const lang = params.lang as Lang;
  return buildPageMeta({
    lang,
    title: "CM, Border & Tata Wiron Brands in Indore",
    description:
      "CM and Border are our own barbed wire and chain link brands. We are also an authorised Tata Wiron dealer at Siyaganj, Indore, and stock other makers' wire and mesh.",
    path: "brands",
    image: {
      url: "/brands/page-cm-header.jpg",
      alt:
        lang === "hi"
          ? "सीएम कांटेदार तार के कॉइल के ढेर, पीछे सीएम चेन लिंक के रोल"
          : "Stacks of CM barbed wire coils with CM chain link rolls behind",
    },
  });
}


const waLink = (message: string) => getWhatsAppLink(site.whatsapp, message);

/**
 * One row per common field, one column per brand, from the catalogue's brand variants through the same field
 * normaliser the product page uses ("Roll height" and "Height" are one row). The stocked Tata configuration is its own row.
 */
const COMPARE_FIELDS = ["Opening", "Wire size", "Height", "Length", "Finish", "Pack type", "Stocked configuration"];
const chainLinkVariants = getProductBySlug("chain-link-fencing")?.brandVariants ?? [];
const compareRows = compareBrands(chainLinkVariants).filter((r) => COMPARE_FIELDS.includes(r.label));
const compareCol = (brandId: BrandId) => chainLinkVariants.findIndex((v) => v.brandId === brandId);

const wironProducts = Array.from(
  new Map(
    categories
      .flatMap((c) => c.products)
      .filter((p) => p.brandVariants?.some((v) => v.brandId === "tata"))
      .map((p) => [p.slug, p] as const)
  ).values()
);

export default async function BrandsPage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params;
  const lang = params.lang as Lang;
  const t = tt(lang);
  const hi = lang === "hi";
  const tata = localize(getBrandById("tata"), lang);
  const cols: { id: BrandId; name: string }[] = [
    { id: "cm", name: t("CM", "सीएम") },
    { id: "border", name: t("Border", "बॉर्डर") },
    { id: "tata", name: t("Tata Wiron", "टाटा वायरॉन") },
  ];
  const stocked = localize(stockedBrands, lang);
  const catsL = localize(categories, lang);
  const wiron = localize(wironProducts, lang);
  const chainLink = localize(getProductBySlug("chain-link-fencing"), lang)?.brandVariants;
  const usesOf = (id: BrandId) => chainLink?.find((v) => v.brandId === id)?.useCases?.join(", ");

  return (
    <>
      <PageHero
        title={<T en="Wire & fencing brands in Indore" hi="इंदौर में तार और जाली के ब्रांड" />}
        lede={t("CM and Border are our own barbed wire and chain link fencing brands. We are also an authorised Tata Wiron dealer, and stock wire and mesh from other makers.", "सीएम और बॉर्डर हमारे अपने कांटेदार तार और चेन लिंक फेंसिंग ब्रांड हैं। हम टाटा वायरॉन के अधिकृत डीलर भी हैं, और दूसरे निर्माताओं के तार व जाली भी रखते हैं।")}
      >
        <Link href={quoteLink({ category: "fencing-material" })} className="btn btn-main">
          <T en="Check price and availability" hi="रेट और स्टॉक पूछें" />
        </Link>
      </PageHero>

      <section id="own-brands" className="surface-dark scroll-mt-24" aria-labelledby="own-heading">
        <h2 id="own-heading" className="sr-only">
          {t("Our own brands: CM and Border", "हमारे अपने ब्रांड: सीएम और बॉर्डर")}
        </h2>
        <BrandPanels lang={lang} />
      </section>

      <section className="surface-light hm-sec" aria-labelledby="compare-heading">
        <div className="page-container">
          <div className="hm-head">
            <h2 id="compare-heading">{t("Chain link, three names", "चेन लिंक, तीन नाम")}</h2>
            <p>
              {t("CM and Border are listed to the same mesh and wire range. What changes is the name on the wrapper and the story behind it. Tata Wiron is made by Tata, and we are an authorised dealer for it.", "सीएम और बॉर्डर एक ही जाली और तार की रेंज में हैं। फ़र्क रैपर पर लगे नाम और उसके पीछे की कहानी का है। टाटा वायरॉन टाटा का बनाया है, और हम उसके अधिकृत डीलर हैं।")}
            </p>
          </div>
          <div
            className="cmp"
            role="region"
            aria-label={t("Chain link specs by brand, scrolls sideways on small screens", "ब्रांड के अनुसार चेन लिंक स्पेक, छोटी स्क्रीन पर बगल में खिसकती है")}
            tabIndex={0}
          >
            <table>
              <thead>
                <tr>
                  <th scope="col">{t("Chain link (jali)", "चेन लिंक (जाली)")}</th>
                  {cols.map((c) => (
                    <th key={c.id} scope="col">{c.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {compareRows.map((r) => (
                  <tr key={r.label}>
                    <th scope="row">{hi ? r.hi ?? r.label : r.label}</th>
                    {cols.map((c) => {
                      const v = r.values[compareCol(c.id)];
                      return <td key={c.id}>{v ? localize(v, lang) : <span className="quiet">{t("Ask us", "हमसे पूछें")}</span>}</td>;
                    })}
                  </tr>
                ))}
                <tr>
                  <th scope="row">{t("Used for", "उपयोग")}</th>
                  {cols.map((c) => (
                    <td key={c.id}>{usesOf(c.id) ?? <span className="quiet">{t("Ask us", "हमसे पूछें")}</span>}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-5 flex flex-wrap items-center gap-x-3">
            {t("Not sure which one suits your fence?", "पक्का नहीं कि आपकी फेंस के लिए कौन-सा ठीक रहेगा?")}
            <a
              href={waLink(t("Hi, I need help choosing between CM and Border brand barbed wire / chain link. My use, size and quantity: ", "नमस्ते, मुझे सीएम और बॉर्डर ब्रांड के कांटेदार तार / चेन लिंक में से चुनने में मदद चाहिए। मेरा उपयोग, साइज़ और मात्रा: "))}
              target="_blank"
              rel="noopener noreferrer"
              className="link"
            >
              {t("Ask us on WhatsApp", "व्हाट्सएप पर पूछें")}<span className="sr-only"> {t("(opens in a new tab)", "(नए टैब में खुलेगा)")}</span>
            </a>
          </p>
        </div>
      </section>

      {tata && (
        <section id="tata-wiron" className="surface-light hm-sec scroll-mt-24" aria-labelledby="tata-heading">
          <div className="page-container two two-flip">
            <div>
              <span className="relative block h-14 w-40">
                <Image src={tata.logo} alt={t("Tata Wiron logo", "टाटा वायरॉन लोगो")} fill sizes="160px" className="object-contain object-left" />
              </span>
              <h2 id="tata-heading" className="h-md mt-5">{t("Tata Wiron", "टाटा वायरॉन")}</h2>
              <p className="say-lead mt-4">{tata.pageContent?.subtitle}</p>
              <p className="say quiet mt-4">{tata.pageContent?.body}</p>
              <div className="ph-acts">
                <Link href="/brands/tata" className="btn btn-main">{t("Tata Wiron range and details", "टाटा वायरॉन रेंज और जानकारी")}</Link>
                <Link href={quoteLink({ brand: "tata", category: "wires" })} className="btn">{t("Check availability", "उपलब्धता पूछें")}</Link>
              </div>
            </div>
            <div>
              <h3 className="h-sm">{t("Tata Wiron lines in our catalog", "हमारे कैटलॉग में टाटा वायरॉन की लाइनें")}</h3>
              <ul className="rows mt-3">
                {wiron.map((p) => (
                  <li key={p.slug} className="rows-a">
                    <Link href={`/products/${p.slug}`}>{p.name}</Link>
                  </li>
                ))}
              </ul>
              <p className="quiet mt-4">{t("Confirm current availability with us before you order.", "ऑर्डर से पहले मौजूदा उपलब्धता हमसे पक्की कर लीजिए।")}</p>
            </div>
          </div>
        </section>
      )}

      <section id="also-stocked" className="surface-light hm-sec scroll-mt-24" aria-labelledby="stock-heading">
        <div className="page-container">
          <div className="hm-head">
            <h2 id="stock-heading">{t("Other brands we deal in", "दूसरे ब्रांड जिनका हम काम करते हैं")}</h2>
            <p>{t("Stock changes, so check price and availability with us for the brand you need.", "स्टॉक बदलता रहता है, इसलिए जिस ब्रांड की ज़रूरत है उसका भाव और उपलब्धता हमसे पूछ लीजिए।")}</p>
          </div>
          <ul className="rows">
            {stocked.map((b, bi) => {
              const firstTag = b.categoryTags?.find((tag) => categories.some((c) => c.slug === tag));
              const tagName = catsL.find((c) => c.slug === firstTag)?.name;
              return (
                <li key={b.name} className="stocked">
                  <h3>{b.name}</h3>
                  <p>
                    {b.specialty}
                    {b.location && <span className="quiet block">{b.location}</span>}
                  </p>
                  <p className="stocked-go">
                    {firstTag && tagName && (
                      <Link href={`/categories/${firstTag}`} className="link">
                        {tagName}
                      </Link>
                    )}
                    <Link href={quoteLink({ brand: stockedBrands[bi].name, category: firstTag })} className="link">
                      {t("Check availability", "उपलब्धता पूछें")}
                      <span className="sr-only">: {b.name}</span>
                    </Link>
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <ClosingBand
        heading={t("Not sure which brand fits?", "पक्का नहीं कि कौन-सा ब्रांड ठीक रहेगा?")}
        headingId="enquire-heading"
        quoteHref={quoteLink({ category: "fencing-material" })}
        waMessage={t("Hi, I'm not sure which brand to choose. Product, size and quantity I need: ", "नमस्ते, मुझे पक्का नहीं कि कौन-सा ब्रांड लूँ। मुझे जो उत्पाद, साइज़ और मात्रा चाहिए: ")}
      />
    </>
  );
}
