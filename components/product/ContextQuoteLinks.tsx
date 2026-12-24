"use client";

import { MessageCircle } from "lucide-react";
import Link from "@/components/LocaleLink";
import { site } from "@/content/site";
import { getWhatsAppLink } from "@/lib/utils";
import { enquiryMessage, quoteHrefFor } from "@/lib/enquiry";
import { useEnquiryLinks } from "@/lib/enquiryStore";
import { trackWhatsAppClick } from "@/lib/analytics";

type Props = { productSlug: string; productName: string; categorySlug: string; lang: "en" | "hi" };

/** The end of a product page: ask once more, with whatever the visitor picked at the top. */
export function ContextQuoteLinks({ productSlug, productName, categorySlug, lang }: Props) {
  const base = { productSlug, productName, categorySlug };
  const live = useEnquiryLinks(lang, enquiryMessage(base, lang));
  const hi = lang === "hi";
  return (
    <section className="surface-dark hm-sec send" aria-labelledby="ask-again">
      <div className="page-container">
        <h2 id="ask-again">{hi ? "आज का रेट पूछिए" : "Ask for today's rate"}</h2>
        <p className="pd-end">{live.waText}</p>
        <div className="hm-links">
          <a href={getWhatsAppLink(site.whatsapp, live.waText)} target="_blank" rel="noopener noreferrer" className="btn btn-main" onClick={() => trackWhatsAppClick(`product_end_${productSlug}`)}>
            <MessageCircle className="h-5 w-5" aria-hidden />
            {hi ? "व्हाट्सएप पर पूछें" : "Ask on WhatsApp"}
            <span className="sr-only"> {hi ? "(नए टैब में खुलेगा)" : "(opens in a new tab)"}</span>
          </a>
          <Link href={live.hasContext ? live.quoteHref : quoteHrefFor(base)} className="btn">
            {hi ? "कॉल बैक माँगें" : "Request a call back"}
          </Link>
        </div>
      </div>
    </section>
  );
}
