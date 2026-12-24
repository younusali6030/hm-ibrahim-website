import { getCategoryBySlug, getProductImages, type Product } from "@/content/products";
import { localNameFor } from "@/content/localNames";
import { sizeTag, tataFlag } from "@/components/catalog/ledger";
import type { TileItem } from "@/components/catalog/ProductTile";
import { tr } from "@/lib/localize";
import { rateText } from "@/lib/rateText";
import type { Lang } from "@/lib/locale";

/** Server only (uses the Hindi dictionary): one catalogue product as a tile. Takes the English record. */
export function tileFor(p: Product, lang: Lang): TileItem {
  const name = tr(p.name, lang);
  return {
    slug: p.slug,
    name,
    say: localNameFor(p.slug, name, lang),
    size: sizeTag(p, (s) => tr(s, lang)),
    rate: rateText(p.indicativeRate, lang),
    image: getProductImages(p, getCategoryBySlug(p.categorySlug))[0] ?? "",
    imageAlt: p.imageAlt ? tr(p.imageAlt, lang) : "",
    tata: tataFlag(p),
  };
}
