/**
 * Static "last meaningfully changed" dates for the sitemap.
 * Update a date only when the page's visible content changes. Never use new Date():
 * a sitemap that claims every URL changed on every build teaches Google to ignore lastmod.
 * Blog posts use their own frontmatter (updated, else date).
 */
export const CONTENT_DATES = {
  home: "2026-12-28",
  about: "2026-12-24",
  products: "2026-12-28",
  services: "2026-12-28",
  contact: "2026-12-24",
  wholesale: "2026-12-28",
  calculators: "2026-12-28",
  /** /resources and /press (TASK-051). */
  resources: "2026-12-28",
  press: "2026-12-28",
  brands: "2026-12-28",
  /** /brands/cm and /brands/border. */
  brandPages: "2026-12-28",
  /** /brands/tata: authorised Tata Wiron dealer wording (TASK-047). */
  brandTata: "2026-12-28",
  catalog: "2026-12-24",
  indore: "2026-12-28",
  blogIndex: "2026-12-24",
  categories: "2026-12-24",
  /** Product catalog data (content/products.ts) and SEO copy (content/productSeoContent.ts). */
  product: "2026-10-12",
  privacy: "2026-10-12",
  terms: "2026-10-12",
  /** /videos and the per-reel watch pages (content/reels.ts). */
  videos: "2026-11-08",
} as const;

/** Date the site "Last verified" lines were checked against existing site content. */
export const LAST_VERIFIED = "2026-10-12";
export const LAST_VERIFIED_LABEL = "12 October 2026";
