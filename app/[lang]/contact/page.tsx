import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/LocaleLink";
import { telHref } from "@/lib/utils";
import { baseUrl, entityIds, site } from "@/lib/site";
import { buildPageMeta, pageUrl } from "@/lib/seo";
import { siteHi } from "@/content/hi/site";
import { tt, type Lang } from "@/lib/locale";
import { tr } from "@/lib/localize";
import { categories } from "@/content/products";
import { stockedBrands } from "@/content/stockedBrands";
import { inHouseBrands } from "@/content/brands";
import { SeoJsonLd } from "@/components/SeoJsonLd";
import { ShopStatus, VisitUs } from "@/components/visit/VisitUs";
import { QuoteFormWrapper } from "./QuoteFormWrapper";
import "./quote.css";

// Quote submissions email the business and the customer; allow time on serverless hosts.
export const maxDuration = 30;

function contactPageSchema(lang: Lang) {
  const hi = lang === "hi";
  const a = hi ? siteHi.address : site.address;
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: hi ? "कोटेशन माँगें या एचएम इब्राहिम एंड कंपनी से संपर्क करें" : "Get a quote or contact HM Ibrahim & Co",
    description: hi
      ? `${siteHi.name}, सियागंज, इंदौर से कोटेशन माँगें या संपर्क करें। लोहा और हार्डवेयर, रिटेल और थोक।`
      : `Request a quote or contact ${site.name}, Siyaganj, Indore. Iron and hardware, retail and wholesale.`,
    url: pageUrl("contact", lang),
    mainEntity: {
      "@type": "LocalBusiness",
      "@id": entityIds.localBusiness,
      name: hi ? siteHi.name : site.name,
      telephone: site.phone.replace(/\s/g, ""),
      email: site.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: `${a.line1}, ${a.line2}`,
        addressLocality: a.city,
        addressRegion: a.state,
        postalCode: a.pincode,
        addressCountry: hi ? "IN" : a.country,
      },
    },
  };
}

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params;
  return buildPageMeta({
    lang: params.lang as Lang,
    title: `Get a Quote & Contact | ${site.name}, Siyaganj, Indore`,
    description: `Request a quote for iron, wire, mesh and hardware, or visit ${site.name} at 60 Siyaganj Main Road, Indore. Call, WhatsApp or send your list.`,
    path: "contact",
  });
}

export default async function ContactPage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params;
  const lang = params.lang as Lang;
  const hi = lang === "hi";
  const t = tt(lang);
  return (
    <>
      <SeoJsonLd data={contactPageSchema(lang)} lang={lang} />
      <div className="q surface-light" id="quote" data-track="contact_page">
        <div className="q-shop surface-dark">
          <div className="q-shop-in">
            <Image src="/home/hero-shoeb.jpg" alt="" fill sizes="(min-width: 900px) 46vw, 100vw" loading="eager" fetchPriority="high" />
            <div>
              <h1>{t("Get your quote", "अपना कोटेशन पाएँ")}</h1>
              <p>
                {t(
                  "We check stock and call you back with the rate during shop hours. In a hurry? Call us.",
                  "हम स्टॉक देखकर दुकान के समय में रेट के साथ कॉल करते हैं। जल्दी हो तो सीधे कॉल कीजिए।"
                )}
              </p>
              <ul>
                <li>
                  {hi ? siteHi.phoneLabel : site.phoneLabel} <a href={telHref(site.phone)}>{site.phone.replace("+91 ", "")}</a>
                </li>
                <li>
                  {hi ? siteHi.phoneAltLabel : site.phoneAltLabel} <a href={telHref(site.phoneAlt)}>{site.phoneAlt.replace("+91 ", "")}</a>
                </li>
              </ul>
              <ShopStatus tone="dark" />
            </div>
          </div>
        </div>
        <div className="q-side">
          <QuoteFormWrapper
            names={{
              categories: Object.fromEntries(categories.map((c) => [c.slug, tr(c.name, lang)])),
              brands: [
                ...stockedBrands.map((b) => ({ key: b.name, en: b.name, label: tr(b.name, lang) })),
                ...inHouseBrands.map((b) => ({ key: b.id, en: b.name, label: tr(b.name, lang), own: true })),
              ],
            }}
          />
        </div>
      </div>

      <section className="surface-light q-visit">
        <div className="page-container">
          <VisitUs source="contact_visit" embed />
          <p className="hm-links mt-6">
            <Link href="/indore#visit" className="link">{t("Driving directions from your area", "अपने इलाके से ड्राइविंग रास्ता")}</Link>{" "}
            <Link href="/indore#outside-indore" className="link">{t("Ordering from outside Indore", "इंदौर के बाहर से ऑर्डर")}</Link>
          </p>
          <dl className="q-mail" data-track="contact_details">
            <div>
              <dt>{t("Email", "ईमेल")}</dt>
              <dd>
                <a href={`mailto:${site.email}`} className="link">
                  {site.email}
                </a>
                <a href={`mailto:${site.emailAlt}`} className="link">
                  {site.emailAlt}
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </section>
    </>
  );
}
