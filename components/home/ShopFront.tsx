import Image from "next/image";
import { MapPin, Phone } from "lucide-react";
import { ShopStatus } from "@/components/visit/VisitUs";
import { site } from "@/content/site";
import { siteHi } from "@/content/hi/site";
import { tt, type Lang } from "@/lib/locale";
import { telHref } from "@/lib/utils";

const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.fullAddress)}`;

/** Shoeb at the counter. The orange bar is the counter: the photo is cropped at the forearms and a second, small layer puts the fingers over its edge. */
export function ShopFront({ lang }: { lang: Lang }) {
  const t = tt(lang);
  const a = lang === "hi" ? siteHi.address : site.address;
  return (
    <section className="visit surface-dark" id="visit" aria-labelledby="visit-heading" data-track="home_visit">
      <div className="visit-main page-container">
        <div className="visit-copy">
          <h2 id="visit-heading">{t("Come and see it", "दुकान पर आइए")}</h2>
          <p>
            <b>
              {a.line1}, {a.line2}, {a.city} {a.pincode}
            </b>
          </p>
          <p>{t("Mon to Sat, 10 am to 8 pm. Sunday closed.", "सोम से शनि, सुबह 10 से रात 8 बजे। रविवार बंद।")}</p>
        </div>
        <div className="visit-photo">
          <div className="visit-crop">
            <Image
              src="/home/hero-shoeb.jpg"
              alt={t("Shoeb Ali at the counter, with tall rolls of welded mesh behind", "काउंटर पर शोएब अली, पीछे उनसे ऊँचे वेल्डेड मेश के रोल")}
              width={1440}
              height={2048}
              sizes="(min-width: 900px) 640px, 100vw"
              className="visit-man"
            />
          </div>
          <Image src="/home/hero-hand.webp" alt="" width={346} height={281} unoptimized className="visit-hand" />
        </div>
      </div>
      <div className="page-container">
        <div className="slip">
          <ShopStatus className="slip-status" />
          <div className="slip-go">
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer" data-track="home_visit_map" className="btn slip-main">
              <MapPin className="h-5 w-5" aria-hidden />
              {t("Open in Google Maps", "गूगल मैप्स पर खोलें")}
              <span className="sr-only"> {t("(opens in a new tab)", "(नए टैब में खुलेगा)")}</span>
            </a>
            <a href={telHref(site.phone)} data-track="home_visit_call" className="btn">
              <Phone className="h-5 w-5" aria-hidden />
              {t("Call before you come", "आने से पहले कॉल करें")}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
