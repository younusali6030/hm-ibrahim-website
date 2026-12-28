import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/LocaleLink";
import { PageAsk } from "@/components/conversion/PageAsk";
import { quoteLink } from "@/lib/enquiry";
import { categories, getCategoryBySlug, type Category } from "@/content/products";
import { baseUrl, site, localSeo } from "@/lib/site";
import { buildPageMeta } from "@/lib/seo";
import { productCopy } from "@/content/productCopy";
import { productCopyHi } from "@/content/hi/productCopy";
import { categoryGuides } from "@/content/categoryGuides";
import { categoryHeadings } from "@/content/pageHeadings";
import { getRelatedBlogSlugsForProduct } from "@/content/productSeoContent";
import { getPostBySlug } from "@/content/blog/posts";
import { CategoryGuide } from "@/components/catalog/CategoryGuide";
import { localPageForProductSlug, getIndorePage } from "@/content/indorePages";
import { indorePagesHi } from "@/content/hi/indore";
import { localize, tr } from "@/lib/localize";
import { tt, type Lang } from "@/lib/locale";
import { pageUrl } from "@/lib/seo";

import { PageHero } from "@/components/site/PageHero";
import { Seam } from "@/components/site/Seam";
import { Faqs } from "@/components/site/Faqs";
import { ReviewsList } from "@/components/trust/ReviewsList";
import { ClosingBand } from "@/components/site/ClosingBand";
import { JsonLdBreadcrumb } from "@/components/JsonLdBreadcrumb";
import { SeoJsonLd } from "@/components/SeoJsonLd";
import type { FAQ } from "@/content/faqs";
import { ProductTile } from "@/components/catalog/ProductTile";
import { tileFor } from "@/components/catalog/tile";
import { RANGE_TILES } from "@/components/home/rangeTiles";
import { getWhatsAppLink } from "@/lib/utils";
import { T } from "@/lib/i18n";
import { MessageCircle } from "lucide-react";

type Props = { params: Promise<{ lang: string; category: string }> };

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

export const dynamicParams = false;

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const slug = params.category;
  const lang = params.lang as Lang;
  const found = getCategoryBySlug(slug);
  if (!found) return { title: "Category" };
  const category = localize(found, lang);
  // Titles and descriptions for the nine ranges live in content/seoOverrides.ts and win over these defaults.
  return buildPageMeta({
    lang,
    title: `${category.name} in Indore, ${localSeo.state}`,
    description:
      lang === "hi"
        ? `${category.description} इंदौर के हमारे सियागंज काउंटर पर, रिटेल और थोक। रेट पूछें।`
        : `${category.description} At our Siyaganj counter in Indore, retail and wholesale. Ask for the rate.`,
    path: `categories/${category.slug}`,
  });
}

