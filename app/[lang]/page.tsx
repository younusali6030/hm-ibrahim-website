import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { HomeHero } from "@/components/home/HomeHero";
import { RangeGrid } from "@/components/home/RangeGrid";
import { MeshTool } from "@/components/home/MeshTool";
import { BrandsSplit } from "@/components/home/BrandsSplit";
import { ReelsSection } from "@/components/home/ReelsSection";
import { GoogleReviews } from "@/components/home/GoogleReviews";
import { ShopFront } from "@/components/home/ShopFront";
import { HomeJournal } from "@/components/home/HomeJournal";
import { SendList } from "@/components/home/SendList";
import { Seam } from "@/components/site/Seam";
import { getPostBySlug } from "@/content/blog/posts";
import { getProductBySlug } from "@/content/products";
import { faqs } from "@/content/faqs";
import { SeoJsonLd } from "@/components/SeoJsonLd";
import { buildPageMeta } from "@/lib/seo";
import { localize } from "@/lib/localize";
import { tt, type Lang } from "@/lib/locale";

const FAQAccordion = dynamic(() => import("@/components/FAQAccordion").then((m) => ({ default: m.FAQAccordion })), { ssr: true });

/** The guides that bring the most people from Google (Search Console, 19 Sep to 19 Dec 2026). All three have a Hindi edition. */
const HOME_GUIDES = [
  "wire-gauge-chart-swg-bwg-mm-guide",
  "fibre-mesh-plaster-cracks-guide",
  "mosquito-net-types-fibreglass-ss-aluminium-indore",
];

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params;
  const meta = buildPageMeta({
    lang: params.lang as Lang,
    title: "Iron, Wire and Mesh in Indore since 1939",
    description:
      "Iron, wire and mesh from Siyaganj Main Road, Indore, since 1939. Wire mesh, jali, barbed wire, TMT bars, perforated sheets. Retail and wholesale. Ask for the rate.",
    path: "",
  });
  if (params.lang !== "en") return meta;
  // Bing Webmaster Tools checks this tag on the main homepage again and again: keep it, or the site loses verification.
  return { ...meta, verification: { other: { "msvalidate.01": "2DEB3F669D6CAB65636E56BFF195FE69" } } };
}

export default async function HomePage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params;
  const lang = params.lang as Lang;
  const t = tt(lang);
  const posts = (await Promise.all(HOME_GUIDES.map((slug) => getPostBySlug(slug, lang)))).filter((p) => p !== null);
  // Where we are, who we supply, how orders reach you, and which warehouse holds what (ids 1, 2, 4, 11).
  const homeFaqs = localize(["1", "2", "4", "11"].map((id) => faqs.find((f) => f.id === id)!), lang);
  const homeFaqSchema =
    homeFaqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: homeFaqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }
      : null;
  // "15 x 15, 25 x 25, ... mm" in the product's own spec table becomes the sizes the mesh tool offers.
  const openingsSpec = getProductBySlug("gi-weldmesh")?.specs?.find((s) => s.label === "Openings supplied")?.value ?? "";
  const meshOpenings = [...openingsSpec.matchAll(/(\d+) x \1/g)].map((m) => Number(m[1]));
  return (
    <>
      {homeFaqSchema && <SeoJsonLd data={homeFaqSchema} lang={lang} />}
      <HomeHero lang={lang} />
      <RangeGrid lang={lang} />
      <Seam to="dark" />
      {meshOpenings.length > 0 && <MeshTool openings={meshOpenings} />}
      <BrandsSplit lang={lang} />
      <ReelsSection />
      <Seam to="light" />
      <GoogleReviews lang={lang} />
      <Seam to="dark" />
      <ShopFront lang={lang} />
      <HomeJournal posts={posts} lang={lang} />
      <section className="surface-light hm-sec" aria-labelledby="faq-heading">
        <div className="page-container ask">
          <div className="hm-head">
            <h2 id="faq-heading">{t("Before you call", "कॉल करने से पहले")}</h2>
            <p>{t("What buyers ask us most about location, supply and delivery.", "पता, सप्लाई और डिलीवरी के बारे में सबसे ज़्यादा पूछे जाने वाले सवाल।")}</p>
          </div>
          <FAQAccordion faqs={homeFaqs} inline />
        </div>
      </section>
      <Seam to="dark" />
      <SendList lang={lang} />
    </>
  );
}
