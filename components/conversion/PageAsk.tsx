"use client";

import { useEffect } from "react";
import { setEnquiryContext } from "@/lib/enquiryStore";

/** Tells the header and the phone bar what this page is about, so their WhatsApp and quote links ask the right thing. */
export function PageAsk({ en, hi, quoteHref }: { en: string; hi: string; quoteHref: string }) {
  useEffect(() => {
    setEnquiryContext({ ask: { en, hi, quoteHref } });
    return () => setEnquiryContext(null);
  }, [en, hi, quoteHref]);
  return null;
}