function buildCategoryFaqs(category: Category, lang: Lang): FAQ[] {
  const hi = lang === "hi";
  // One real answer per product, written in content/productCopy.ts. Nothing here promises stock.
  const productFaqs: FAQ[] = category.products.flatMap((product) => {
    const pair = (hi ? productCopyHi[product.slug]?.faqs?.[0] : undefined) ?? productCopy[product.slug]?.faqs?.[0];
    if (!pair) return [];
    return [{ id: `${category.slug}-${product.slug}-faq`, question: pair[0], answer: pair[1], category: "products" } as FAQ];
  });

  const categoryLevelFaqs: FAQ[] = hi
    ? [
        {
          id: `${category.slug}-delivery`,
          question: `क्या आप इंदौर में ${category.name} की डिलीवरी करते हैं?`,
          answer: `जी हाँ। पूरे भारत से ऑर्डर स्वीकार किए जाते हैं; डिलीवरी की व्यवस्था हर कोटेशन के साथ तय की जाती है। इंदौर शहर और देवास, पीथमपुर व महू जैसे आसपास के औद्योगिक इलाके हम इंदौर से सँभालते हैं। छोटे लोड आप सीधे हमारे सियागंज गोदाम से उठा सकते हैं। कोटेशन माँगते समय अपनी साइट की जगह बताइए ताकि हम सबसे अच्छा विकल्प सुझा सकें।`,
          category: "products",
        },
        {
          id: `${category.slug}-bulk-orders`,
          question: `क्या आप ${category.name} के थोक और बार-बार के ऑर्डर सँभालते हैं?`,
          answer: `हम बिल्डर, ठेकेदार और डीलरों को नियमित रूप से ${category.name} थोक या बार-बार के आधार पर देते हैं। अपनी अनुमानित मासिक ज़रूरत और पसंद के ब्रांड या साइज़ बताइए, हम उसी के हिसाब से स्टॉक और भाव की योजना बना लेंगे।`,
          category: "products",
        },
      ]
    : [
    {
      id: `${category.slug}-delivery`,
      question: `Do you deliver ${category.name} around Indore?`,
      answer:
        `Yes. Orders accepted across India; delivery arrangements confirmed with each quotation. Indore city and nearby industrial areas such as Dewas, Pithampur and Mhow are served from our Siyaganj shop. For small loads you can also collect directly from our Siyaganj godown. Mention your site location when you ask for a quote and we will suggest the best option.`,
      category: "products",
    },
    {
      id: `${category.slug}-bulk-orders`,
      question: `Can you handle bulk and repeat orders for ${category.name}?`,
      answer:
        `We regularly serve builders, contractors, and dealers who buy ${category.name.toLowerCase()} in bulk or on a repeat basis. Share your approximate monthly requirement and your preferred brands and sizes, and we will plan stock and pricing around it.`,
      category: "products",
    },
  ];

  // The buying questions that decide the order lead; the shop's delivery and bulk answers follow; one real answer
  // per product (also on each product page) only fills what is left.
  const chooseFaqs: FAQ[] = (categoryGuides[category.slug]?.choose ?? []).map((c, i) => ({
    id: `${category.slug}-choose-${i}`,
    question: hi ? c.q.hi : c.q.en,
    answer: hi ? c.a.hi : c.a.en,
    category: "products",
  } as FAQ));

  return [...chooseFaqs, ...categoryLevelFaqs, ...productFaqs];
}

function getCategoryFaqSchema(faqs: FAQ[]) {
  if (faqs.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };
}

function getCategoryItemListSchema(category: { name: string; slug: string; description: string; products: { slug: string; name: string }[] }, lang: Lang) {
  const hi = lang === "hi";
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: hi ? `${category.name} — लोहा और हार्डवेयर` : `${category.name} — Iron & Hardware`,
    description: hi
      ? `${category.description} एचएम इब्राहिम एंड कंपनी, सियागंज, इंदौर से उपलब्ध। रिटेल और थोक।`
      : `${category.description} Available from ${site.name} in Siyaganj, Indore. Retail and wholesale.`,
    numberOfItems: category.products.length,
    itemListElement: category.products.map((p, i) => ({
      "@type": "ListItem" as const,
      position: i + 1,
      url: pageUrl(`products/${p.slug}`, lang),
      name: p.name,
    })),
  };
}

