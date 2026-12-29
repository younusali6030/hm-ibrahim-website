import type { Metadata } from "next";
import { getAllPosts } from "@/content/blog/posts";
import { baseUrl, site } from "@/lib/site";
import { buildPageMeta, pageUrl } from "@/lib/seo";
import { tt, type Lang } from "@/lib/locale";
import { siteHi } from "@/content/hi/site";
import { PageHero } from "@/components/site/PageHero";
import { ClosingBand } from "@/components/site/ClosingBand";
import Link from "@/components/LocaleLink";
import { guideGroups, type GuideLink } from "@/content/guideGroups";
import { BlogLibrary } from "./BlogLibrary";
import { T } from "@/lib/i18n";
import type { PostCardData } from "@/components/blog/PostCard";
import { SeoJsonLd } from "@/components/SeoJsonLd";
import { JsonLdBreadcrumb } from "@/components/JsonLdBreadcrumb";

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params;
  return buildPageMeta({
    lang: params.lang as Lang,
    title: "Hardware Buying Guides, Indore",
    description:
      "Plain buying guides on wire mesh, TMT bars, fencing, perforated sheets and hardware from an Indore stockist in Siyaganj. Sizes, weights, uses and how to check quality.",
    path: "blog",
    keywords: ["wire mesh guide Indore", "TMT bars weight chart", "fencing wire Siyaganj", "hardware buying guide Indore", "Loha Mandi Indore"],
  });
}

function GroupLinks({ links, lang }: { links: GuideLink[]; lang: Lang }) {
  return (
    <ul className="mt-1 pb-3">
      {links.map((l) => (
        <li key={l.href}>
          <Link href={l.href} className="link">{l[lang]}</Link>
        </li>
      ))}
    </ul>
  );
}

export default async function BlogIndexPage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params;
  const lang = params.lang as Lang;
  const t = tt(lang);
  const hi = lang === "hi";
  const everyPost = await getAllPosts(lang);
  // Hindi editions first: the lead and the top of each group should read in Hindi. English-only guides follow (lang="en").
  const posts = hi ? [...everyPost.filter((p) => p.lang === "hi"), ...everyPost.filter((p) => p.lang !== "hi")] : everyPost;
  const lead = posts[0];
  const cards: PostCardData[] = posts.map((p) => ({
    slug: p.slug, title: p.title, description: p.description, date: p.date, image: p.image, imageAlt: p.imageAlt,
    imagePosition: p.imagePosition, category: p.category, readingMinutes: p.readingMinutes, lang: p.lang,
  }));

  const schema = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: hi ? `${siteHi.name} की खरीदारी गाइड` : `${site.name} buying guides`,
    url: pageUrl("blog", lang),
    inLanguage: hi ? "hi-IN" : "en-IN",
    publisher: { "@type": "Organization", name: hi ? siteHi.name : site.name, url: baseUrl },
    blogPost: posts.map((p) => ({
      "@type": "BlogPosting",
      headline: p.title,
      url: pageUrl(`blog/${p.slug}`, lang),
      datePublished: p.date,
      dateModified: p.updated || p.date,
      ...(p.image && { image: `${baseUrl}${p.image}` }),
    })),
  };

  return (
    <>
      <SeoJsonLd data={schema} lang={lang} />
      <JsonLdBreadcrumb lang={lang} items={[{ name: t("Home", "होम"), url: "/" }, { name: t("Blog", "ब्लॉग"), url: "/blog" }]} />

      <PageHero
        title={<T en="Know the material before you buy it" hi="माल खरीदने से पहले उसे जान लीजिए" />}
        long
        lede={t("Plain guides from the counter, written for people buying in Indore.", "काउंटर से सीधी-सादी गाइड, इंदौर में खरीदने वालों के लिए।")}
        photo={{
          src: "/blog/product-range.webp",
          alt: t("The range we stock: wire mesh, chain link, TMT bars, angles, nets, nails and Tata wire", "हमारे यहाँ मिलने वाला माल: तार जाली, चेन लिंक, सरिया, एंगल, नेट, कीलें और टाटा तार"),
          whole: true,
        }}
      />
      <section className="surface-light hm-sec !pb-0" aria-labelledby="jobs-heading">
        <div className="page-container">
          <h2 id="jobs-heading" className="h-md">{t("Find it by job", "काम देखकर ढूँढिए")}</h2>
          <p className="answer">
            {t("Know your measurements already?", "नाप पहले से पता है?")}{" "}
            <Link href="/calculators" className="link">{t("Go to the calculators", "कैलकुलेटर पर जाइए")}</Link>{" "}
            {t("or take", "या लीजिए:")}{" "}
            <Link href="/resources" className="link">{t("tables, Excel sheets and a fence plan", "तालिकाएँ, Excel शीट और फेंस का प्लान")}</Link>
          </p>
          <div className="mt-7 grid gap-x-10 pb-10 sm:grid-cols-2 lg:pb-14 lg:grid-cols-4 lg:gap-y-10">
            {guideGroups.map((g) => (
              <details key={g.id} className="acc sm:hidden">
                <summary className="font-bold">{g.title[lang]}</summary>
                <GroupLinks links={g.links} lang={lang} />
              </details>
            ))}
            {guideGroups.map((g) => (
              <div key={g.id} className="mb-8 hidden sm:block lg:mb-0">
                <h3 className="font-bold">{g.title[lang]}</h3>
                <GroupLinks links={g.links} lang={lang} />
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="surface-light hm-sec" aria-label={t("Guides", "गाइड")}>
        <div className="page-container">
          <BlogLibrary posts={cards} leadSlug={lead?.slug ?? ""} />
        </div>
      </section>

      <ClosingBand heading={t("Still unsure what to buy?", "अब भी तय नहीं कि क्या खरीदें?")} headingId="ask-heading" waMessage={t("Hi, I read your buying guides. The job and material I need: ", "नमस्ते, मैंने आपकी खरीदारी गाइड पढ़ी। मेरा काम और ज़रूरत का माल: ")} />
    </>
  );
}
