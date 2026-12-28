"use client";

import { useLayoutEffect, useState } from "react";
import { QuoteForm, type FormNames } from "./QuoteForm";
import { readQuoteDetails } from "@/lib/enquiry";
import { takeQuoteLinkNote } from "@/lib/enquiryStore";
import { T } from "@/lib/i18n";

/**
 * Opens the form with what the visitor came to ask about (lib/enquiry.ts quoteLink). The server never sees the part
 * after "#", and Next.js writes it to the address bar only when the new page appears, so the form is mounted after the
 * address has been read. Mounting it earlier would lose the product and overwrite a saved draft.
 */
export function QuoteFormWrapper({ names }: { names: FormNames }) {
  const [details, setDetails] = useState<string | null>(null);

  useLayoutEffect(() => {
    const read = () => setDetails(readQuoteDetails(window.location.search, window.location.hash).toString());
    read();
    if (takeQuoteLinkNote()) window.scrollTo({ top: 0, behavior: "instant" });
    // Another quote link on the same page. "#main" and other places on the page change nothing.
    const onHash = () => {
      if (window.location.hash.includes("=")) read();
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  if (details === null) {
    return (
      <div className="min-h-[36rem]" role="status">
        <T en="Loading the form…" hi="फ़ॉर्म खुल रहा है…" />
      </div>
    );
  }
  return <QuoteForm key={details} details={details} names={names} />;
}