export default async function CategoryPage(props: Props) {
  const params = await props.params;
  const slug = params.category;
  const lang = params.lang as Lang;
  const t = tt(lang);
  const hi = lang === "hi";
  const categoryEn = getCategoryBySlug(slug);
  if (!categoryEn) notFound();
  const category = localize(categoryEn, lang);
  const heading = categoryHeadings[slug]?.[lang] ?? (hi ? `${category.name}, इंदौर` : `${category.name} in Indore`);

  const breadcrumbItems = [
    { name: t("Home", "होम"), url: "/" },
    { name: t("Products", "उत्पाद"), url: "/products" },
    { name: category.name, url: `/categories/${category.slug}` },
  ];

  const categoryFaqs = buildCategoryFaqs(category, lang);
  // What the page shows is what the schema lists.
  const shownFaqs = categoryFaqs.slice(0, 6);
  const faqSchema = getCategoryFaqSchema(shownFaqs);
  const itemListSchema = getCategoryItemListSchema(category, lang);

  const heroImg = RANGE_TILES.find((r) => r.slug === category.slug)?.src ?? category.image;

  // Guides that the category's products already point to, most-shared first. Missing posts are skipped.
  const guideCount = new Map<string, number>();
  for (const p of categoryEn.products) {
    for (const s of getRelatedBlogSlugsForProduct(p.slug)) guideCount.set(s, (guideCount.get(s) ?? 0) + 1);
  }
  const guideSlugs = Array.from(guideCount.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([s]) => s);
  const guides = (await Promise.all(guideSlugs.map((s) => getPostBySlug(s, lang))))
    .filter((p): p is NonNullable<typeof p> => p != null)
    .map((p) => ({ slug: p.slug, title: p.title, lang: p.lang }));

  // The Indore pages that own local buying for this range's products (same mapping the product pages use),
  // in catalogue order, once each. Gives every /indore/* page a crawl path from its category.
  const localPages = Array.from(new Set(categoryEn.products.map((p) => localPageForProductSlug[p.slug]).filter(Boolean)))
    .map((s) => getIndorePage(s))
    .filter((p): p is NonNullable<typeof p> => p != null)
    .map((p) => (hi ? { ...p, ...indorePagesHi[p.slug] } : p));

  return (
    <>
      <JsonLdBreadcrumb items={breadcrumbItems} lang={lang} />
      <SeoJsonLd data={[itemListSchema, ...(faqSchema ? [faqSchema] : [])]} lang={lang} />

      <PageAsk
        en={`Hello HM Ibrahim & Co., I need ${categoryEn.name}. Please share the sizes and the rate.\nSize: \nQuantity: `}
        hi={`नमस्ते एचएम इब्राहिम एंड कंपनी, मुझे ${tr(categoryEn.name, "hi")} चाहिए। कृपया साइज़ और रेट बताइए।\nसाइज़: \nमात्रा: `}
        quoteHref={quoteLink({ category: category.slug })}
      />
      <PageHero
        crumbs={breadcrumbItems}
        lang={lang}
        title={heading}
        long={heading.length > 26}
        lede={
          hi
            ? `${category.description} हमारी इंदौर की दुकान पर, यहाँ के और देवास, उज्जैन, महू और पीथमपुर के रिटेल और थोक खरीदारों के लिए।`
            : `${category.description} Stocked at our Indore shop for retail and wholesale buyers here and in Dewas, Ujjain, Mhow and Pithampur.`
        }
        photo={heroImg ? { src: heroImg, alt: hi ? `${category.name}, एच एम इब्राहिम एंड कंपनी, सियागंज, इंदौर` : `${category.name} at HM Ibrahim & Co, Siyaganj, Indore` } : undefined}
      >
        <Link href={quoteLink({ category: category.slug })} className="btn btn-main">
          <T en="Ask for the rate" hi="रेट पूछें" />
          <span className="sr-only">: {category.name}</span>
        </Link>
        <a
          href={getWhatsAppLink(site.whatsapp, hi ? `नमस्ते, मुझे ${category.name} में रुचि है। कृपया भाव और उपलब्धता बताइए।` : `Hi, I'm interested in ${category.name}. Please share price and availability.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn"
        >
          <MessageCircle className="h-5 w-5" aria-hidden />
          <T en="WhatsApp us" hi="व्हाट्सएप करें" />
        </a>
      </PageHero>

      <section className="surface-light hm-sec" aria-labelledby="products-heading">
        <div className="page-container">
          <h2 id="products-heading" className="h-md mb-7 md:mb-9">
            {hi ? `${category.name} में ${category.products.length} आइटम` : `${category.products.length} ${category.products.length === 1 ? "product" : "products"} in ${category.name}`}
          </h2>
          <ul className="pts" data-list={`category_${category.slug}`}>
            {categoryEn.products.map((p, i) => (
              <ProductTile key={p.slug} id={`p-${p.slug}`} item={tileFor(p, lang)} eager={i < 2} />
            ))}
          </ul>
          {localPages.length > 0 && (
            <div className="mt-10 md:mt-14">
              <h3 className="h-sm">{hi ? "इंदौर में खरीदने की जानकारी, पिकअप और डिलीवरी" : "Buying in Indore, with pickup and delivery"}</h3>
              <ul className="mt-1 flex flex-wrap gap-x-7">
                {localPages.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/indore/${p.slug}`} className="link">
                      {p.h1}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <Seam to="dark" />
      <CategoryGuide categoryEn={categoryEn} category={category} lang={lang} guides={guides} />
      <Seam to="light" />

      <Faqs heading={<T en="Before you order" hi="ऑर्डर से पहले" />} faqs={shownFaqs} />
      <ReviewsList lang={lang} max={3} categorySlug={category.slug} title={hi ? "खरीदार क्या कहते हैं" : "What buyers say"} />

      <ClosingBand
        heading={hi ? `${category.name} चाहिए?` : `Need ${category.name.toLowerCase()}?`}
        quoteHref={quoteLink({ category: category.slug })}
        quoteLabel={<T en="Ask for the rate" hi="रेट पूछें" />}
        bulkHref={quoteLink({ category: category.slug, need: "wholesale" })}
      />
    </>
  );
}
