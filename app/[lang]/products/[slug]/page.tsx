import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/LocaleLink";
import { getProductBySlug, getCategoryBySlug, allProducts, getProductImages, getRelatedProducts, type ProductWithCategory } from "@/content/products";
import { getProductAnswer, getProductSeoContent, getRelatedBlogSlugsForProduct } from "@/content/productSeoContent";
import { getPostBySlug } from "@/content/blog/posts";
import { baseUrl } from "@/lib/site";
import { buildProductMeta, pageUrl } from "@/lib/seo";
import { tt, type Lang } from "@/lib/locale";
import { localize, collectStrings, tr } from "@/lib/localize";
import { inHouseBrands, getBrandById } from "@/content/brands";
import { ProductCalculator } from "@/components/calc";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";
import { ProductSeoContent } from "@/components/ProductSeoContent";
import { MarketSizes } from "@/components/product/MarketSizes";
import { marketSizes } from "@/content/marketSizes";
import { ProductReference } from "@/components/product/ProductReference";
import { SizeTable } from "@/components/catalog/SizeTable";
import { sizeTable } from "@/lib/sizeTables";
import { ContextQuoteLinks } from "@/components/product/ContextQuoteLinks";
import { Seam } from "@/components/site/Seam";
import { tileFor } from "@/components/catalog/tile";
import { localNameFor } from "@/content/localNames";
import { AlsoNeed } from "@/components/product/AlsoNeed";
import { Ordering } from "@/components/product/Ordering";
import { ShopProof } from "@/components/trust/ShopProof";
import { relatedProducts } from "@/content/relatedProducts";
import { ProductReviewsRail } from "@/components/trust/ProductReviewsRail";
import { JsonLdBreadcrumb } from "@/components/JsonLdBreadcrumb";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SeoJsonLd } from "@/components/SeoJsonLd";
import { ids, productJsonLd } from "@/lib/schema";
import { parseIndicativeRate } from "@/lib/indicativeRate";
import { indicativeRate, RATE_FOR } from "@/lib/prices";
import { askFields } from "@/lib/enquiryFields";
import { productUnits } from "@/content/productNames";
import { sizeTag } from "@/components/catalog/ledger";
import { rateText } from "@/lib/rateText";
import { productHeadings } from "@/content/pageHeadings";
import { manufacturedProductSlugs, localPageForProductSlug, getIndorePage } from "@/content/indorePages";
import { indorePagesHi } from "@/content/hi/indore";

type Props = { params: Promise<{ lang: string; slug: string }> };

export function generateStaticParams() {
  return allProducts.map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const { slug } = params;
  const lang = params.lang as Lang;
  const found = getProductBySlug(slug);
  if (!found) return { title: "Product" };
  const product = localize(found, lang);
  const category = getCategoryBySlug(product.categorySlug);
  const images = getProductImages(product, category);
  const firstImage = images[0]?.startsWith("http") ? images[0] : `${baseUrl}${images[0] || ""}`;
  return buildProductMeta({
    lang,
    productName: product.name,
    shortDesc: product.shortDesc,
    slug: product.slug,
    categoryName: category?.name,
    imageUrl: firstImage,
    materials: product.materials,
    sizes: product.sizes,
  });
}

