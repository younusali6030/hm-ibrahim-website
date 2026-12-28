import { allProducts, categories, getCategoryBySlug, getProductImages } from "@/content/products";
import { productAliases } from "@/content/productAliases";
import { indoreLinkLabels, indoreLinkOrder } from "@/content/indoreLinks";
import { sizeTag } from "@/components/catalog/ledger";
import { buildProductEntries, buildSearchEntry } from "@/lib/productSearch";
import { rateText } from "@/lib/rateText";
import { refreshWhenPricesChange } from "@/lib/refresh";
import { tr } from "@/lib/localize";
import { isLang, LANGS, type Lang } from "@/lib/locale";
import type { FindItem } from "@/components/find/types";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

/** The quick-search list: products, ranges and Indore pages. Kept ready, fetched only when someone opens the search. */
export async function GET(_req: Request, props: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await props.params;
  const lang: Lang = isLang(raw) ? raw : "en";
  // Like the pages: a price that has run out leaves the search too.
  await refreshWhenPricesChange();
  const search = new Map(buildProductEntries(categories, productAliases, (s) => tr(s, "hi")).map((e) => [e.id, e]));

  const items: FindItem[] = allProducts.map((p) => {
    const e = search.get(p.slug)!;
    const rate = rateText(p.slug, lang);
    return {
      kind: "product",
      id: p.slug,
      href: `/products/${p.slug}`,
      name: tr(p.name, lang),
      note: sizeTag(p, (s) => tr(s, lang)) ?? tr(p.shortDesc, lang),
      rate: rate ? `${rate.amount} ${rate.unit}` : null,
      image: getProductImages(p, getCategoryBySlug(p.categorySlug))[0] ?? null,
      names: e.names,
      desc: e.desc,
    };
  });
  for (const c of categories) {
    items.push({
      kind: "range",
      id: `range-${c.slug}`,
      href: `/categories/${c.slug}`,
      name: tr(c.name, lang),
      note: lang === "hi" ? `${c.products.length} आइटम` : c.products.length === 1 ? "1 item" : `${c.products.length} items`,
      rate: null,
      image: null,
      ...buildSearchEntry({ names: [c.name, tr(c.name, "hi")] }),
    });
  }
  for (const slug of indoreLinkOrder) {
    const l = indoreLinkLabels[slug];
    items.push({
      kind: "indore",
      id: `indore-${slug}`,
      href: `/indore/${slug}`,
      name: lang === "hi" ? `इंदौर में ${l.hi}` : `${l.en} in Indore`,
      note: "",
      rate: null,
      image: null,
      ...buildSearchEntry({ names: [`${l.en} indore`, `${l.hi} इंदौर`] }),
    });
  }
  return Response.json(items);
}
