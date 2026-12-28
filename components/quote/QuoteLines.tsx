"use client";

import { useState } from "react";
import { X } from "lucide-react";
import Link from "@/components/LocaleLink";
import { productName, productUnits } from "@/content/productNames";
import { UNIT_WORDS, type QtyUnit } from "@/lib/askChoices";
import { itemRows } from "@/lib/enquiry";
import { useLang, useT } from "@/lib/i18n";
import { editOnPage, removeItem, updateItem, type ListItem } from "@/lib/quoteList";
import "./quote-list.css";

/** The lines of the quotation list, to check and change. The drawer and the quote form show the same one. */
export function QuoteLines({ items, source, onLeave }: { items: ListItem[]; source: string; onLeave?: () => void }) {
  const t = useT();
  // Removing a line takes the button under the finger away: say what happened and keep the focus on the list.
  const [said, setSaid] = useState("");
  return (
    <>
      <ul className="ql-list" tabIndex={-1} aria-label={t("Items in your quotation", "आपके कोटेशन का माल")}>
        {items.map((item) => (
          <Line
            // The quantity is not part of the key: typing it must not rebuild the field.
            key={item.id}
            item={item}
            source={source}
            onLeave={onLeave}
            onRemove={(e, name) => {
              const list = e.currentTarget.closest<HTMLElement>("ul");
              removeItem(item.id, source);
              setSaid(t(`${name} removed`, `${name} हटा दिया`));
              list?.focus({ preventScroll: true });
            }}
          />
        ))}
      </ul>
      <p className="sr-only" role="status">
        {said}
      </p>
    </>
  );
}

function Line({ item, source, onLeave, onRemove }: { item: ListItem; source: string; onLeave?: () => void; onRemove: (e: React.MouseEvent<HTMLButtonElement>, name: string) => void }) {
  const t = useT();
  const { lang } = useLang();
  const name = productName(item.slug, lang);
  const units = productUnits(item.slug);
  const unit = item.unit ?? units[0];
  const [amount, setAmount] = useState(item.amount ?? "");
  const [picked, setPicked] = useState<QtyUnit>(unit);
  // Everything but the quantity, which has its own field.
  const rows = itemRows({ ...item, amount: undefined, unit: undefined }, lang);
  const save = (a: string, u: QtyUnit) => (a || item.amount) && (a !== (item.amount ?? "") || u !== item.unit) && updateItem(item.id, { amount: a, unit: u }, source);
  const word = (u: QtyUnit) => (lang === "hi" ? UNIT_WORDS[u].hi : UNIT_WORDS[u].many);
  const options = units.includes(picked) ? units : [picked, ...units];

  return (
    <li>
      <div className="ql-name">
        <b>{name}</b>
        {rows.length > 0 && <p>{rows.map((r) => r.join(": ")).join(", ")}</p>}
      </div>
      <button type="button" className="ql-x" onClick={(e) => onRemove(e, name)} aria-label={t(`Remove ${name}`, `${name} हटाएँ`)}>
        <X className="h-5 w-5" aria-hidden />
      </button>
      <div className="ql-qty">
        <input
          className="fld"
          inputMode="decimal"
          autoComplete="off"
          maxLength={8}
          value={amount}
          placeholder={t("How much?", "कितना?")}
          aria-label={t(`Quantity of ${name}`, `${name} की मात्रा`)}
          onChange={(e) => setAmount(e.target.value.replace(/[^\d.,]/g, ""))}
          onBlur={() => save(amount, picked)}
        />
        {options.length > 1 ? (
          <select
            className="fld"
            aria-label={t(`Unit for ${name}`, `${name} की इकाई`)}
            value={picked}
            onChange={(e) => {
              const u = e.target.value as QtyUnit;
              setPicked(u);
              save(amount, u);
            }}
          >
            {options.map((u) => (
              <option key={u} value={u}>
                {word(u)}
              </option>
            ))}
          </select>
        ) : (
          <span>{word(picked)}</span>
        )}
        <Link
          href={`/products/${item.slug}`}
          className="link"
          onClick={() => {
            editOnPage(item);
            onLeave?.();
          }}
        >
          {t("Change size", "साइज़ बदलें")}
          <span className="sr-only">: {name}</span>
        </Link>
      </div>
    </li>
  );
}