export default async function ProductDetailPage(props: Props) {
  const params = await props.params;
  const { slug } = params;
  const lang = params.lang as Lang;
  const t = tt(lang);
  const hi = lang === "hi";
  const productEn = getProductBySlug(slug);
  if (!productEn) notFound();
  const product = localize(productEn, lang);

  const categoryEn = getCategoryBySlug(productEn.categorySlug);
  const category = localize(categoryEn, lang);
  const images = getProductImages(product, category);
  const seoContent = getProductSeoContent(slug, product, lang);
  const relatedProductSlugs = seoContent?.relatedProductSlugs;
  const relatedEn: ProductWithCategory[] = relatedProductSlugs?.length
    ? relatedProductSlugs.map((r) => getProductBySlug(r)).filter((p): p is ProductWithCategory => p != null)
    : getRelatedProducts(slug, 6);
  // Four across on a desk, two by two on a phone: top the list up from the same range when it is short.
  // What goes with the product has its own list above, so it is left out here.
  const { accessories, alternatives } = relatedProducts[slug] ?? { accessories: [], alternatives: [] };
  const bySlug = (list: string[]) => list.map((s) => getProductBySlug(s)).filter((p): p is ProductWithCategory => p != null);
  const similar = [...new Map([...bySlug(alternatives), ...[...relatedEn, ...getRelatedProducts(slug, 6)].filter((p) => !accessories.includes(p.slug))].map((p) => [p.slug, p])).values()].slice(0, 4).map((p) => tileFor(p, lang));
  // Strings of this product, its category and the brand cards, for the client-side spec sheet.
  const tx = collectStrings([productEn, categoryEn, inHouseBrands], lang);
  const blogSlugs = getRelatedBlogSlugsForProduct(slug);
  const relatedBlogPosts = await Promise.all(blogSlugs.map((s) => getPostBySlug(s, lang))).then((posts) =>
    posts.filter((p): p is NonNullable<typeof p> => p != null).map((p) => ({ slug: p.slug, title: p.title, lang: p.lang }))
  );
  const firstImage = images[0]?.startsWith("http") ? images[0] : `${baseUrl}${images[0] || ""}`;

  const breadcrumbItems = [
    { name: t("Home", "होम"), url: "/" },
    { name: t("Products", "उत्पाद"), url: "/products" },
    ...(category ? [{ name: category.name, url: `/categories/${category.slug}` }] : []),
    { name: product.name, url: `/products/${product.slug}` },
  ];

  // Product schema with one AggregateOffer from the indicative rate shown on the page; no rating (the ratings are
  // the shop's own, see lib/schema.ts). No price that may be shown now, no Product node. Brand only for makes really stocked.
  const rate = parseIndicativeRate(indicativeRate(slug));
  const allImages = images.map((img) => (img.startsWith("http") ? img : `${baseUrl}${img}`));
  const productUrl = pageUrl(`products/${product.slug}`, lang);
  const brandNames = (productEn.brandVariants ?? [])
    .map((v) => getBrandById(v.brandId)?.name)
    .filter((n): n is string => !!n);

  // Per-make variants, each with its own brand and maker. Shop-made brands point at the organisation by @id.
  const variantNodes = (productEn.brandVariants ?? []).length > 1
    ? (productEn.brandVariants ?? [])
        .map((v) => {
          const b = getBrandById(v.brandId);
          if (!b) return null;
          const madeByShop = v.brandId !== "tata";
          const first = v.images?.[0];
          return {
            "@type": "Product",
            "@id": `${productUrl}#${v.brandId}`,
            name: `${product.name} (${b.name})`,
            brand: { "@type": "Brand", name: b.name },
            manufacturer: madeByShop ? { "@id": ids.organization } : { "@type": "Organization", name: "Tata Steel (Tata Wiron)" },
            ...(first ? { image: (first.startsWith("http") ? first : `${baseUrl}${first}`) } : {}),
            ...(v.specs?.length
              ? { additionalProperty: v.specs.filter((sp) => sp.label !== "Brand").map((sp) => ({ "@type": "PropertyValue", name: sp.label, value: sp.value })) }
              : {}),
          };
        })
        .filter((n): n is NonNullable<typeof n> => !!n)
    : [];

  const productSchema = rate && {
    ...productJsonLd({
      slug: product.slug,
      name: product.name,
      description: product.shortDesc,
      images: allImages,
      category: category?.name || product.categorySlug,
      materials: product.materials,
      specs: product.specs,
      // A rate that is not for the Tata line must not stand beside its name.
      brands: RATE_FOR[slug] ? [] : brandNames,
      rate,
    }),
    "@id": `${productUrl}#product`,
    url: productUrl,
    // A family listing several makes carries no blanket manufacturer: each make is a variant with its own maker
    // (CM and Border are made by the shop, Tata Wiron by Tata). A single-make family the owner confirmed the shop
    // makes (12 Oct 2026) keeps the shop as manufacturer. Everything else is stocked.
    ...(variantNodes.length > 0
      ? { hasVariant: variantNodes }
      : (manufacturedProductSlugs as readonly string[]).includes(product.slug)
        ? { manufacturer: { "@id": ids.organization } }
        : {}),
    isRelatedTo: relatedEn.slice(0, 4).map((r) => ({ "@id": `${pageUrl(`products/${r.slug}`, lang)}#product` })),
  };

  const faqsForSchema = seoContent?.faqs?.length
    ? seoContent.faqs
    : [];
  const productFaqSchema = faqsForSchema.length > 0
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqsForSchema.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      }
    : null;

  // The Indore page that owns "<product> Indore". This page keeps the specification; that one the local buying.
  const localBase = getIndorePage(localPageForProductSlug[product.slug] ?? "");
  const localPage = localBase ? (hi ? { ...localBase, ...indorePagesHi[localBase.slug] } : localBase) : null;
  const localNote = localPage ? (
    <p>
      {hi ? "इंदौर में खरीदने की जानकारी, पिकअप और डिलीवरी: " : "Buying in Indore, with pickup and delivery: "}
      <Link
        href={`/indore/${localPage.slug}`}
        className="font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4"
      >
        {localPage.h1}
      </Link>
      {product.slug === "chain-link-fencing" && (
        <>
          {hi ? "। ऊपर की लाइन के लिए: " : ". For the line on top: "}
          <Link href="/indore/barbed-wire" className="font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4">
            {hi ? "इंदौर में कांटेदार तार निर्माता" : "barbed wire made in Indore"}
          </Link>
        </>
      )}
    </p>
  ) : null;

  return (
    <article>
      <JsonLdBreadcrumb items={breadcrumbItems} lang={lang} />
      {productSchema && <SeoJsonLd data={productSchema} lang={lang} />}
      {productFaqSchema && <SeoJsonLd data={productFaqSchema} lang={lang} />}

      <ProductDetailClient
        product={productEn}
        category={categoryEn ?? null}
        rate={rateText(slug, lang)}
        fields={askFields(productEn, (s) => tr(s, "hi"))}
        units={productUnits(slug)}
        range={sizeTag(productEn, (s) => tr(s, lang))}
        tx={tx}
        heading={productHeadings[slug]?.[lang]}
        say={localNameFor(slug, product.name, lang)}
        crumbs={<Breadcrumbs items={breadcrumbItems} className="pd-crumbs" lang={lang} />}
        localNote={localNote}
        answer={getProductAnswer(slug, lang)}
        sizes={<SizeTable table={sizeTable(product.slug)} lang={lang} />}
        calculator={<ProductCalculator slug={product.slug} lang={lang} />}
        afterSpecs={
          <>
            <MarketSizes sizes={marketSizes[product.slug]} name={product.name} lang={lang} />
            <ProductReference slug={product.slug} lang={lang} />
          </>
        }
        also={<AlsoNeed items={bySlug(accessories).map((p) => tileFor(p, lang))} lang={lang} />}
        proof={<ShopProof />}
      />

      {seoContent && (
        <ProductSeoContent
          content={seoContent}
          category={category ?? null}
          similar={similar}
          ordering={<Ordering slug={product.slug} category={product.categorySlug} lang={lang} />}
          posts={relatedBlogPosts}
          reviews={<ProductReviewsRail lang={lang} productSlug={product.slug} productName={product.name} max={3} />}
          lang={lang}
        />
      )}
      <Seam to="dark" />
      <ContextQuoteLinks productSlug={product.slug} categorySlug={product.categorySlug} lang={lang} />
    </article>
  );
}
