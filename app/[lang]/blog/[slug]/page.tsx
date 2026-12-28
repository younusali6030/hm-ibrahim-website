import type { Metadata } from "next";
import Link from "@/components/LocaleLink";
import { PageAsk } from "@/components/conversion/PageAsk";
import { quoteLink } from "@/lib/enquiry";
import Image from "next/image";
import { blogBlur } from "@/lib/media-blog";
import { Phone } from "lucide-react";
import { getPostBySlug, getAllPostSlugs, getAllPosts } from "@/content/blog/posts";
import { extractToc, extractProductSlugs } from "@/content/blog/toc";
import { getProductBySlug, getRelatedProducts } from "@/content/products";
import { baseUrl, site as siteLib } from "@/lib/site";
import { site } from "@/content/site";
import { telHref } from "@/lib/utils";
import { buildPageMeta, pageUrl } from "@/lib/seo";
import { tt, type Lang } from "@/lib/locale";
import { siteHi } from "@/content/hi/site";
import { guideTitlesHi } from "@/content/hi/seo";
import { JsonLdBreadcrumb } from "@/components/JsonLdBreadcrumb";
import { MarkdownContent } from "@/components/MarkdownContent";
import { SeoJsonLd } from "@/components/SeoJsonLd";
import { PageHero } from "@/components/site/PageHero";
import { Seam } from "@/components/site/Seam";
import { ClosingBand } from "@/components/site/ClosingBand";
import { ProductTile } from "@/components/catalog/ProductTile";
import { tileFor } from "@/components/catalog/tile";
import { ReadingProgress } from "@/components/blog/ReadingProgress";
import { GUIDE_CALCULATORS } from "@/components/calc";
import { PostCard, formatDate } from "@/components/blog/PostCard";
import { splitGuideTail } from "@/content/blog/tail";
import { indorePageSlugs, indoreSlugsForProducts, type IndorePageSlug } from "@/content/indorePages";
import { IndoreBuyLinks } from "@/components/indore/IndoreBuyLinks";

type Props = { params: Promise<{ lang: string; slug: string }> };

export async function generateStaticParams() {
  const slugs = await getAllPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const { slug } = params;
  const lang = params.lang as Lang;
  const post = await getPostBySlug(slug, lang);
  if (!post) return { title: "Blog" };
  const hi = post.lang === "hi";

  const base = buildPageMeta({
    lang,
    title: post.title,
    description:
      post.description ||
      (hi ? `${post.title}। सियागंज, इंदौर के हमारे काउंटर से खरीदारी गाइड।` : `${post.title}. A buying guide from our Siyaganj, Indore counter.`),
    path: `blog/${slug}`,
    keywords: hi
      ? [post.category ? `${post.category} इंदौर` : "", "सियागंज", "इंदौर हार्डवेयर", post.title].filter(Boolean)
      : [post.category ? `${post.category} Indore` : "", "Siyaganj", "Indore hardware", post.title].filter(Boolean),
    image: post.image ? { url: post.image, alt: post.imageAlt } : undefined,
    // A Hindi URL whose body is still English must not compete with the English page.
    noIndex: lang === "hi" && post.lang !== "hi",
    ...(hi ? { hi: { title: guideTitlesHi[slug] ?? post.title, description: post.description || post.title } } : {}),
  });
  // No Hindi edition: do not advertise a hi-IN alternate that is an English, noindex page.
  const hasHindiEdition = lang === "hi" ? post.lang === "hi" : (await getPostBySlug(slug, "hi"))?.lang === "hi";
  const englishUrl = pageUrl(`blog/${slug}`, "en");
  return {
    ...base,
    ...(hasHindiEdition
      ? {}
      : {
          // English-only guide: the Hindi URL is a noindex courtesy page whose canonical is the English guide.
          alternates: {
            ...base.alternates,
            ...(lang === "hi" ? { canonical: englishUrl } : {}),
            languages: { "en-IN": englishUrl, "x-default": englishUrl },
          },
        }),
    openGraph: {
      ...base.openGraph,
      type: "article",
      publishedTime: post.date,
      modifiedTime: post.updated || post.date,
      section: post.category,
    } as Metadata["openGraph"],
  };
}

