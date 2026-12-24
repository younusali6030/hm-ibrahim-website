"use client";

import type { ImageLoaderProps } from "next/image";

/**
 * Where every <Image> gets its file: /products/ms-holepass.png at width 828 is
 * /img/828/products/ms-holepass.png.webp, made before each build by scripts/build-images.mjs.
 * Vercel's own resizing is not used: its free plan stops at 5,000 pictures a month and then refuses the rest (TASK-044).
 * SVGs are served as they are, and `next dev` shows the original pictures.
 */
export default function imageLoader({ src, width }: ImageLoaderProps): string {
  if (!/^\/.+\.(jpe?g|png|webp|avif)$/i.test(src)) return src;
  return process.env.NODE_ENV === "development" ? `${src}?w=${width}` : `/img/${width}${src}.webp`;
}
