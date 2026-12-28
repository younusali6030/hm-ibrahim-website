"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MessageCircle, Paperclip, Phone, X } from "lucide-react";
import Link from "@/components/LocaleLink";
import { QuoteLines } from "@/components/quote/QuoteLines";
import { ShopProof } from "@/components/trust/ShopProof";
import { site } from "@/content/site";
import { submitQuote } from "./actions";
import { trackCallClick, trackEvent, trackOnce, trackLead, trackWhatsAppClick } from "@/lib/analytics";
import { getWhatsAppLink, telHref } from "@/lib/utils";
import { T, useT, useLang } from "@/lib/i18n";
import { localePath } from "@/lib/locale";
import { enquiryMessage, itemFromDetails, type EnquiryItem } from "@/lib/enquiry";
import { addItem, clearItems, getList, setTown, useQuoteList } from "@/lib/quoteList";
import { ATTACHMENT_ACCEPT, ATTACHMENT_MAX_BYTES, CUSTOMER_TYPES, sniffAttachment, validateQuoteFields, type QuoteFieldKey } from "@/lib/quoteValidation";
import { readFirstTouch, readLanding } from "@/lib/attribution";

export const QUOTE_STORAGE_KEY = "hmQuoteSuccess";
/** What the thank-you page needs to repeat the enquiry on WhatsApp, in either language. */
export type QuoteSent = { reference: string; catalogSent: boolean; name: string; items: EnquiryItem[]; town: string; notes: string };

const DRAFT_KEY = "hmQuoteDraft";
/** An unsent draft older than this is dropped, so a shared phone does not keep someone's number for ever. */
const DRAFT_MAX_AGE_MS = 24 * 60 * 60 * 1000;
const TRY_KEY = "hmQuoteTry";

type FieldErrors = Partial<Record<QuoteFieldKey, string>>;

/** Names the form needs from the catalogue, sent by the page so the catalogue itself stays on the server. */
export type FormNames = {
  /** Category slug → name in the page's language. */
  categories: Record<string, string>;
  /** Our brands (by id) and the brands we stock (by name). label: the name in the page's language. */
  brands: { key: string; en: string; label: string; own?: boolean }[];
};

function deliveryLabel(key: string, hi: boolean): string {
  const en: Record<string, string> = { pickup: "I will collect from Siyaganj", delivery: "Delivery needed", flexible: "Either is fine" };
  const hin: Record<string, string> = { pickup: "सियागंज से खुद ले जाऊँगा", delivery: "डिलीवरी चाहिए", flexible: "कुछ भी चलेगा" };
  return (hi ? hin : en)[key] ?? key;
}

