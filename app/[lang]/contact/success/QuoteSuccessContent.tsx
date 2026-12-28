"use client";

import { useEffect, useState } from "react";
import Link from "@/components/LocaleLink";
import { MapPin, MessageCircle, Phone } from "lucide-react";
import { site } from "@/content/site";
import { getWhatsAppLink, telHref } from "@/lib/utils";
import { trackWhatsAppClick, trackCallClick } from "@/lib/analytics";
import { T, useT, useLang } from "@/lib/i18n";
import { siteHi } from "@/content/hi/site";
import { Seam } from "@/components/site/Seam";
import "@/components/site/site.css";
import "@/components/site/page.css";
import { ShopStatus } from "@/components/visit/VisitUs";
import { cleanItem, enquiryMessage, itemLine } from "@/lib/enquiry";
import type { QuoteSent } from "../QuoteForm";

const QUOTE_STORAGE_KEY = "hmQuoteSuccess";

export function QuoteSuccessContent() {
  const t = useT();
  const { lang } = useLang();
  const a = lang === "hi" ? siteHi.address : site.address;
  const fullAddress = lang === "hi" ? siteHi.fullAddress : site.fullAddress;
  const [data, setData] = useState<QuoteSent | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(QUOTE_STORAGE_KEY);
      if (!raw) return;
      const sent = JSON.parse(raw) as QuoteSent;
      setData({ ...sent, items: (Array.isArray(sent.items) ? sent.items : []).flatMap((i) => cleanItem(i) ?? []) });
    } catch {
      /* page still reads correctly without it */
    }
  }, []);

  const first = data?.name?.split(" ")[0];
  const wa = getWhatsAppLink(site.whatsapp, data ? enquiryMessage(data.items, lang, { town: data.town, notes: data.notes, reference: data.reference }) : t("Hi, I just sent a quote request on your website.", "नमस्ते, मैंने अभी आपकी वेबसाइट पर कोटेशन अनुरोध भेजा है।"));

  return (
    <div data-track="quote_success">
      <section className="ph">
        <div className="page-container ph-in !py-10 md:!py-16">
          <h1 className={first ? "ph-long" : undefined} tabIndex={-1}>
            {first ? (
              <>
                <T en="Thank you," hi="धन्यवाद," /> {first}.
              </>
            ) : (
              <T en="Request received." hi="अनुरोध मिल गया।" />
            )}
          </h1>
          <p className="ph-lede">
            <T
              en="Your request is with our Indore shop. We call you back during shop hours, Monday to Saturday, 10 am to 8 pm."
              hi="आपका अनुरोध हमारी इंदौर की दुकान पर पहुँच गया है। हम दुकान के समय में, सोमवार से शनिवार सुबह 10 से रात 8 बजे के बीच, आपको वापस कॉल करेंगे।"
            />
          </p>
          {data?.reference && (
            <dl className="facts mt-7">
              <div>
                <dt>
                  <T en="Your reference" hi="आपका रेफ़रेंस" />
                </dt>
                <dd>{data.reference}</dd>
              </div>
            </dl>
          )}
          {data && data.items.length > 0 && (
            <ul className="mt-5 max-w-[60ch] list-disc space-y-1 pl-5 text-[#dbe2e5]">
              {data.items.map((i, n) => (
                <li key={n}>{itemLine(i, lang)}</li>
              ))}
            </ul>
          )}
          {data?.catalogSent && (
            <p className="mt-5 max-w-[52ch] text-[#dbe2e5]">
              <T
                en="We have also emailed you the product catalog. Check your spam folder if it does not arrive."
                hi="हमने प्रोडक्ट कैटलॉग भी ईमेल किया है। न दिखे तो स्पैम देख लीजिए।"
              />
            </p>
          )}
        </div>
      </section>
      <Seam to="light" />

      <div className="surface-light hm-sec !pt-8 max-md:pb-28 md:!pt-14">
        <div className="page-container two two-flip">
          <section className="oslip" aria-labelledby="sooner">
            <h2 id="sooner">
              <T en="Need it sooner?" hi="जल्दी चाहिए?" />
            </h2>
            <p>
              <T
                en="Call the shop, or WhatsApp with your reference. Your list is already filled in."
                hi="दुकान पर कॉल कीजिए, या रेफ़रेंस के साथ व्हाट्सएप कीजिए। आपकी लिस्ट पहले से भरी है।"
              />
            </p>
            <div className="flex flex-wrap gap-x-3">
              <a href={telHref(site.phone)} onClick={() => trackCallClick("quote_success")} className="btn">
                <Phone className="h-5 w-5" aria-hidden /> <T en="Call" hi="कॉल करें" /> {site.phone}
              </a>
              <a href={wa} target="_blank" rel="noopener noreferrer" onClick={() => trackWhatsAppClick("quote_success")} className="btn">
                <MessageCircle className="h-5 w-5" aria-hidden /> <T en="Send on WhatsApp" hi="व्हाट्सएप पर भेजें" />
              </a>
            </div>
          </section>
          <section aria-labelledby="walk-in">
            <h2 id="walk-in" className="h-md">
              <T en="Or walk in" hi="या दुकान पर आइए" />
            </h2>
            <p className="say mt-4">
              {a.line1}, {a.line2}, {a.city}
            </p>
            <ShopStatus className="mt-2" />
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`}
              target="_blank"
              rel="noopener noreferrer"
              data-track="quote_success_map"
              className="btn mt-5"
            >
              <MapPin className="h-5 w-5" aria-hidden /> <T en="Open in Google Maps" hi="गूगल मैप्स पर खोलें" />
            </a>
            <p className="mt-6 flex flex-wrap gap-x-7">
              <Link href="/products" className="link">
                <T en="Keep browsing products" hi="और उत्पाद देखिए" />
              </Link>
              <Link href="/" className="link">
                <T en="Back to home" hi="होम पर जाइए" />
              </Link>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
