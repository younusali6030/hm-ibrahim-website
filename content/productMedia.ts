/** Which photos and videos a product shows. No catalogue data here: components in the browser import this file. */
import type { BrandId } from "./brands";
import type { BrandVariant, Category, Product } from "./products";

/**
 * Get product images array with backward compatibility.
 * If brandId is provided and product has brandVariants for that brand, returns brand images.
 */
export function getProductImages(
  product: Product,
  category?: Category | null,
  brandId?: BrandId
): string[] {
  if (brandId && product.brandVariants) {
    const variant = product.brandVariants.find((v) => v.brandId === brandId);
    if (variant?.images?.length) return variant.images;
  }
  if (product.images && product.images.length > 0) {
    return product.images;
  }
  if (product.image) {
    return [product.image];
  }
  if (category?.image) {
    return [category.image];
  }
  return ["/placeholder-product.svg"];
}

/** Get product videos (brand variant or product-level). */
export function getProductVideos(
  product: Product,
  brandId?: BrandId
): string[] {
  if (brandId && product.brandVariants) {
    const variant = product.brandVariants.find((v) => v.brandId === brandId);
    if (variant?.videos?.length) return variant.videos;
  }
  return product.videos ?? [];
}

/** Media item for gallery: image or video. */
export type ProductMediaItem = { type: "image"; src: string } | { type: "video"; src: string };

/** Get combined images + videos for product gallery (images first, then videos). */
export function getProductMedia(
  product: Product,
  category?: Category | null,
  brandId?: BrandId
): ProductMediaItem[] {
  const images = getProductImages(product, category, brandId);
  const videos = getProductVideos(product, brandId);
  const imageItems: ProductMediaItem[] = images.map((src) => ({ type: "image", src }));
  const videoItems: ProductMediaItem[] = videos.map((src) => ({ type: "video", src }));
  return [...imageItems, ...videoItems];
}

/** Get brand variant for a product by brandId */
export function getBrandVariant(product: Product, brandId: BrandId): BrandVariant | undefined {
  return product.brandVariants?.find((v) => v.brandId === brandId);
}
