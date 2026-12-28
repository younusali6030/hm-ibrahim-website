"use client";

import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { productName } from "@/content/productNames";
import type { EnquiryItem } from "@/lib/enquiry";
import { useLang, useT } from "@/lib/i18n";
import { addItem, itemId, updateItem, useQuoteList } from "@/lib/quoteList";
import { openQuote, warmQuote } from "./open";
import "./quote-list.css";

type Props = {
  item: EnquiryItem;
  source: string;
  /** The line of the list this replaces, when the visitor came to change it. */
  editing?: string;
  onDone?: () => void;
  className?: string;
  /** Short wording for rows where the product name stands beside the button. */
  short?: boolean;
};

/** Adds the item as chosen. Once it is on the list the same button opens the list. */
export function AddToQuote({ item, source, editing, onDone, className = "btn", short }: Props) {
  const t = useT();
  const { lang } = useLang();
  const { items } = useQuoteList();
  const [full, setFull] = useState(false);
  const id = itemId(item);
  const line = items.find((i) => i.id === id);
  const on = !!line && (!item.amount || (line.amount === item.amount && line.unit === item.unit));
  const change = !on && editing && items.some((i) => i.id === editing) ? editing : null;
  const name = productName(item.slug, lang);

  const press = () => {
    if (on) return openQuote(source);
    if (change) updateItem(change, { brandId: item.brandId, specs: item.specs, amount: item.amount, unit: item.unit }, source);
    else setFull(addItem(item, source) === "full");
    onDone?.();
  };
  const label = on
    ? t(`In your quotation (${items.length})`, `कोटेशन में है (${items.length})`)
    : change
      ? t("Update quotation", "कोटेशन में बदलें")
      : short
        ? t("Add", "जोड़ें")
        : t("Add to quotation", "कोटेशन में जोड़ें");
  return (
    <>
      <button type="button" className={`${className}${on ? " addq-on" : ""}`} onPointerDown={on ? warmQuote : undefined} onClick={press} aria-haspopup={on ? "dialog" : undefined}>
        {on ? <Check className="h-5 w-5 shrink-0" aria-hidden /> : <Plus className="h-5 w-5 shrink-0" aria-hidden />}
        {on && short ? t("Added", "जोड़ दिया") : label}
        {short && <span className="sr-only">: {name}</span>}
      </button>
      <span className="sr-only" role="status">
        {on ? t(`${name} is in your quotation. ${items.length} in all.`, `${name} आपके कोटेशन में है। कुल ${items.length}।`) : ""}
      </span>
      {full && <span className="block font-semibold">{t("Your quotation is full at 30 items. Send this one first.", "कोटेशन में 30 आइटम हो गए हैं। पहले इसे भेज दीजिए।")}</span>}
    </>
  );
}
