"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { MessageCircle, X } from "lucide-react";
import Link from "@/components/LocaleLink";
import { site } from "@/content/site";
import { trackWhatsAppClick } from "@/lib/analytics";
import { enquiryMessage } from "@/lib/enquiry";
import { useLang, useT } from "@/lib/i18n";
import { useQuoteList } from "@/lib/quoteList";
import { getWhatsAppLink } from "@/lib/whatsapp";
import { openFind } from "@/components/find/open";
import { quoteOpener } from "./open";
import { QuoteLines } from "./QuoteLines";
import "./quote-list.css";

/** Everything the visitor collected: check it, change it, then send it to the shop one way or the other. */
export function QuoteDrawer({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const t = useT();
  const { lang } = useLang();
  const { items, town } = useQuoteList();
  const close = () => onOpenChange(false);
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="ql-back" />
        <Dialog.Content
          className="ql surface-light"
          aria-describedby={undefined}
          data-track="quote_list"
          onCloseAutoFocus={(e) => {
            const back = quoteOpener();
            if (!back?.isConnected) return;
            e.preventDefault();
            back.focus({ preventScroll: true });
          }}
        >
          <div className="ql-head">
            <Dialog.Title>
              {t("Your quotation", "आपका कोटेशन")}
              {items.length > 0 && <span> {items.length}</span>}
            </Dialog.Title>
            <Dialog.Close className="ql-x" aria-label={t("Close your quotation", "कोटेशन बंद करें")}>
              <X className="h-6 w-6" aria-hidden />
            </Dialog.Close>
          </div>
          {items.length === 0 ? (
            <div className="ql-none">
              <p>
                <b>{t("Nothing added yet.", "अभी कुछ नहीं जोड़ा है।")}</b>
              </p>
              <p>{t("Open a product, choose the size and press Add to quotation. You can add as many products as you need and send them together.", "कोई उत्पाद खोलिए, साइज़ चुनिए और कोटेशन में जोड़ें दबाइए। जितने चाहिए उतने उत्पाद जोड़कर एक साथ भेज सकते हैं।")}</p>
              <Link href="/products" className="btn btn-main" onClick={close}>
                {t("See all products", "सभी उत्पाद देखें")}
              </Link>
              <button
                type="button"
                className="link"
                onClick={() => {
                  close();
                  openFind();
                }}
              >
                {t("Search for a product", "उत्पाद खोजिए")}
              </button>
            </div>
          ) : (
            <>
              <div className="ql-body">
                <QuoteLines items={items} source="quote_list" onLeave={close} />
              </div>
              <div className="ql-go">
                <Link href="/contact" className="btn btn-main" onClick={close}>
                  {t("Get the rate for this list", "इस लिस्ट का रेट पूछें")}
                </Link>
                <a href={getWhatsAppLink(site.whatsapp, enquiryMessage(items, lang, { town }))} target="_blank" rel="noopener noreferrer" className="btn" onClick={() => trackWhatsAppClick("quote_list", { item_count: items.length })}>
                  <MessageCircle className="h-5 w-5" aria-hidden />
                  {t("Send on WhatsApp", "व्हाट्सएप पर भेजें")}
                  <span className="sr-only"> {t("(opens in a new tab)", "(नए टैब में खुलेगा)")}</span>
                </a>
                <button type="button" className="link" onClick={close}>
                  {t("Add more products", "और उत्पाद जोड़ें")}
                </button>
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
