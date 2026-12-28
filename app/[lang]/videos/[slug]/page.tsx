import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/LocaleLink";
import { quoteLink } from "@/lib/enquiry";
import { reels, getReel, reelText, clock, isoDuration } from "@/content/reels";
import { reelPoster } from "@/lib/reelPoster";
import { getProductBySlug, getCategoryBySlug } from "@/content/products";
import { getBrandById } from "@/content/brands";
import { site } from "@/content/site";
import { siteHi } from "@/content/hi/site";
import { buildPageMeta, pageUrl } from "@/lib/seo";
import { localize } from "@/lib/localize";
import { tt, type Lang } from "@/lib/locale";
import { videoObject } from "@/lib/schema";
import { SeoJsonLd } from "@/components/SeoJsonLd";
import { JsonLdBreadcrumb } from "@/components/JsonLdBreadcrumb";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { WatchPlayer } from "@/components/video/WatchPlayer";
import { ReelGrid } from "@/components/video/ReelGrid";
import { Seam } from "@/components/site/Seam";
import { ClosingBand } from "@/components/site/ClosingBand";
import { ProductTile } from "@/components/catalog/ProductTile";
import { tileFor } from "@/components/catalog/tile";
import { indoreSlugsForProducts } from "@/content/indorePages";
import { IndoreBuyLinks } from "@/components/indore/IndoreBuyLinks";

type Props = { params: Promise<{ lang: string; slug: string }> };

export function generateStaticParams() {
  return reels.map((r) => ({ slug: r.id }));
}

export const dynamicParams = false;

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang: l, slug } = await props.params;
  const lang = l as Lang;
  const reel = getReel(slug);
  if (!reel) return { title: "Video" };
  const en = reel.en;
  const hi = reel.hi;
  return buildPageMeta({
    lang,
    path: `videos/${reel.id}`,
    title: en.seoTitle,
    description: `${en.summary} Watch the ${clock(reel.duration)} clip, then ask for a rate on WhatsApp or call.`,
    hi: { title: hi.seoTitle, description: `${hi.summary} ${clock(reel.duration)} का वीडियो देखिए, फिर व्हाट्सऐप या कॉल पर रेट पूछिए।` },
    image: { url: reelPoster(reel.id), alt: lang === "hi" ? hi.title : en.title },
  });
}

