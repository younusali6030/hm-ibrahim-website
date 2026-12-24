import Image from "next/image";
import Link from "@/components/LocaleLink";
import { brandPageVisuals } from "@/content/brandPages";
import { getBrandById } from "@/content/brands";
import { localize } from "@/lib/localize";
import { tt, type Lang } from "@/lib/locale";
import "@/components/site/site.css";
import "./home.css";

/** CM and Border: its barbed wire and chain link, over a block of its own colour. */
export function BrandPanels({ lang }: { lang: Lang }) {
  const t = tt(lang);
  const items = [
    {
      id: "cm" as const,
      name: t("CM", "सीएम"),
      line: t("Barbed wire and chain link, our own brand.", "कांटेदार तार और चेन लिंक, हमारा अपना ब्रांड।"),
      cta: t("See the CM range", "सीएम रेंज देखिए"),
    },
    {
      id: "border" as const,
      name: t("Border", "बॉर्डर"),
      line: localize(getBrandById("border")?.pageContent?.prominentTagline, lang) ?? t("Built for strength. Designed for security.", "मज़बूती के लिए बना। सुरक्षा के लिए तैयार।"),
      cta: t("See the Border range", "बॉर्डर रेंज देखिए"),
    },
  ];
  return (
    <ul className="brands">
      {items.map((b) => (
        <li key={b.id}>
          <Link href={`/brands/${b.id}`} className={`brand brand-${b.id}`}>
            <span className="brand-pic">
              {localize(brandPageVisuals[b.id], lang)?.panel?.map((p) => (
                <span key={p.src}>
                  <Image src={p.src} alt={p.alt} fill sizes="(min-width: 640px) 25vw, 50vw" />
                </span>
              ))}
            </span>
            <span className="brand-b">
              <b>{b.name}</b>
              <span>{b.line}</span>
              <u>{b.cta}</u>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function BrandsSplit({ lang }: { lang: Lang }) {
  const t = tt(lang);
  return (
    <section className="surface-dark" aria-labelledby="brands-heading">
      <div className="page-container hm-head brands-head">
        <h2 id="brands-heading">{t("Fencing that carries our name", "फेंसिंग जिस पर हमारा नाम है")}</h2>
        <Link href="/brands" className="link">
          {t("All brands we stock", "हमारे पास उपलब्ध सभी ब्रांड")}
        </Link>
      </div>
      <BrandPanels lang={lang} />
    </section>
  );
}
