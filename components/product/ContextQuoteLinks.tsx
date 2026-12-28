"use client";

import { MessageCircle } from "lucide-react";
import Link from "@/components/LocaleLink";
import { site } from "@/content/site";
import { getWhatsAppLink } from "@/lib/utils";
import { AddToQuote } from "@/components/quote/AddToQuote";
import { enquiryMessage, itemLine, quoteHrefFor } from "@/lib/enquiry";
import { useEnquiryLinks } from "@/lib/enquiryStore";
import { trackWhatsAppClick } from "@/lib/analytics";

type Props = { productSlug: string; categorySlug: string; lang: "en" | "hi" };

/** The end of a product page: ask once more, with whatever the visitor picked at the top. */
export function ContextQuoteLinks({ productSlug, categorySlug, lang }: Props) {
  const live = useEnquiryLinks(lang);
  const item = live.item ?? { slug: productSlug, specs: [] };
  const waText = live.item ? live.waText : enquiryMessage([item], lang);
  const hi = lang === "hi";
  return (
    <section className="surface-dark hm-sec send" aria-labelledby="ask-again">
      <div className="page-container">
        <h2 id="ask-again">{hi ? "आज का रेट पूछिए" : "Ask for today's rate"}</h2>
        <p className="pd-end">{itemLine(item, lang)}</p>
        <div className="hm-links">
          <a href={getWhatsAppLink(site.whatsapp, waText)} target="_blank" rel="noopener noreferrer" className="btn btn-main" onClick={() => trackWhatsAppClick(`product_end_${productSlug}`)}>
            <MessageCircle className="h-5 w-5" aria-hidden />
            {hi ? "व्हाट्सएप पर पूछें" : "Ask on WhatsApp"}
            <span className="sr-only"> {hi ? "(नए टैब में खुलेगा)" : "(opens in a new tab)"}</span>
          </a>
          <AddToQuote item={item} source={`product_end_${productSlug}`} />
          <Link href={quoteHrefFor(item, categorySlug)} className="btn">
            {hi ? "कॉल बैक माँगें" : "Request a call back"}
          </Link>
        </div>
      </div>
    </section>
  );
}