export default async function WatchPage(props: Props) {
  const { lang: l, slug } = await props.params;
  const lang = l as Lang;
  const t = tt(lang);
  const hi = lang === "hi";
  const reel = getReel(slug);
  if (!reel) notFound();
  const text = reelText(reel, lang);

  const productsEn = (reel.products ?? []).map((s) => getProductBySlug(s)).filter((p): p is NonNullable<typeof p> => p != null);
  const products = localize(productsEn, lang);
  const categories = (reel.categories ?? []).map((s) => localize(getCategoryBySlug(s), lang)).filter((c) => c !== null);
  const brands = (reel.brands ?? []).map((b) => localize(getBrandById(b), lang)).filter((b) => b !== undefined && b !== null);
  const first = products[0];
  const quoteHref = quoteLink(first ? { product: first.slug, category: first.categorySlug } : { category: categories[0]?.slug });
  // Indore landing pages for what the clip shows: its products first, then its categories' products (TASK-032).
  const indoreSlugs = indoreSlugsForProducts(
    [...(reel.products ?? []), ...categories.flatMap((c) => c.products.map((p) => p.slug))],
    2,
  );
  const more = reels.filter((r) => r.id !== reel.id);
  const addr = hi ? siteHi.address : site.address;
  const hours = hi ? siteHi.hours : site.hours;

  const crumbs = [
    { name: t("Home", "होम"), url: "/" },
    { name: t("Videos", "वीडियो"), url: "/videos" },
    { name: text.short, url: `/videos/${reel.id}` },
  ];

  return (
    <>
      <SeoJsonLd
        data={videoObject({
          name: text.title,
          description: text.summary,
          thumbnail: reelPoster(reel.id),
          contentUrl: `/reels/${reel.id}.mp4`,
          uploadDate: reel.uploadDate,
          duration: isoDuration(reel.duration),
        })}
        lang={lang}
      />
      <JsonLdBreadcrumb items={crumbs.map((c) => ({ name: c.name, url: pageUrl(c.url, lang) }))} lang={lang} />

      {/* The video is the page: first thing in the main column, above the fold on phones and desktop. */}
      <section className="ph">
        <div className="page-container ph-in">
          <Breadcrumbs items={crumbs} lang={lang} className="crumbs" />
          <div className="watch">
            <h1 className="ph-long">{text.title}</h1>
            <div className="watch-v">
              <WatchPlayer id={reel.id} title={text.title} />
            </div>
            <div className="watch-b">
              <p className="ph-lede !mt-0">{text.summary}</p>
              <ul className="rows mt-6 max-w-xl">
                <li>
                  {reel.customer ? t("A customer on camera", "ग्राहक कैमरे पर") : t("Filmed at our shop", "हमारी दुकान पर फ़िल्माया")}, {`${addr.line1}, ${addr.city}`}
                </li>
                <li>
                  {t(`${clock(reel.duration)} long, with sound`, `${clock(reel.duration)} लंबा, आवाज़ के साथ`)}
                </li>
                <li>{hours.weekdays}</li>
              </ul>
              <div className="ph-acts">
                <Link href={quoteHref} className="btn btn-main">
                  {first ? (hi ? `${first.name} का कोटेशन पाएँ` : `Get a ${first.name} quote`) : t("Get a quote", "कोटेशन पाएँ")}
                </Link>
                <Link href="/videos" className="btn">
                  {t("All videos", "सभी वीडियो")}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
      <Seam to="light" />

      {/* What is in the clip: the catalogue entries it shows, straight from content/products.ts. */}
      {(products.length > 0 || categories.length > 0 || brands.length > 0) && (
        <section className="surface-light hm-sec !pt-8 md:!pt-14" aria-labelledby="in-video-heading">
          <div className="page-container">
            <div className="hm-head">
              <h2 id="in-video-heading">{t("What you are looking at", "आप क्या देख रहे हैं")}</h2>
            </div>
            {products.map((p, i) => (
              <div key={p.slug} className="seen">
                <ul>
                  <ProductTile item={tileFor(productsEn[i], lang)} />
                </ul>
                <div>
                  <p className="say">{p.shortDesc}</p>
                  {((p.specs?.length ?? 0) > 0 || (p.useCases?.length ?? 0) > 0) && (
                    <dl className="sheet">
                      {p.specs?.map((s) => (
                        <div key={s.label}>
                          <dt>{s.label}</dt>
                          <dd>{s.value}</dd>
                        </div>
                      ))}
                      {p.useCases && p.useCases.length > 0 && (
                        <div>
                          <dt>{t("Used for", "उपयोग")}</dt>
                          <dd>{p.useCases.join(", ")}</dd>
                        </div>
                      )}
                    </dl>
                  )}
                </div>
              </div>
            ))}
            {categories.map((c) => (
              <div key={c.slug} className="seen-c">
                <h3 className="h-md">{c.name}</h3>
                <p className="say quiet mt-3">{c.description}</p>
                <ul className="mt-3 flex flex-wrap gap-x-7">
                  {c.products.slice(0, 8).map((p) => (
                    <li key={p.slug}>
                      <Link href={`/products/${p.slug}`} className="link">
                        {p.name}
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href={`/categories/${c.slug}`} className="btn mt-4">
                  {hi ? `सभी ${c.name}` : `All ${c.name.toLowerCase()}`}
                </Link>
              </div>
            ))}
            {brands.map((b) => (
              <div key={b.id} className="seen-c">
                <h3 className="h-md">{b.name}</h3>
                <p className="say quiet mt-3">
                  {b.id === "tata"
                    ? t("We are an authorised Tata Wiron dealer at Siyaganj, Indore.", "हम सियागंज, इंदौर में टाटा वायरॉन के अधिकृत डीलर हैं।")
                    : hi
                      ? `${b.name} हमारा अपना ब्रांड है, जो हमारी इंदौर की दुकान से बिकता है।`
                      : `${b.name} is our own brand, sold from our Indore shop.`}
                </p>
                <Link href={`/brands/${b.id}`} className="link">
                  {hi ? `${b.name} ब्रांड पेज` : `${b.name} brand page`}
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {indoreSlugs.length > 0 && (
        <div className="surface-light pb-14 md:pb-24">
          <div className="page-container">
            <IndoreBuyLinks slugs={indoreSlugs} lang={lang} />
          </div>
        </div>
      )}

      <Seam to="dark" />
      <section className="surface-dark hm-sec" aria-labelledby="more-heading">
        <div className="page-container">
          <h2 id="more-heading" className="h-md mb-7">{t("More videos", "और वीडियो")}</h2>
          <ReelGrid reels={more} lang={lang} small />
        </div>
      </section>

      <ClosingBand
        seam={false}
        heading={first ? (hi ? `${first.name} चाहिए?` : `Need ${first.name.toLowerCase()}?`) : t("Come to the counter", "काउंटर पर आइए")}
        headingId="close-heading"
        quoteHref={quoteHref}
        waMessage={hi ? `नमस्ते, मैंने आपका वीडियो "${text.short}" देखा। उत्पाद, साइज़ और मात्रा: ` : `Hi, I saw your video "${text.short}". Product, size and quantity: `}
      />
    </>
  );
}
