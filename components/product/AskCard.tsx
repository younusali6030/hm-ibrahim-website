"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MessageCircle } from "lucide-react";
import Link from "@/components/LocaleLink";
import { AddToQuote } from "@/components/quote/AddToQuote";
import { ProductBrandSelector } from "@/components/product/ProductBrandPicker";
import { ShopStatus } from "@/components/visit/VisitUs";
import type { BrandVariant } from "@/content/products";
import { site } from "@/content/site";
import { trackCallClick, trackEvent, trackWhatsAppClick } from "@/lib/analytics";
import { quantityWords, UNIT_WORDS, type QtyUnit } from "@/lib/askChoices";
import { enquiryMessage, NOT_SURE, quoteHrefFor, SPEC_LABELS, type EnquiryBrand, type EnquiryItem, type SpecKey, type SpecPick } from "@/lib/enquiry";
import type { AskField, AskFieldsByBrand } from "@/lib/enquiryFields";
import { limits, ownWords, settle } from "@/lib/specRules";
import { setBarYields, setEnquiryContext } from "@/lib/enquiryStore";
import { useLang, useT } from "@/lib/i18n";
import { CHOICES_EVENT, readChoices, saveChoices, setTown, useQuoteList } from "@/lib/quoteList";
import { getWhatsAppLink, telHref } from "@/lib/utils";

type Props = {
  slug: string;
  categorySlug: string;
  fields: AskFieldsByBrand;
  units: QtyUnit[];
  brandVariants?: BrandVariant[];
  brandId: EnquiryBrand | null;
  onBrand: (b: EnquiryBrand | null) => void;
  L: (s: string) => string;
};

/**
 * Choose, then ask. Nothing is chosen for the visitor and nothing has to be: the message carries exactly what was
 * picked, and the WhatsApp button works from the first moment.
 */
