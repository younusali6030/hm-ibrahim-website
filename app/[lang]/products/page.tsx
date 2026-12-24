import type { Metadata } from "next";
import { buildPageMeta, pageUrl } from "@/lib/seo";
import { categories, allProducts } from "@/content/products";
import { SeoJsonLd } from "@/components/SeoJsonLd";
import { SendList } from "@/components/home/SendList";
import { Seam } from "@/components/site/Seam";
import { tileFor } from "@/components/catalog/tile";
import { tr } from "@/lib/localize";
import { tt, type Lang } from "@/lib/locale";
import { productAliases } from "@/content/productAliases";
import { buildProductEntries } from "@/lib/productSearch";
import { ProductsIndex, type IndexCategory } from "./ProductsIndex";

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params;
  return buildPageMeta({
    lang: params.lang as Lang,
    title: "Products: Iron, Steel, Wire and Mesh",
    description:
      "The full range at HM Ibrahim & Co, Siyaganj, Indore: TMT bars, MS angles, wire mesh, welded mesh, barbed wire, chain link, perforated sheets, wire rope and tools. Ask for the rate.",
    path: "products",
  });
}

function itemListSchema(lang: Lang) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: tt(lang)("Iron & hardware products", "लोहा और हार्डवेयर उत्पाद"),
    numberOfItems: allProducts.length,
    itemListElement: allProducts.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: pageUrl(`products/${p.slug}`, lang),
      name: tr(p.name, lang),
    })),
  };
}

export default async function ProductsPage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params;
  const lang = params.lang as Lang;
  // One search entry per unique product (English and Hindi names, aliases, every category it is listed under).
  const searchById = new Map(
    buildProductEntries(categories, productAliases, (x) => tr(x, "hi")).map((e) => [e.id, { names: e.names, desc: e.desc }])
  );
  const data: IndexCategory[] = categories.map((c) => ({
    slug: c.slug,
    name: tr(c.name, lang),
    description: tr(c.description, lang),
    // Each product is listed once, under its own category, so the tiles add up to the count (cross-listings live on
    // the category pages).
    products: c.products.filter((p) => p.categorySlug === c.slug).map((p) => ({ ...tileFor(p, lang), search: searchById.get(p.slug)! })),
  }));

  return (
    <>
      <SeoJsonLd data={itemListSchema(lang)} lang={lang} />
      <ProductsIndex categories={data} />
      <Seam to="dark" />
      <SendList lang={lang} />
    </>
  );
}
