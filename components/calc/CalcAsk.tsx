"use client";

import { useContext, useEffect } from "react";
import { Check, MessageCircle, Plus } from "lucide-react";
import { EmbedHome } from "./ResultTools";
import { openQuote, warmQuote } from "@/components/quote/open";
import { site } from "@/content/site";
import { trackEvent, trackOnce } from "@/lib/analytics";
import type { EnquiryItem, SpecPick } from "@/lib/enquiry";
import { useT } from "@/lib/i18n";
import { addItem, getList, itemId, updateItem, useQuoteList } from "@/lib/quoteList";
import { getWhatsAppLink } from "@/lib/utils";

/** Worked out, not measured: the list, the message and the sheet all say so. */
export const estimate = (en: string, hi: string): SpecPick => ({ k: "note", en: `Estimate: ${en}`, hi: `अंदाज़ा: ${hi}` });

const withoutNote = (i: EnquiryItem) => itemId({ ...i, specs: i.specs.filter((s) => s.k !== "note") });
/** The line an earlier press of the same calculator made. Changing the numbers changes that line, not the list's length. */
const earlier = (i: EnquiryItem) =>
  getList().items.find((x) => withoutNote(x) === withoutNote(i) && (x.id === itemId(i) || x.specs.some((s) => s.k === "note" && s.en.startsWith("Estimate: "))));

/** The two ways on from a result: ask on WhatsApp now, or put it in the quotation and go on looking. */
export function CalcAsk({ type, items, message }: { type: string; items: EnquiryItem[]; message: string }) {
  const t = useT();
  const embedded = useContext(EmbedHome) !== null;
  const { items: list } = useQuoteList();
  const on = items.every((i) => list.some((x) => x.id === itemId(i) && x.amount === i.amount));

  useEffect(() => {
    trackOnce(`calc-${type}`, "calculator_use", { calculator_type: type });
  }, [type]);

  const press = () => {
    if (on) return openQuote(`calculator_${type}`);
    for (const i of items) {
      const old = earlier(i);
      if (old) updateItem(old.id, { specs: i.specs, amount: i.amount, unit: i.unit }, `calculator_${type}`);
      else addItem(i, `calculator_${type}`);
    }
    trackEvent("calculator_to_quote", { calculator_type: type, method: "quotation", item_count: items.length });
  };
  return (
    <>
      <a
        className="btn btn-main"
        href={getWhatsAppLink(site.whatsapp, message)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent("calculator_to_quote", { calculator_type: type, method: "whatsapp", item_count: items.length })}
      >
        <MessageCircle className="h-5 w-5" aria-hidden />
        {t("Ask the rate for this list", "इस लिस्ट का रेट पूछिए")}
        <span className="sr-only"> {t("(opens WhatsApp in a new tab)", "(व्हाट्सएप नए टैब में खुलेगा)")}</span>
      </a>
      {items.length > 0 && !embedded && (
        <button type="button" className="btn" onPointerDown={on ? warmQuote : undefined} onClick={press} aria-haspopup={on ? "dialog" : undefined}>
          {on ? <Check className="h-5 w-5" aria-hidden /> : <Plus className="h-5 w-5" aria-hidden />}
          {on ? t(`In your quotation (${list.length})`, `कोटेशन में है (${list.length})`) : t("Add to quotation", "कोटेशन में जोड़ें")}
        </button>
      )}
      <span className="sr-only" role="status">
        {on ? t("Added to your quotation.", "आपके कोटेशन में जोड़ दिया।") : ""}
      </span>
    </>
  );
}
