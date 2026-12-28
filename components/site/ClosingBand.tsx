"use client";

import Link from "@/components/LocaleLink";
import type { ReactNode } from "react";
import { Phone, MessageCircle } from "lucide-react";
import { site } from "@/content/site";
import { getWhatsAppLink, telHref } from "@/lib/utils";
import { T, useT, useLang } from "@/lib/i18n";
import { useEnquiryLinks } from "@/lib/enquiryStore";
import { Seam } from "@/components/site/Seam";
import "./site.css";
import "./page.css";

/**
 * The one closing call to action every page ends on, above the footer.
 * Address, hours and phone numbers live in the footer, so this carries a single line and the three ways in.
 */
export function ClosingBand({
  heading,
  sub,
  quoteHref,
  quoteLabel,
  waMessage,
  bulkHref,
  headingId = "closing-heading",
  seam = true,
}: {
  heading: ReactNode;
  sub?: ReactNode;
  quoteHref?: string;
  quoteLabel?: ReactNode;
  waMessage?: string;
  headingId?: string;
  /** The quote link for wholesale buyers, on pages where they compare a whole range. */
  bulkHref?: string;
  /** Off when the section above is already dark. */
  seam?: boolean;
}) {
  const t = useT();
  const { lang } = useLang();
  const subText =
    sub ??
    t(
      "Send the product, size and quantity. We confirm stock and call back with the rate.",
      "उत्पाद, साइज़ और मात्रा भेजिए। हम स्टॉक देखकर रेट के साथ वापस कॉल करेंगे।"
    );
  const enq = useEnquiryLinks(lang);
  // A page that names its own destination keeps it; otherwise a product the visitor was just looking at carries over.
  const waText = waMessage ?? enq.waText;
  const quoteTo = quoteHref ?? enq.quoteHref;
  return (
    <>
      {seam && <Seam to="dark" />}
      <section className="surface-dark close" aria-labelledby={headingId}>
        <div className="page-container close-in">
          <h2 id={headingId}>{heading}</h2>
          <div>
            <p>{subText}</p>
            <div className="ph-acts">
              <Link href={quoteTo} className="btn btn-main">
                {quoteLabel ?? <T en="Get a quote" hi="कोटेशन पाएँ" />}
              </Link>
              <a href={getWhatsAppLink(site.whatsapp, waText)} target="_blank" rel="noopener noreferrer" className="btn">
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                <T en="WhatsApp" hi="व्हाट्सएप" />
                <span className="sr-only"> {t("(opens in a new tab)", "(नए टैब में खुलेगा)")}</span>
              </a>
              <a href={telHref(site.phone)} className="btn">
                <Phone className="h-5 w-5" aria-hidden="true" />
                <T en="Call" hi="कॉल" />
              </a>
            </div>
            {bulkHref && (
              <Link href={bulkHref} className="link mt-3" data-bulk="">
                <T en="Buying in bulk? Ask for the wholesale rate" hi="थोक में लेना है? थोक भाव पूछें" />
              </Link>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