export default async function BlogPostPage(props: Props) {
  const params = await props.params;
  const { slug } = params;
  const lang = params.lang as Lang;
  const t = tt(lang);
  const hi = lang === "hi";
  const post = await getPostBySlug(slug, lang);
  // Only known guides reach this page (dynamicParams), so a guide that cannot be read is a server fault, not a 404.
  if (!post) throw new Error(`Guide ${slug} could not be read`);
  const bodyLang: Lang = post.lang;

  const breadcrumbItems = [
    { name: t("Home", "होम"), url: "/" },
    { name: t("Blog", "ब्लॉग"), url: "/blog" },
    { name: post.title, url: `/blog/${slug}` },
  ];

  // The guide's own "Request a Quote" and "Related reading" blocks repeat the page's closing blocks, so they are
  // lifted out: their guide links feed the one "Keep reading" row, and the "Last verified" note stays in the body.
  const tail = splitGuideTail(post.content);
  const body = tail.body;

  const toc = extractToc(body);
  // Products the guide links to, in order; topped up from the catalog's related mapping when the guide names fewer than three.
  const linked = extractProductSlugs(post.content, 6)
    .map((s) => getProductBySlug(s))
    .filter((p): p is NonNullable<typeof p> => !!p);
  const productCardsEn = [...linked];
  if (linked[0] && productCardsEn.length < 3) {
    for (const r of getRelatedProducts(linked[0].slug, 4)) {
      if (productCardsEn.length >= 4) break;
      if (!productCardsEn.some((p) => p.slug === r.slug)) productCardsEn.push(r);
    }
  }
  // Indore landing pages for the guide: any the body already links to, then the best match for its products (TASK-032).
  const bodyIndore = [...post.content.matchAll(/\]\(\/indore\/([a-z0-9-]+)\)/g)]
    .map((m) => m[1])
    .filter((s): s is IndorePageSlug => (indorePageSlugs as readonly string[]).includes(s));
  const indoreSlugs = [...new Set([...bodyIndore, ...indoreSlugsForProducts(productCardsEn.map((p) => p.slug), 2)])].slice(0, 2);

  const articleImages = [post.image, post.image2, post.image3].filter(Boolean) as string[];
  const abs = (src: string) => (src.startsWith("http") ? src : `${baseUrl}${src}`);
  const url = pageUrl(`blog/${slug}`, lang);
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    datePublished: post.date,
    dateModified: post.updated || post.date,
    wordCount: post.wordCount,
    timeRequired: `PT${post.readingMinutes}M`,
    inLanguage: bodyLang === "hi" ? "hi-IN" : "en-IN",
    ...(post.category && { articleSection: post.category }),
    ...(articleImages.length > 0 && { image: articleImages.map(abs) }),
    author: { "@type": "Organization", name: hi ? siteHi.name : siteLib.name, url: baseUrl },
    publisher: {
      "@type": "Organization",
      name: hi ? siteHi.name : siteLib.name,
      url: baseUrl,
      logo: { "@type": "ImageObject", url: `${baseUrl}/logo-dark.png` },
    },
  };
  const faqSchema =
    post.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: post.faqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }
      : null;
  const videoSchema = post.video
    ? {
        "@context": "https://schema.org",
        "@type": "VideoObject",
        name: post.videoCaption || post.title,
        description: post.videoCaption || post.description,
        thumbnailUrl: abs(post.video.replace(/\.mp4$/, ".jpg")),
        contentUrl: abs(post.video),
        uploadDate: post.date,
      }
    : null;

  const allPosts = (await getAllPosts(lang)).filter((p) => p.slug !== slug);
  const curated = tail.guideSlugs.map((g) => allPosts.find((p) => p.slug === g)).filter((p): p is (typeof allPosts)[number] => !!p);
  const filler = allPosts
    .filter((p) => !curated.includes(p))
    .sort((a, b) => Number(b.category === post.category) - Number(a.category === post.category));
  const related = [...curated, ...filler].slice(0, 3);

  // Two extra pictures sit between the guide's sections when it has enough of them, otherwise after the text.
  const sections = body.split(/\n(?=## )/);
  const figs = [
    { src: post.image2, alt: post.image2Alt, at: post.image2At ?? 1 },
    { src: post.image3, alt: post.image3Alt, at: post.image3At ?? 3 },
  ].filter((f): f is { src: string; alt: string | undefined; at: number } => !!f.src);
  const inline = sections.length >= 4 && figs.length > 0;
  const chunks = inline ? sections : [body];

  const waShare = `https://wa.me/?text=${encodeURIComponent(`${post.title} ${url}`)}`;

  const ask = {
    en: `Hello HM Ibrahim & Co., I read your guide "${post.title}" and need help with my requirement.\nProduct and size: \nQuantity: `,
    hi: `नमस्ते एचएम इब्राहिम एंड कंपनी, मैंने आपकी गाइड "${post.title}" पढ़ी। मुझे यह माल चाहिए।\nउत्पाद और साइज़: \nमात्रा: `,
  };
  return (
    <article className="blog-article">
      <PageAsk en={ask.en} hi={ask.hi} quoteHref={quoteLink({ product: productCardsEn[0]?.slug })} />
      <JsonLdBreadcrumb items={breadcrumbItems} lang={lang} />
      <SeoJsonLd data={articleSchema} lang={lang} />
      {faqSchema && <SeoJsonLd data={faqSchema} lang={lang} />}
      {videoSchema && <SeoJsonLd data={videoSchema} lang={lang} />}
      <ReadingProgress targetId="post-body" />

      <PageHero
        long
        crumbs={breadcrumbItems}
        lang={lang}
        title={<span lang={bodyLang !== lang ? bodyLang : undefined}>{post.title}</span>}
        lede={post.description ? <span lang={bodyLang !== lang ? bodyLang : undefined}>{post.description}</span> : undefined}
        photo={post.image ? { src: post.image, alt: post.imageAlt || post.title, position: post.imagePosition } : undefined}
      />

      <div className="surface-light hm-sec !pt-8 md:!pt-14">
        <div className="page-container">
          <p className="art-meta">
            {hi ? `${siteHi.name}, सियागंज, इंदौर।` : `By ${siteLib.name}, Siyaganj, Indore.`}{" "}
            {post.date && (
              <>
                {t("Published", "प्रकाशित")} <time dateTime={post.date}>{formatDate(post.date, lang)}</time>
                {post.updated && post.updated !== post.date && (
                  <>
                    , {t("updated", "अपडेट")} <time dateTime={post.updated}>{formatDate(post.updated, lang)}</time>
                  </>
                )}
                {hi ? "। " : ". "}
              </>
            )}
            {hi ? `${post.readingMinutes} मिनट में पढ़ें।` : `${post.readingMinutes} min read.`}
          </p>

          {hi && bodyLang !== "hi" && (
            <p role="note" className="mt-6 max-w-[42rem] rounded-[5px] bg-card px-4 py-3">
              यह गाइड अभी सिर्फ़ अंग्रेज़ी में उपलब्ध है।{" "}
              <a href={`/blog/${slug}`} lang="en" hrefLang="en" className="link">
                Read the English guide
              </a>
            </p>
          )}

          <div className="art-in mt-6 md:mt-10">
            <aside className="art-side" aria-label={t("Guide tools", "गाइड के औज़ार")}>
              {toc.length > 1 && (
                <>
                  <details className="acc min-[1000px]:hidden">
                    <summary className="font-bold">{t("In this guide", "इस गाइड में")}</summary>
                    <ol className="art-toc pb-3">
                      {toc.map((h) => (
                        <li key={h.id}>
                          <a href={`#${h.id}`}>{h.text}</a>
                        </li>
                      ))}
                    </ol>
                  </details>
                  <nav className="max-[999px]:hidden" aria-label={t("Table of contents", "विषय-सूची")}>
                    <p className="font-bold">{t("In this guide", "इस गाइड में")}</p>
                    <ol className="art-toc mt-1">
                      {toc.map((h) => (
                        <li key={h.id}>
                          <a href={`#${h.id}`}>{h.text}</a>
                        </li>
                      ))}
                    </ol>
                  </nav>
                </>
              )}
              <div className="mt-5 flex flex-col items-start max-[999px]:hidden">
                <a href={waShare} target="_blank" rel="noopener noreferrer" className="link">
                  {t("Share on WhatsApp", "व्हाट्सएप पर शेयर करें")}<span className="sr-only"> {t("(opens in a new tab)", "(नए टैब में खुलेगा)")}</span>
                </a>
                <a href={telHref(site.phone)} className="link gap-2">
                  <Phone className="h-4 w-4" aria-hidden /> {t("Call the counter", "काउंटर पर कॉल करें")}
                </a>
              </div>
            </aside>

            <div id="post-body">
              {post.video && (
                <figure className="mb-10 max-w-xs">
                  <video className="aspect-[9/16] w-full rounded-[5px] bg-[#1b252c] object-cover" poster={post.video.replace(/\.mp4$/, ".jpg")} controls muted playsInline preload="none" data-video={`guide_${slug}`}>
                    <source src={post.video} type="video/mp4" />
                  </video>
                  {post.videoCaption && <figcaption className="quiet mt-2">{post.videoCaption}</figcaption>}
                </figure>
              )}

              <div lang={bodyLang === "hi" ? "hi" : "en"}>
                {chunks.map((c, ci) => {
                  const calc = Object.keys(GUIDE_CALCULATORS).find((k) => c.includes(k));
                  return (
                  <div key={ci} className="blog-part">
                    <MarkdownContent content={calc ? c.replace(calc, "") : c} className="blog-prose" lang={bodyLang} />
                    {calc && GUIDE_CALCULATORS[calc]()}
                    {figs
                      .filter((f) => (inline ? f.at === ci : ci === chunks.length - 1))
                      .map((f) => (
                        <figure key={f.src} className="art-pic">
                          <div>
                            <Image
                              src={f.src}
                              alt={f.alt || post.title}
                              fill
                              sizes="(min-width: 1000px) 740px, 100vw"
                              className="object-cover"
                              {...(blogBlur(f.src) ? { placeholder: "blur" as const, blurDataURL: blogBlur(f.src) } : {})}
                            />
                          </div>
                          {f.alt && <figcaption>{f.alt}</figcaption>}
                        </figure>
                      ))}
                  </div>
                  );
                })}
              </div>

              <IndoreBuyLinks slugs={indoreSlugs} lang={lang} className="mt-14" />
            </div>
          </div>
        </div>
      </div>

      {productCardsEn.length > 0 && (
        <>
          <Seam to="dark" />
          <section className="surface-dark hm-sec" aria-labelledby="related-products-heading">
            <div className="page-container">
              <h2 id="related-products-heading" className="h-md mb-7 md:mb-9">{t("In this guide, on our shelf", "इस गाइड का माल, हमारी शेल्फ पर")}</h2>
              <ul className="pts" data-list="guide_products">
                {productCardsEn.map((p) => (
                  <ProductTile key={p.slug} item={tileFor(p, lang)} />
                ))}
              </ul>
            </div>
          </section>
          <Seam to="light" />
        </>
      )}

      {related.length > 0 && (
        <section className="surface-light hm-sec" aria-labelledby="related-heading">
          <div className="page-container">
            <h2 id="related-heading" className="h-md mb-7 md:mb-9">{t("Keep reading", "और पढ़िए")}</h2>
            <ul className="gcards">
              {related.map((p) => (
                <li key={p.slug}>
                  <PostCard post={p} lang={lang} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <ClosingBand heading={t("Ask the counter", "काउंटर से पूछिए")} headingId="post-visit-heading" quoteHref={quoteLink({ product: productCardsEn[0]?.slug })} waMessage={hi ? ask.hi : ask.en} />
    </article>
  );
}