export function AskCard({ slug, categorySlug, fields: byBrand, units, brandVariants, brandId, onBrand, L }: Props) {
  const t = useT();
  const { lang } = useLang();
  const hi = lang === "hi";
  const i = hi ? 1 : 0;
  const { town } = useQuoteList();
  const [picks, setPicks] = useState<Partial<Record<SpecKey, string>>>({});
  const [other, setOther] = useState("");
  const [otherOpen, setOtherOpen] = useState(false);
  const [note, setNote] = useState("");
  const [amount, setAmount] = useState("");
  const [unit, setUnit] = useState<QtyUnit>(units[0]);
  const [editing, setEditing] = useState<string>();
  const [restored, setRestored] = useState(false);
  const more = useRef<HTMLDetailsElement>(null);

  // Only what goes with the brand and the answers so far (content/specRules.ts). The question that takes the visitor's
  // own words stays even when none of the listed sizes fits.
  const { main, extra, first } = useMemo(() => {
    const all = byBrand[brandId ?? "any"] ?? byBrand.any;
    const { hidden, only } = limits(slug, brandId, picks);
    const fit = (fields: AskField[]) =>
      fields.flatMap((f) => {
        const allowed = only[f.k];
        const options = allowed ? f.options.filter((o) => allowed.includes(o[1])) : f.options;
        return hidden.has(f.k) || (!options.length && !f.own) ? [] : [options.length === f.options.length ? f : { ...f, options }];
      });
    const main = fit(all.main);
    return { main, extra: fit(all.more), first: main.find((f) => f.own) };
  }, [byBrand, brandId, slug, picks]);
  // Said when a new answer clears an older one, so nothing disappears without a word.
  const [cleared, setCleared] = useState<SpecKey[]>([]);

  // What was chosen here earlier in this visit, or the line of the quotation the visitor came to change.
  useEffect(() => {
    const restore = () => {
      const c = readChoices(slug);
      setRestored(true);
      if (!c) return;
      const f = byBrand[c.brandId ?? "any"] ?? byBrand.any;
      const lead = f.main.find((x) => x.own);
      const typed = lead && c.picks[lead.k];
      const byHand = !!typed && typed !== NOT_SURE && (c.own === lead.k || !lead.options.some((o) => o[1] === typed));
      setCleared([]);
      onBrand(c.brandId ?? null);
      setPicks(byHand ? { ...c.picks, [lead.k]: undefined } : c.picks);
      setOther(byHand ? typed : "");
      setOtherOpen(byHand);
      setNote(c.note);
      setAmount(c.amount);
      setUnit(c.unit && units.includes(c.unit) ? c.unit : units[0]);
      setEditing(c.editing);
      if (more.current && (c.note || f.more.some((x) => c.picks[x.k]))) more.current.open = true;
    };
    restore();
    window.addEventListener(CHOICES_EVENT, restore);
    return () => window.removeEventListener(CHOICES_EVENT, restore);
    // Runs for the product that was opened; the lists below never change while it is on screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const typed = other.trim().replace(/\s+/g, " ").slice(0, 60);
  const item = useMemo<EnquiryItem>(() => {
    const specs: SpecPick[] = [];
    // A pick the chosen brand does not come in is left out, not sent.
    const take = (f: AskField) => {
      if (f === first && otherOpen) return typed && specs.push({ k: f.k, en: typed, hi: typed, ...(ownWords(slug, f.k) ? { own: true as const } : {}) });
      const v = picks[f.k];
      const o = f.options.find((x) => x[1] === v);
      if (v === NOT_SURE) specs.push({ k: f.k, en: NOT_SURE, hi: NOT_SURE });
      else if (o) specs.push({ k: f.k, en: o[1], hi: o[2] });
    };
    main.forEach(take);
    extra.forEach(take);
    const words = note.trim().replace(/\s+/g, " ");
    if (words) specs.push({ k: "note", en: words, hi: words });
    const real = quantityWords(amount, unit, "en");
    return { slug, brandId, specs, ...(real ? { amount: amount.trim(), unit } : {}) };
  }, [slug, brandId, main, extra, first, picks, otherOpen, typed, note, amount, unit]);

  useEffect(() => {
    setEnquiryContext({ item, categorySlug, town });
  }, [item, categorySlug, town]);
  useEffect(() => () => setEnquiryContext(null), []);

  useEffect(() => {
    if (!restored) return;
    const kept = Object.fromEntries(item.specs.filter((s) => s.k !== "note").map((s) => [s.k, s.en]));
    saveChoices(slug, { brandId, picks: kept, own: item.specs.find((s) => s.own)?.k, note, amount, unit, editing });
  }, [restored, slug, brandId, item, note, amount, unit, editing]);

  // While these buttons are on screen the phone bar steps aside: one way to ask at a time.
  const acts = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = acts.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setBarYields(e.isIntersecting));
    io.observe(el);
    return () => {
      io.disconnect();
      setBarYields(false);
    };
  }, []);

  /** Every change goes through here: answers that no longer go with the new one are cleared, and the card says so. */
  const change = (brand: EnquiryBrand | null, wanted: Partial<Record<SpecKey, string>>, k?: SpecKey) => {
    const next = settle(slug, brand, wanted);
    setPicks(next);
    setCleared((Object.keys(wanted) as SpecKey[]).filter((x) => x !== k && wanted[x] && wanted[x] !== NOT_SURE && !next[x]));
  };
  const pick = (k: SpecKey, v: string | undefined) => {
    change(brandId, { ...picks, [k]: v }, k);
    if (v) trackEvent("specification_select", { item_id: slug, spec_name: k, spec_value: v === NOT_SURE ? "not sure" : v });
  };
  const show = (o: AskField["options"][number]) => (hi ? o[2] : o[0]);
  const chosen = item.specs.length + (item.brandId ? 1 : 0) + (item.amount ? 1 : 0);
  const message = enquiryMessage([item], lang, { town });
  const noteField = (
    <div>
      <label htmlFor="ask-note">{main.length ? t("Anything else we should know?", "और कुछ बताना है?") : t("Size or details", "साइज़ या जानकारी")}</label>
      <input
        id="ask-note"
        className="fld"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        maxLength={80}
        autoComplete="off"
        placeholder={main.length ? t("e.g. for a farm boundary", "जैसे खेत की बाउंड्री के लिए") : t("Leave empty if you are not sure", "पक्का न हो तो खाली छोड़ दीजिए")}
      />
    </div>
  );

  return (
    <div className="card-b">
      {brandVariants && brandVariants.length > 0 && (
        <ProductBrandSelector
          variants={brandVariants}
          selectedBrandId={brandId}
          onSelect={(b) => {
            onBrand(b);
            change(b, picks);
            if (b) trackEvent("specification_select", { item_id: slug, spec_name: "brand", spec_value: b });
          }}
          L={L}
        />
      )}

      {main.map((f) => {
        const lead = f === first;
        const value = lead && otherOpen ? undefined : picks[f.k];
        const choose = (v: string) => {
          if (lead) setOtherOpen(false);
          pick(f.k, value === v ? undefined : v);
        };
        return (
          <fieldset key={f.k}>
            <legend>{SPEC_LABELS[f.k][i]}</legend>
            <div className="picks">
              {f.options.map((o) => (
                <button key={o[1]} type="button" className="pick" aria-pressed={value === o[1]} onClick={() => choose(o[1])}>
                  {show(o)}
                </button>
              ))}
              {lead && (
                <button type="button" className="pick" aria-pressed={otherOpen} aria-expanded={otherOpen} aria-controls="other-size" onClick={() => {
                    if (!otherOpen && picks[f.k]) change(brandId, { ...picks, [f.k]: undefined }, f.k);
                    setOtherOpen(!otherOpen);
                  }}>
                  {t("Another", "दूसरा")}
                </button>
              )}
              <button type="button" className="pick" aria-pressed={value === NOT_SURE} onClick={() => choose(NOT_SURE)}>
                {t("Not sure", "पक्का नहीं")}
              </button>
            </div>
            {lead && otherOpen && (
              <input
                id="other-size"
                className="fld"
                value={other}
                onChange={(e) => setOther(e.target.value)}
                maxLength={60}
                autoFocus={!other}
                autoComplete="off"
                aria-label={`${SPEC_LABELS[f.k][i]}: ${t("write what you need", "जो चाहिए वह लिखिए")}`}
                placeholder={t("Write what you need", "जो चाहिए वह लिखिए")}
              />
            )}
          </fieldset>
        );
      })}
      {main.length === 0 && noteField}
      <p className={cleared.length ? "pick-note" : "sr-only"} role="status">
        {cleared.length > 0 &&
          t(`Cleared, because it does not go with your new choice: ${cleared.map((k) => SPEC_LABELS[k][0]).join(", ")}.`, `नई पसंद के साथ मेल नहीं खाता, इसलिए हटाया: ${cleared.map((k) => SPEC_LABELS[k][1]).join(", ")}।`)}
      </p>

      <div>
        <label htmlFor="ask-amount">{t("How much?", "कितना चाहिए?")}</label>
        <div className="qty">
          <input
            id="ask-amount"
            className="fld"
            inputMode="decimal"
            autoComplete="off"
            maxLength={8}
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^\d.,]/g, ""))}
            placeholder={t("e.g. 50", "जैसे 50")}
          />
          {units.length > 1 ? (
            <select className="fld" aria-label={t("Unit", "इकाई")} value={unit} onChange={(e) => setUnit(e.target.value as QtyUnit)}>
              {units.map((u) => (
                <option key={u} value={u}>
                  {hi ? UNIT_WORDS[u].hi : UNIT_WORDS[u].many}
                </option>
              ))}
            </select>
          ) : (
            <span>{hi ? UNIT_WORDS[unit].hi : UNIT_WORDS[unit].many}</span>
          )}
        </div>
      </div>

      <details className="acc ask-more" ref={more}>
        <summary>{t("More details (optional)", "और जानकारी (ज़रूरी नहीं)")}</summary>
        <div>
          {extra.map((f) => (
            <div key={f.k}>
              <label htmlFor={`ask-${f.k}`}>{SPEC_LABELS[f.k][i]}</label>
              <select id={`ask-${f.k}`} className="fld" value={picks[f.k] ?? ""} onChange={(e) => pick(f.k, e.target.value || undefined)}>
                <option value="">{t("Choose if you know", "पता हो तो चुनिए")}</option>
                {f.options.map((o) => (
                  <option key={o[1]} value={o[1]}>
                    {show(o)}
                  </option>
                ))}
                <option value={NOT_SURE}>{t("Not sure", "पक्का नहीं")}</option>
              </select>
            </div>
          ))}
          <div>
            <label htmlFor="ask-town">{t("Delivery location", "डिलीवरी स्थान")}</label>
            <input id="ask-town" className="fld" value={town} onChange={(e) => setTown(e.target.value)} maxLength={80} autoComplete="off" placeholder={t("e.g. Pithampur", "जैसे पीथमपुर")} />
          </div>
          {main.length > 0 && noteField}
        </div>
      </details>

      <div className="card-go">
        <div className="acts" ref={acts}>
          <a
            href={getWhatsAppLink(site.whatsapp, message)}
            onClick={() => trackWhatsAppClick(`product_${slug}`, { item_id: slug, item_brand: brandId ?? undefined })}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-main"
          >
            <MessageCircle className="h-5 w-5 shrink-0" aria-hidden />
            {t("Ask on WhatsApp", "व्हाट्सएप पर पूछें")}
            <span className="sr-only"> {t("(opens in a new tab)", "(नए टैब में खुलेगा)")}</span>
          </a>
          <AddToQuote item={item} source={`product_${slug}`} editing={editing} onDone={() => setEditing(undefined)} />
        </div>
        <details className="msg">
          <summary>{chosen ? t("See the message we have written for you", "आपके लिए लिखा मैसेज देखिए") : t("The message is ready. See it", "मैसेज तैयार है। देखिए")}</summary>
          <p>{message}</p>
        </details>
        <div className="card-call">
          <ShopStatus />
          <span>
            <a href={telHref(site.phone)} onClick={() => trackCallClick(`product_${slug}`, { item_id: slug })} className="link">
              {t("Call", "कॉल करें")} {site.phone.replace("+91 ", "")}
            </a>
            <Link href={quoteHrefFor(item, categorySlug)} className="link">
              {t("Request a call back", "कॉल बैक माँगें")}
            </Link>
          </span>
        </div>
      </div>
    </div>
  );
}
