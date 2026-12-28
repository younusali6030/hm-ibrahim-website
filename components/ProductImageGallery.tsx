"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { ImageWithFallback } from "@/components/ImageWithFallback";
import { trackOnce } from "@/lib/analytics";
import type { ProductMediaItem } from "@/content/products";
import { useLang } from "@/lib/i18n";
import { blurFor, creditFor, isCutout, isIllustration, isTall } from "@/lib/media";

type Props = {
  /** When provided, gallery shows both images and videos (images first). */
  media?: ProductMediaItem[];
  /** Legacy: when media is not provided, use images only. */
  images?: string[];
  alt: string;
  productName: string;
  productSlug?: string;
};

function isVideoSrc(src: string): boolean {
  return /\.(mp4|webm|ogg)(\?|$)/i.test(src);
}

/** Swipeable on phones (scroll-snap, native momentum), arrows and thumbnails on larger screens. Only the visible video plays. */
export function ProductImageGallery({ media: mediaProp, images: imagesProp, alt, productName, productSlug }: Props) {
  const { lang } = useLang();
  const hi = lang === "hi";
  const [active, setActive] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);
  const thumbs = useRef<HTMLDivElement>(null);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);

  const media: ProductMediaItem[] =
    mediaProp ??
    (imagesProp?.length ? imagesProp.map((src) => (isVideoSrc(src) ? { type: "video" as const, src } : { type: "image" as const, src })) : []);

  const goTo = useCallback((i: number) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  }, []);

  useEffect(() => {
    setActive(0);
    scroller.current?.scrollTo({ left: 0 });
  }, [productSlug, media.length]);

  // Keep the thumbnail of the current slide in sight when the row is longer than the screen.
  useEffect(() => {
    const row = thumbs.current;
    const b = row?.children[active] as HTMLElement | undefined;
    if (row && b && row.scrollWidth > row.clientWidth) row.scrollTo({ left: b.offsetLeft - (row.clientWidth - b.offsetWidth) / 2, behavior: "smooth" });
  }, [active]);

  // Only the slide on screen plays.
  useEffect(() => {
    videos.current.forEach((v, i) => {
      if (!v) return;
      if (i === active) v.play().catch(() => {});
      else v.pause();
    });
  }, [active]);

  const onScroll = () => {
    const el = scroller.current;
    if (!el || !el.clientWidth) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i === active) return;
    setActive(i);
    // Once per product: it says the photos were looked through, not how many times.
    trackOnce(`gallery-${productSlug ?? productName}`, "product_image_interaction", { item_id: productSlug, interaction: media[i]?.type === "video" ? "video" : "photo" });
  };

  if (media.length === 0) {
    return (
      <div className="relative aspect-[4/3] overflow-hidden rounded-[5px] bg-[#1b252c]">
        <ImageWithFallback src="/placeholder-product.svg" alt={alt || productName} fill className="object-cover" priority sizes="(max-width: 1024px) 100vw, 50vw" />
      </div>
    );
  }

  return (
    <div className="min-w-0">
      <div className="relative">
        <div
          ref={scroller}
          onScroll={onScroll}
          className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-[5px] bg-[#1b252c] [scrollbar-width:none] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary [&::-webkit-scrollbar]:hidden"
          role="group"
          aria-roledescription="carousel"
          aria-label={hi ? `${productName} की फ़ोटो और वीडियो` : `${productName} photos and videos`}
          // A scroll region must be reachable by keyboard; arrow keys move between slides.
          tabIndex={media.length > 1 ? 0 : undefined}
          onKeyDown={(e) => {
            if (media.length < 2 || e.target !== e.currentTarget) return;
            if (e.key === "ArrowRight") {
              e.preventDefault();
              goTo(Math.min(active + 1, media.length - 1));
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              goTo(Math.max(active - 1, 0));
            }
          }}
        >
          {media.map((item, i) => (
            <div key={`${item.src}-${i}`} className="relative aspect-[3/2] w-full sm:aspect-[4/3] shrink-0 snap-center snap-always">
              {item.type === "video" ? (
                <video
                  ref={(el) => {
                    videos.current[i] = el;
                  }}
                  data-video={`gallery_${productSlug ?? "product"}`}
                  src={item.src}
                  // Posters are 150 to 190 KB each: only the slide on screen fetches one, so they do not
                  // compete with the first photo (the LCP element) on a phone connection.
                  poster={i === active ? item.src.replace(/\.mp4$/, ".jpg") : undefined}
                  controls
                  muted
                  loop
                  playsInline
                  preload={i === active ? "auto" : "none"}
                  className="h-full w-full bg-black object-contain"
                  aria-label={hi ? `${alt || productName} वीडियो` : `${alt || productName} video`}
                />
              ) : (
                <div
                  className={`group/zoom absolute inset-0 overflow-hidden motion-safe:lg:cursor-zoom-in ${isCutout(item.src) ? "bg-white" : ""}`}
                  onMouseMove={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    e.currentTarget.style.setProperty("--zx", `${((e.clientX - r.left) / r.width) * 100}%`);
                    e.currentTarget.style.setProperty("--zy", `${((e.clientY - r.top) / r.height) * 100}%`);
                  }}
                >
                  <ImageWithFallback
                    src={item.src}
                    alt={i === 0 ? alt || productName : hi ? `${alt || productName}, दृश्य ${i + 1}` : `${alt || productName}, view ${i + 1}`}
                    fill
                    className={`${isIllustration(item.src) ? "object-contain p-6" : isCutout(item.src) ? "object-contain p-[4%]" : isTall(item.src) ? "object-contain" : "object-cover"} [transform-origin:var(--zx,50%)_var(--zy,50%)] motion-safe:transition-transform motion-safe:duration-300 motion-safe:lg:group-hover/zoom:scale-[1.9]`}
                    // The first photo is what a visitor waits for: ahead of the scripts and the thumbnails.
                    loading={i === 0 ? "eager" : "lazy"}
                    fetchPriority={i === 0 ? "high" : "low"}
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    {...(blurFor(item.src) ? { placeholder: "blur" as const, blurDataURL: blurFor(item.src) } : {})}
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        {media.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => goTo((active - 1 + media.length) % media.length)}
              className="bg-[#10171c]/80 text-white hover:bg-[#10171c] absolute left-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-[5px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:flex"
              aria-label={hi ? "पिछला" : "Previous"}
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => goTo((active + 1) % media.length)}
              className="bg-[#10171c]/80 text-white hover:bg-[#10171c] absolute right-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-[5px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:flex"
              aria-label={hi ? "अगला" : "Next"}
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {(() => {
        const cur = media[active];
        const credit = cur && cur.type === "image" ? creditFor(cur.src) : undefined;
        const drawing = cur && cur.type === "image" && isIllustration(cur.src);
        if (!credit && !drawing) return null;
        return (
          <p className="mt-2 text-sm text-[#b4c0c7]">
            {drawing ? (/-drawing\./.test(cur.src) ? (hi ? "चित्र (फ़ोटो नहीं)" : "Drawing, not a photograph") : hi ? "चित्र: सेक्शन प्रोफ़ाइल (फ़ोटो नहीं)" : "Drawing: section profile, not a photograph") : `${hi ? "फ़ोटो" : "Photo"}: ${credit}`}
          </p>
        );
      })()}

      {media.length > 1 && (
        // One row: up to five fit, more than five scroll sideways with the next one peeking in.
        <div
          ref={thumbs}
          className={`relative mt-2.5 grid grid-flow-col gap-2 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>button]:aspect-square sm:[&>button]:aspect-[4/3] ${
            media.length > 5 ? "auto-cols-[calc((100%-2.5rem)/5.5)]" : "auto-cols-[calc((100%-2rem)/5)]"
          }`}
        >
          {media.slice(0, 10).map((item, idx) => (
            <button
              key={`${item.src}-${idx}`}
              type="button"
              onClick={() => goTo(idx)}
              className={`relative overflow-hidden rounded-[5px] border-2 bg-[#1b252c] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary ${
                active === idx ? "border-primary" : "border-transparent opacity-70 hover:opacity-100"
              }`}
              aria-label={hi ? (item.type === "video" ? `वीडियो ${idx + 1} दिखाएँ` : `फ़ोटो ${idx + 1} दिखाएँ`) : item.type === "video" ? `Show video ${idx + 1}` : `Show image ${idx + 1}`}
            >
              {item.type === "video" ? (
                <>
                  <ImageWithFallback src={item.src.replace(/\.mp4$/, ".jpg")} alt="" fill className="object-cover" sizes="120px" fetchPriority="low" />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/35">
                    <Play className="h-6 w-6 text-white" fill="currentColor" />
                  </span>
                </>
              ) : (
                <ImageWithFallback src={item.src} alt="" fill className={isCutout(item.src) ? "bg-white object-contain p-1" : isTall(item.src) ? "object-contain" : "object-cover"} sizes="120px" fetchPriority="low" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