/** Short fingerprint, so a retry can be told from a changed enquiry without keeping what was typed. */
function fingerprint(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return `${h.toString(36)}-${s.length}`;
}
const newId = () => (typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 14)}`);

/** The id of this submission. The same content sent again keeps it, also after a reload, so the shop gets it once. */
function submissionId(content: string): { id: string; repeat: boolean } {
  const print = fingerprint(content);
  try {
    const last = JSON.parse(sessionStorage.getItem(TRY_KEY) ?? "null") as { print?: string; id?: string } | null;
    if (last?.print === print && last.id) return { id: last.id, repeat: true };
    const id = newId();
    sessionStorage.setItem(TRY_KEY, JSON.stringify({ print, id }));
    return { id, repeat: false };
  } catch {
    if (memoryTry?.print === print) return { id: memoryTry.id, repeat: true };
    memoryTry = { print, id: newId() };
    return { id: memoryTry.id, repeat: false };
  }
}
let memoryTry: { print: string; id: string } | null = null;

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="q-err">
      {message}
    </p>
  );
}

/** details: "product=tmt-bars&size=12+mm", read from the address by QuoteFormWrapper. */
export function QuoteForm({ details, names }: { details: string; names: FormNames }) {
  const router = useRouter();
  const t = useT();
  const { lang } = useLang();
  const hi = lang === "hi";
  const { items, town } = useQuoteList();

  const asked = new URLSearchParams(details);
  const clean = (key: string) => (asked.get(key) ?? "").replace(/[\u0000-\u001f]/g, "").trim().slice(0, 60);
  const category = clean("category");
  const categoryName = names.categories[category] ?? "";
  // Our own brands by id (old "boarder" links included) or a stocked brand by name. Exact names win, so the stocked
  // "Tata" (steel) is not mistaken for our "tata" (Tata Wiron) id.
  const rawBrand = clean("brand");
  const brandId = rawBrand.toLowerCase() === "boarder" ? "border" : rawBrand.toLowerCase();
  const brand = names.brands.find((b) => !b.own && b.key === rawBrand) ?? names.brands.find((b) => b.key.toLowerCase() === brandId);
  // A product goes on the list below. A range, a brand or a wholesale request has no size yet, so it opens as text.
  const forProduct = !!itemFromDetails(asked);
  const brandPrefix = brand ? (hi ? `${brand.label} ब्रांड: ` : `${brand.label} brand: `) : "";
  const range = categoryName && brand ? `${categoryName} (${hi ? `${brand.label} ब्रांड` : `${brand.label} brand`})` : categoryName;
  const bulk = clean("need") === "wholesale" ? t("Wholesale rate for a bulk order", "थोक माल का रेट चाहिए") : "";
  const itemsDefault = [forProduct ? "" : range || brandPrefix.trim(), bulk].filter(Boolean).join(range || !brandPrefix || forProduct ? ". " : " ");

  const [values, setValues] = useState<Record<string, string>>({
    name: "",
    phone: "",
    email: "",
    items: itemsDefault,
    delivery: "",
    neededBy: "",
    customerType: "",
    pin: "",
    business: "",
  });

  // The product the link names joins the list, unless it is already there with its full choice (a link followed on this
  // site puts it there first). Then the details leave the address: a reload must not bring back what was removed.
  useEffect(() => {
    const q = new URLSearchParams(details);
    const item = itemFromDetails(q);
    if (item && !getList().items.some((i) => i.slug === item.slug)) {
      const make = brand && !brand.own ? [{ k: "make" as const, en: brand.en, hi: brand.label }] : [];
      addItem({ ...item, specs: [...make, ...item.specs] }, "quote_link");
    }
    const place = (q.get("location") ?? "").trim();
    if (place) setTown(place);
    if (item) window.history.replaceState(null, "", window.location.pathname);
    // Once per link: the wrapper gives every link its own form.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [details]);

  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const optionalRef = useRef<HTMLDetailsElement>(null);
  // Today, in India, as YYYY-MM-DD: the earliest "needed by" date the picker offers.
  const today = new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
  const [honeypot, setHoneypot] = useState("");
  const submitting = useRef(false);
  const sentAlready = useRef(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [failed, setFailed] = useState(false);

  // What this page was opened for, independent of language. A draft is only merged into the same context.
  const context = [category, brand?.key ?? "", bulk ? "wholesale" : ""].join("|");

  // Restore an unsent draft, so a dropped network or a language switch never costs the customer their typing.
  // The list is restored only if the customer edited it: an untouched prefill is rebuilt in the current language.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const d = JSON.parse(raw) as Record<string, string> & { ts?: number };
      if (typeof d.ts === "number" && Date.now() - d.ts > DRAFT_MAX_AGE_MS) {
        localStorage.removeItem(DRAFT_KEY);
        return;
      }
      const edited = !!d.items && d.items !== d.defaultItems;
      const sameContext = d.context === context;
      if (d.deliveryLocation && !getList().town) setTown(d.deliveryLocation);
      setValues((prev) => ({
        ...prev,
        name: d.name || prev.name,
        phone: d.phone || prev.phone,
        email: d.email || prev.email,
        delivery: prev.delivery || d.delivery || "",
        pin: prev.pin || d.pin || "",
        business: prev.business || d.business || "",
        customerType: prev.customerType || d.customerType || "",
        items: !prev.items || (edited && sameContext) ? d.items || prev.items : prev.items,
      }));
    } catch {
      /* storage unavailable: the form still works */
    }
  }, [context]);

  useEffect(() => {
    if (sentAlready.current) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...values, defaultItems: itemsDefault, context, ts: Date.now() }));
    } catch {
      /* ignore */
    }
  }, [values, itemsDefault, context]);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setValues((v) => ({ ...v, [k]: e.target.value }));

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    setFileError(null);
    if (!f) {
      setFile(null);
      return;
    }
    // Same rules as the server: small, and a real photo or PDF. Say so here instead of silently dropping it there.
    let problem: string | null = null;
    if (f.size > ATTACHMENT_MAX_BYTES) {
      problem = t("That file is over 3 MB. Please choose a smaller photo or PDF, or send it on WhatsApp.", "यह फ़ाइल 3 MB से बड़ी है। छोटी फ़ोटो या PDF चुनिए, या व्हाट्सएप पर भेज दीजिए।");
    } else if (!sniffAttachment(new Uint8Array(await f.slice(0, 16).arrayBuffer()))) {
      problem = t("Please attach a JPG, PNG, WebP or PDF file.", "कृपया JPG, PNG, WebP या PDF फ़ाइल लगाइए।");
    }
    if (problem) {
      setFile(null);
      setFileError(problem);
      if (fileInput.current) fileInput.current.value = "";
      return;
    }
    setFile(f);
  }

  /** The typed part. A prefill the visitor did not finish ("CM brand:") still says which brand they asked about. */
  const typed = values.items.trim();
  const notes = [
    typed,
    values.delivery && deliveryLabel(values.delivery, hi),
    values.neededBy && `${t("Needed by", "कब तक चाहिए")}: ${values.neededBy}`,
  ]
    .filter(Boolean)
    .join("\n");
  const place = [town.trim(), values.pin.trim()].filter(Boolean).join(", ");
  const waMessage = enquiryMessage(items, lang, { town: place, notes });

  const msg: Record<QuoteFieldKey, string> = {
    name: t("Please enter your name.", "कृपया अपना नाम लिखिए।"),
    phone: t("Enter a 10-digit mobile number, like 98260 53563. For a number outside India, start with + and the country code.", "10 अंकों का मोबाइल नंबर लिखिए, जैसे 98260 53563। भारत से बाहर का नंबर हो तो + और देश के कोड से शुरू कीजिए।"),
    email: t("That email looks incomplete.", "यह ईमेल अधूरा लग रहा है।"),
    items: t("Please tell us what you need, or leave it and call us.", "कृपया बताइए आपको क्या चाहिए, या खाली छोड़कर हमें कॉल कीजिए।"),
    pin: t("A PIN code has six digits, like 452007.", "पिन कोड में 6 अंक होते हैं, जैसे 452007।"),
  };

  function focusField(id: string) {
    const el = document.getElementById(id);
    // Optional fields live in a collapsed section: open it so the error is visible.
    if (el && optionalRef.current?.contains(el)) optionalRef.current.open = true;
    el?.focus();
    el?.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting.current || honeypot) return;
    setError(null);
    setFailed(false);

    // Check on the phone first: no network round trip for a typo.
    const local: FieldErrors = {};
    const bad = validateQuoteFields({ name: values.name, phone: values.phone, email: values.email, pin: values.pin });
    (Object.keys(bad) as QuoteFieldKey[]).forEach((k) => (local[k] = msg[k]));
    if (Object.keys(local).length) {
      trackEvent("quote_error", { source: "quote_form", error_type: "invalid" });
      setFieldErrors(local);
      setError(t("Please check the highlighted fields.", "कृपया लाल निशान वाले खाने देख लीजिए।"));
      focusField(Object.keys(local)[0]);
      return;
    }
    setFieldErrors({});

    const list = items.map(({ id: _id, ...item }) => item);
    const fd = new FormData();
    Object.entries(values).forEach(([k, v]) => fd.set(k, v));
    fd.set("list", JSON.stringify(list));
    fd.set("deliveryLocation", town);
    fd.set("category", category);
    fd.set("website", honeypot);
    fd.set("language", lang);
    const landing = readLanding();
    const first = readFirstTouch();
    if (landing) {
      fd.set("landing", landing.path);
      fd.set("source", landing.source);
      fd.set("channel", landing.channel);
      fd.set("utmSource", landing.utmSource ?? "");
      fd.set("utmMedium", landing.utmMedium ?? "");
      fd.set("utmCampaign", landing.utmCampaign ?? "");
    }
    if (first) {
      fd.set("firstChannel", first.channel);
      fd.set("firstLanding", first.path);
    }
    const { id, repeat } = submissionId(JSON.stringify([values, list, town, file && [file.name, file.size]]));
    fd.set("submission", id);
    if (repeat) fd.set("repeat", "1");
    if (file) fd.set("attachment", file);

    submitting.current = true;
    setLoading(true);
    trackEvent("quote_submit_attempt", { source: "quote_form", item_count: list.length, has_attachment: !!file });
    let navigating = false;
    try {
      const res = await submitQuote(fd);
      if (res.success) {
        trackLead(list.length || typed ? "quote" : "call_back", "quote_form", res.reference, {
          landing: landing?.path,
          channel: landing?.channel,
          firstChannel: first?.channel,
          campaign: landing?.utmCampaign,
          campaignSource: landing?.utmSource,
          campaignMedium: landing?.utmMedium,
          product: list[0]?.slug,
          category: category || undefined,
          delivery: values.delivery || undefined,
          customerType: values.customerType || undefined,
          itemCount: list.length,
          hasAttachment: !!file,
        });
        try {
          const sent: QuoteSent = { reference: res.reference, catalogSent: res.catalogSent, name: values.name, items: list, town: place, notes };
          sessionStorage.setItem(QUOTE_STORAGE_KEY, JSON.stringify(sent));
          sessionStorage.removeItem(TRY_KEY);
          localStorage.removeItem(DRAFT_KEY);
        } catch {
          /* ignore */
        }
        sentAlready.current = true;
        clearItems();
        // Stay locked while the success page loads: a second tap must not send a second request.
        navigating = true;
        router.push(localePath(lang, "/contact/success"));
        return;
      }
      trackEvent("quote_error", { source: "quote_form", error_type: res.code ?? "not_saved" });
      if (res.code === "invalid" && res.fieldErrors) {
        const fe: FieldErrors = {};
        (Object.keys(res.fieldErrors) as QuoteFieldKey[]).forEach((k) => {
          fe[k] = msg[k] || res.fieldErrors?.[k];
        });
        setFieldErrors(fe);
        setError(t("Please check the highlighted fields.", "कृपया लाल निशान वाले खाने देख लीजिए।"));
        const first = Object.keys(fe)[0];
        if (first) focusField(first);
      } else if (res.code === "rate_limited") {
        setError(
          t(
            "Too many requests from this connection. Please call or WhatsApp us, or try again in a few minutes.",
            "इस कनेक्शन से बहुत सारे अनुरोध आ गए। कृपया कॉल या व्हाट्सएप करें, या कुछ मिनट बाद फिर कोशिश करें।"
          )
        );
        setFailed(true);
      } else {
        setError(
          t(
            "We could not register your request just now. Please call us or send it on WhatsApp, it takes a minute.",
            "अभी आपका अनुरोध दर्ज नहीं हो पाया। कृपया कॉल करें या व्हाट्सएप पर भेज दें, एक मिनट लगेगा।"
          )
        );
        setFailed(true);
      }
    } catch {
      trackEvent("quote_error", { source: "quote_form", error_type: "connection" });
      setError(
        t(
          "Your connection dropped before we could confirm. Your details are still here. Try again: we will not count it twice.",
          "कनेक्शन टूट गया, पक्का नहीं हो पाया। आपकी जानकारी यहीं रखी है। फिर कोशिश कीजिए, अनुरोध दो बार नहीं गिना जाएगा।"
        )
      );
      setFailed(true);
    } finally {
      if (!navigating) {
        submitting.current = false;
        setLoading(false);
      }
    }
  }

  // A number typed with its own country code shows it; +91 beside it would be wrong.
  const abroad = /^\s*(\+|00)/.test(values.phone);
  const describe = (...ids: (string | false | undefined)[]) => ids.filter(Boolean).join(" ") || undefined;
  const dropFile = () => {
    setFile(null);
    if (fileInput.current) fileInput.current.value = "";
  };

  return (
    <form
      onSubmit={handleSubmit}
      // A list started on a product page has already counted as a start.
      onInput={() => !getList().items.length && trackOnce("quote-form", "quote_start", { source: "quote_form" })}
      noValidate
      data-track="quote_form" className="q-form" aria-describedby={error ? "quote-error" : undefined} aria-busy={loading}>
      <input
        type="text"
        name="website"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        className="absolute -left-[9999px]"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
      />

      <section aria-labelledby="q-list-head">
        <h2 id="q-list-head" className="q-h">
          {items.length > 0 ? t("Your list", "आपकी लिस्ट") : t("What do you need?", "आपको क्या चाहिए?")}
        </h2>
        {items.length > 0 && <QuoteLines items={items} source="quote_form" />}
        <Link href="/products" className="link">
          {items.length > 0 ? t("Add more products", "और उत्पाद जोड़ें") : t("Choose from our products", "हमारे उत्पादों में से चुनिए")}
        </Link>
      </section>

      <div>
        <label htmlFor="items">
          {items.length > 0 ? <T en="Anything else? (optional)" hi="और कुछ? (ज़रूरी नहीं)" /> : <T en="Or write your list" hi="या अपनी लिस्ट लिखिए" />}
        </label>
        <p id="items-hint">
          {items.length > 0 ? (
            <T en="Other items, or what the material is for." hi="और सामान, या माल किस काम के लिए है।" />
          ) : (
            <T en="Item, size and quantity. Leave it empty if you would rather talk." hi="सामान, साइज़ और मात्रा। सीधे बात करनी हो तो खाली छोड़ दीजिए।" />
          )}
        </p>
        <textarea
          id="items"
          name="items"
          rows={3}
          maxLength={2000}
          value={values.items}
          onChange={set("items")}
          placeholder={t("e.g. Welded wire mesh 4x4, 2.5 mm, 5 rolls. Binding wire 20 kg.", "जैसे: वेल्डेड जाली 4x4, 2.5 mm, 5 रोल। बाइंडिंग तार 20 kg।")}
          className="fld"
          aria-describedby={describe("items-hint", fieldErrors.items && "items-error")}
        />
        <FieldError id="items-error" message={fieldErrors.items} />
        <div className="q-file">
          <input
            ref={fileInput}
            id="attachment"
            name="attachmentPicker"
            type="file"
            accept={ATTACHMENT_ACCEPT}
            onChange={onFile}
            aria-describedby={describe("attachment-hint", !!fileError && "attachment-error")}
            aria-invalid={!!fileError}
            className="sr-only"
          />
          <label htmlFor="attachment">
            <Paperclip className="h-5 w-5" aria-hidden />
            {file ? file.name : t("Add a photo of your list or sample", "लिस्ट या सैंपल की फ़ोटो जोड़ें")}
          </label>
          {file && (
            <button type="button" onClick={dropFile} aria-label={t("Remove the file", "फ़ाइल हटाएँ")}>
              <X className="h-5 w-5" aria-hidden />
            </button>
          )}
        </div>
        <p id="attachment-hint">
          <T en="One JPG, PNG, WebP or PDF, up to 3 MB." hi="एक JPG, PNG, WebP या PDF, 3 MB तक।" />
        </p>
        <FieldError id="attachment-error" message={fileError ?? undefined} />
      </div>

      <div className="q-two">
        <div>
          <label htmlFor="name">
            <T en="Your name" hi="आपका नाम" />
          </label>
          <input
            id="name"
            name="name"
            value={values.name}
            onChange={set("name")}
            maxLength={100}
            autoComplete="name"
            enterKeyHint="next"
            className="fld"
            aria-required="true"
            aria-invalid={!!fieldErrors.name}
            aria-describedby={describe(fieldErrors.name && "name-error")}
          />
          <FieldError id="name-error" message={fieldErrors.name} />
        </div>
        <div>
          <label htmlFor="phone">
            <T en="Mobile number" hi="मोबाइल नंबर" />
          </label>
          <div className="q-phone">
            {!abroad && <span aria-hidden="true">+91</span>}
            <input
              id="phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={24}
              value={values.phone}
              onChange={set("phone")}
              className={abroad ? "fld q-abroad" : "fld"}
              aria-required="true"
              aria-invalid={!!fieldErrors.phone}
              aria-describedby={describe("phone-hint", fieldErrors.phone && "phone-error")}
            />
          </div>
          <FieldError id="phone-error" message={fieldErrors.phone} />
        </div>
      </div>

      <div>
        <label htmlFor="deliveryLocation">
          <T en="City or delivery location" hi="शहर या डिलीवरी की जगह" />
        </label>
        <input
          id="deliveryLocation"
          name="deliveryLocation"
          value={town}
          onChange={(e) => setTown(e.target.value)}
          placeholder={t("e.g. Pithampur, Sector 3", "जैसे पीथमपुर, सेक्टर 3")}
          className="fld"
          autoComplete="off"
          maxLength={80}
        />
      </div>

      <details ref={optionalRef} className="acc" data-optional-details>
        <summary>
          <span>
            <T en="Business, date or email (optional)" hi="फ़र्म का नाम, तारीख़ या ईमेल (ज़रूरी नहीं)" />
          </span>
        </summary>
        <div className="q-more">
          <div className="q-two">
            <div>
              <label htmlFor="delivery">
                <T en="Pickup or delivery" hi="पिकअप या डिलीवरी" />
              </label>
              <select id="delivery" name="delivery" value={values.delivery} onChange={(e) => setValues((v) => ({ ...v, delivery: e.target.value }))} className="fld">
                <option value="">{t("Not sure yet", "अभी पक्का नहीं")}</option>
                <option value="pickup">{deliveryLabel("pickup", hi)}</option>
                <option value="delivery">{deliveryLabel("delivery", hi)}</option>
                <option value="flexible">{deliveryLabel("flexible", hi)}</option>
              </select>
            </div>
            <div>
              <label htmlFor="pin">
                <T en="PIN code" hi="पिन कोड" />
              </label>
              <input
                id="pin"
                name="pin"
                inputMode="numeric"
                autoComplete="postal-code"
                maxLength={7}
                value={values.pin}
                onChange={set("pin")}
                placeholder={t("e.g. 454775", "जैसे 454775")}
                className="fld"
                aria-invalid={!!fieldErrors.pin}
                aria-describedby={describe(fieldErrors.pin && "pin-error")}
              />
              <FieldError id="pin-error" message={fieldErrors.pin} />
            </div>
            <div>
              <label htmlFor="neededBy">
                <T en="Needed by" hi="कब तक चाहिए" />
              </label>
              <input id="neededBy" name="neededBy" type="date" min={today} value={values.neededBy} onChange={set("neededBy")} className="fld" />
            </div>
            <div>
              <label htmlFor="customerType">
                <T en="You are buying as" hi="आप किस रूप में खरीद रहे हैं" />
              </label>
              <select
                id="customerType"
                name="customerType"
                value={values.customerType}
                onChange={(e) => setValues((v) => ({ ...v, customerType: e.target.value }))}
                className="fld"
              >
                <option value="">{t("Prefer not to say", "बताना ज़रूरी नहीं")}</option>
                {Object.entries(CUSTOMER_TYPES).map(([k, [en, hin]]) => (
                  <option key={k} value={k}>
                    {hi ? hin : en}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="business">
              <T en="Business name" hi="फ़र्म या दुकान का नाम" />
            </label>
            <input id="business" name="business" value={values.business} onChange={set("business")} maxLength={120} autoComplete="organization" className="fld" />
          </div>
          <div>
            <label htmlFor="email">
              <T en="Email" hi="ईमेल" />
            </label>
            <p id="email-hint">
              <T en="Add it if you want the product catalog by email." hi="प्रोडक्ट कैटलॉग ईमेल पर चाहिए तो डालिए।" />
            </p>
            <input
              id="email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={values.email}
              onChange={set("email")}
              className="fld"
              aria-invalid={!!fieldErrors.email}
              aria-describedby={describe("email-hint", fieldErrors.email && "email-error")}
            />
            <FieldError id="email-error" message={fieldErrors.email} />
          </div>
        </div>
      </details>

      {error && (
        <div id="quote-error" role="alert" className="q-fail">
          <p>{error}</p>
          {failed && (
            <a href={telHref(site.phone)} onClick={() => trackCallClick("quote_fallback")} className="btn">
              <Phone className="h-5 w-5" aria-hidden /> <T en="Call" hi="कॉल करें" /> {site.phone}
            </a>
          )}
        </div>
      )}

      <ShopProof />
      <div className="q-go">
        <button type="submit" aria-disabled={loading} className="btn btn-main">
          {loading ? t("Sending your request…", "आपका अनुरोध भेज रहे हैं…") : failed ? t("Try again", "फिर कोशिश करें") : t("Get my quote", "मेरा कोटेशन भेजें")}
        </button>
        <a href={getWhatsAppLink(site.whatsapp, waMessage)} target="_blank" rel="noopener noreferrer" onClick={() => trackWhatsAppClick("quote_form_whatsapp", { item_count: items.length })} className="btn">
          <MessageCircle className="h-5 w-5" aria-hidden />
          <T en="Send it on WhatsApp" hi="इसे व्हाट्सएप पर भेजें" />
          <span className="sr-only"> {t("(opens in a new tab)", "(नए टैब में खुलेगा)")}</span>
        </a>
        <p className="sr-only" role="status" aria-live="polite">
          {loading ? t("Sending your request", "आपका अनुरोध भेज रहे हैं") : ""}
        </p>
      </div>
      <p id="phone-hint">
        <T
          en="Only your name and mobile are needed. We use the number to call you about this quote, nothing else."
          hi="सिर्फ़ नाम और मोबाइल ज़रूरी है। नंबर इसी कोटेशन पर कॉल करने के लिए है, और किसी काम के लिए नहीं।"
        />
      </p>
    </form>
  );
}
