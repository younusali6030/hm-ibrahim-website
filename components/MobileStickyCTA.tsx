"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "@/components/LocaleLink";
import { Phone, MessageCircle, FileText } from "lucide-react";
import { site } from "@/content/site";
import { getWhatsAppLink, telHref } from "@/lib/utils";
import { trackCallClick, trackWhatsAppClick } from "@/lib/analytics";
import { T, useT, useLang } from "@/lib/i18n";
import { useBarYields, useEnquiryLinks } from "@/lib/enquiryStore";

const FIELD = "input, textarea, select, [role='combobox'], [contenteditable='true']";

/** True when the visitor is in a field, so the phone keyboard is up. */
const inField = (el: Element | null): boolean => !!el && el.matches(FIELD);

export function MobileStickyCTA() {
  const t = useT();
  const { lang } = useLang();
  const [typing, setTyping] = useState(false);
  // The product page publishes what the visitor chose; everywhere else the bar is generic.
  const { quoteHref, waText, hasContext } = useEnquiryLinks(
    lang,
    t("Hi, I'm interested in your products. Please share prices and availability.", "नमस्ते, मुझे आपके उत्पादों में रुचि है। कृपया भाव और उपलब्धता बताइए।")
  );
  const onContact = /\/contact\/?$/.test(usePathname() ?? "");

  const yields = useBarYields();

  // While a field has focus (and the phone keyboard is up), the bar must not sit on the rows around it.
  useEffect(() => {
    const onIn = (e: FocusEvent) => {
      if (e.target instanceof Element && inField(e.target)) setTyping(true);
    };
    const onOut = () => {
      requestAnimationFrame(() => setTyping(inField(document.activeElement)));
    };
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    return () => {
      document.removeEventListener("focusin", onIn);
      document.removeEventListener("focusout", onOut);
    };
  }, []);

  // The quote page is the form itself: nothing to point to.
  if (onContact) return null;

  const main = "flex h-12 flex-1 items-center justify-center gap-2 rounded-[5px] bg-primary font-bold text-primary-foreground active:scale-[0.98]";
  const side = "flex h-12 w-12 shrink-0 items-center justify-center rounded-[5px] bg-white/10 text-white active:scale-95";
  const hide = typing || yields;
  const call = (
    <a href={telHref(site.phone)} onClick={() => trackCallClick("mobile_sticky")} className={side} aria-label={t("Call us", "कॉल करें")}>
      <Phone className="h-5 w-5" aria-hidden />
    </a>
  );
  const wa = { href: getWhatsAppLink(site.whatsapp, waText), onClick: () => trackWhatsAppClick("mobile_sticky"), target: "_blank", rel: "noopener noreferrer" };

  return (
    <div
      className={
        "sticky-cta fixed inset-x-3 bottom-[calc(0.6rem+env(safe-area-inset-bottom,0px))] z-40 flex gap-1.5 rounded-[8px] border border-white/10 bg-[#10171c]/90 p-1.5 shadow-[0_14px_34px_-12px_rgba(16,23,28,.8)] backdrop-blur-lg transition-[transform,opacity,visibility] duration-200 print:hidden md:hidden " +
        (hide ? "invisible translate-y-[160%] opacity-0" : "")
      }
      role="group"
      aria-label={t("Quick contact", "जल्दी संपर्क")}
      data-track="mobile_sticky"
    >
      {hasContext ? (
        // On a product the first thing to do is ask about it, with the size and quantity already written.
        <>
          <a {...wa} className={main}>
            <MessageCircle className="h-5 w-5" aria-hidden />
            <T en="Ask on WhatsApp" hi="व्हाट्सएप पर पूछें" />
          </a>
          {call}
        </>
      ) : (
        <>
          <Link href={quoteHref} className={main}>
            <FileText className="h-5 w-5" aria-hidden />
            <T en="Get a quote" hi="कोटेशन पाएँ" />
          </Link>
          {call}
          <a {...wa} className={side} aria-label={t("WhatsApp us", "व्हाट्सएप करें")}>
            <MessageCircle className="h-5 w-5" aria-hidden />
          </a>
        </>
      )}
    </div>
  );
}
