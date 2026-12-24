"use client";

import Link from "@/components/LocaleLink";
import { categories } from "@/content/products";
import { PageHero } from "@/components/site/PageHero";
import { ClosingBand } from "@/components/site/ClosingBand";
import { T, useT } from "@/lib/i18n";
import { catNameHi } from "@/content/hi/names";
import "@/components/catalog/catalog.css";

export default function NotFound() {
  const t = useT();
  const hi = t("en", "hi") === "hi";
  return (
    <>
      <PageHero
        title={<T en="That shutter is down." hi="यह शटर बंद है।" />}
        lede={t("There is no page at this address. The link may be old, or the page may have moved. Search the products, or ask the counter.", "इस पते पर कोई पेज नहीं है। लिंक पुराना हो सकता है, या पेज हट गया हो। उत्पाद खोजिए, या काउंटर से पूछिए।")}
        after={
          <form action={hi ? "/hi/products" : "/products"} method="get" role="search" className="pl-find">
            <label htmlFor="nf-q" className="sr-only">{t("Search products", "उत्पाद खोजें")}</label>
            <input id="nf-q" name="q" type="search" placeholder={t("Wire, mesh, angle, TMT…", "तार, जाली, एंगल, टीएमटी...")} />
            <button type="submit" className="pl-go">
              <T en="Search" hi="खोजें" />
            </button>
          </form>
        }
      />

      <section className="surface-light hm-sec" aria-labelledby="nf-cats">
        <div className="page-container two two-stick">
          <h2 id="nf-cats" className="h-md">{t("Or open a range", "या कोई रेंज खोलिए")}</h2>
          <ul className="rows">
            {categories.map((c) => (
              <li key={c.slug} className="rows-a">
                <Link href={`/categories/${c.slug}`}>{hi ? catNameHi[c.slug] ?? c.name : c.name}</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ClosingBand
        headingId="nf-ask"
        heading={t("Still not found?", "अब भी नहीं मिला?")}
        sub={t("Tell us what you were looking for. Mon to Sat, 10 am to 8 pm.", "बताइए आप क्या ढूँढ रहे थे। सोम से शनि, 10 से 8।")}
        waMessage={t("Hi, I could not find a page on your website. I was looking for: ", "नमस्ते, मुझे आपकी वेबसाइट पर एक पेज नहीं मिला। मैं यह ढूँढ रहा था: ")}
      />
    </>
  );
}
