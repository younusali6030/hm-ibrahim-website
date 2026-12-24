import Image from "next/image";
import type { ReactNode } from "react";
import { Breadcrumbs, type BreadcrumbItem } from "@/components/Breadcrumbs";
import type { Lang } from "@/lib/locale";
import "./site.css";
import "./page.css";

type Props = {
  title: ReactNode;
  lede?: ReactNode;
  /** Buttons under the words. */
  children?: ReactNode;
  /** Where this page sits, last item being the page itself. */
  crumbs?: BreadcrumbItem[];
  lang?: Lang;
  /** Runs to the right edge of the screen on desktop, full width under the words on a phone. */
  photo?: {
    src: string;
    alt: string;
    position?: string;
    /** Never cropped. For a picture whose edges already fade into the header. */
    whole?: boolean;
  };
  /** Page-specific artwork beside the words, instead of a photo. */
  art?: ReactNode;
  /** Smaller headline, for long titles. */
  long?: boolean;
  /** The ground the words stand on: steel, or the colour of a brand's own label. */
  tone?: "cm" | "border" | "tata";
  /** More words under the buttons. */
  after?: ReactNode;
  /** Full-width block at the bottom of the header. */
  footer?: ReactNode;
};

/** The header of every inner page. */
export function PageHero({ title, lede, children, crumbs, lang = "en", photo, art, long, tone, after, footer }: Props) {
  const words = (
    <div className="ph-copy min-w-0">
      {crumbs && <Breadcrumbs items={crumbs} lang={lang} className="crumbs" />}
      <h1 className={long ? "ph-long" : undefined}>{title}</h1>
      {lede && <p className="ph-lede">{lede}</p>}
      {children && <div className="ph-acts">{children}</div>}
      {after}
    </div>
  );
  return (
    <section className={"ph" + (photo ? " ph-has-pic" : "") + (tone ? ` ph-${tone}` : "")}>
      <div className={"page-container ph-in" + (art ? " ph-art" : "")}>
        {words}
        {art && <div className="relative isolate min-w-0">{art}</div>}
      </div>
      {photo && (
        <div className={"ph-pic" + (photo.whole ? " ph-whole" : "")}>
          <Image src={photo.src} alt={photo.alt} fill loading="eager" fetchPriority="high" sizes="(min-width: 900px) 48vw, 100vw" style={{ objectPosition: photo.position }} />
        </div>
      )}
      {footer && <div className="ph-foot">{footer}</div>}
    </section>
  );
}
