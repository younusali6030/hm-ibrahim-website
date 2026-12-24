"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MessageCircle, Paperclip, Phone, X } from "lucide-react";
import Link from "@/components/LocaleLink";
import { categories, getProductBySlug, getCategoryBySlug, getProductImages } from "@/content/products";
import { getBrandById, type BrandId } from "@/content/brands";
import { site } from "@/content/site";
import { baseUrl } from "@/lib/site";
import { stockedBrands } from "@/content/stockedBrands";
import { submitQuote } from "./actions";
import { trackQuoteRequest, trackContactSubmit, trackWhatsAppClick, trackCallClick } from "@/lib/analytics";
import { getWhatsAppLink, telHref } from "@/lib/utils";
import { T, useT, useLang } from "@/lib/i18n";
import { localePath } from "@/lib/locale";
import { ATTACHMENT_ACCEPT, ATTACHMENT_MAX_BYTES, sniffAttachment, validateQuoteFields } from "@/lib/quoteValidation";
import { readLanding } from "@/lib/attribution";
import { rateText } from "@/lib/rateText";

export const QUOTE_STORAGE_KEY = "hmQuoteSuccess";
const DRAFT_KEY = "hmQuoteDraft";
/** An unsent draft older than this is dropped, so a shared phone does not keep someone's number for ever. */
const DRAFT_MAX_AGE_MS = 24 * 60 * 60 * 1000;

type FieldKey = "name" | "phone" | "email" | "items";
type FieldErrors = Partial<Record<FieldKey, string>>;

/** Resolve brand= to a display name: our own brands by id (old "boarder" id included), or a stocked brand by name. */
function resolveBrand(raw: string): { key: string; name: string; id?: BrandId } | null {
  const clean = raw.replace(/[\u0000-\u001f]/g, "").trim().slice(0, 60);
  if (!clean) return null;
  // Exact stocked-brand names win, so the stocked "Tata" (steel) is not mistaken for our "tata" (Tata Wiron) id.
  const exact = stockedBrands.find((b) => b.name === clean);
  if (exact) return { key: exact.name, name: exact.name };
  const id = (clean.toLowerCase() === "boarder" ? "border" : clean.toLowerCase()) as BrandId;
  const own = getBrandById(id);
  if (own) return { key: own.id, name: own.name, id: own.id };
  const stocked = stockedBrands.find((b) => b.name.toLowerCase() === clean.toLowerCase());
  return stocked ? { key: stocked.name, name: stocked.name } : null;
}

function deliveryLabel(key: string, hi: boolean): string {
  const en: Record<string, string> = { pickup: "I will collect from Siyaganj", delivery: "Delivery needed", flexible: "Either is fine" };
  const hin: Record<string, string> = { pickup: "सियागंज से खुद ले जाऊँगा", delivery: "डिलीवरी चाहिए", flexible: "कुछ भी चलेगा" };
  return (hi ? hin : en)[key] ?? key;
}

function buildQuoteMessage(v: Record<string, string>, categoryName: string, reference?: string, brandName?: string, hi = false): string {
  return [
    hi
      ? `कोटेशन अनुरोध${reference ? ` ${reference}` : ""}, ${new URL(baseUrl).hostname} से`
      : `Quote request${reference ? ` ${reference}` : ""} from ${new URL(baseUrl).hostname}`,
    ...(brandName ? [hi ? `ब्रांड: ${brandName}` : `Brand: ${brandName}`] : []),
    "",
    v.name && (hi ? `नाम: ${v.name}` : `Name: ${v.name}`),
    v.phone && (hi ? `फ़ोन: ${v.phone}` : `Phone: ${v.phone}`),
    v.email && (hi ? `ईमेल: ${v.email}` : `Email: ${v.email}`),
    categoryName && (hi ? `श्रेणी: ${categoryName}` : `Category: ${categoryName}`),
    v.items && (hi ? `माल: ${v.items}` : `Items: ${v.items}`),
    v.delivery && (hi ? `डिलीवरी / पिकअप: ${deliveryLabel(v.delivery, true)}` : `Delivery or pickup: ${deliveryLabel(v.delivery, false)}`),
    v.deliveryLocation && (hi ? `डिलीवरी की जगह: ${v.deliveryLocation}` : `Delivery location: ${v.deliveryLocation}`),
    v.neededBy && (hi ? `कब तक चाहिए: ${v.neededBy}` : `Needed by: ${v.neededBy}`),
    v.notes && (hi ? `टिप्पणी: ${v.notes}` : `Notes: ${v.notes}`),
  ]
    .filter(Boolean)
    .join("\n");
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="q-err">
      {message}
    </p>
  );
}

/** details: "product=tmt-bars&size=12+mm", read from the address by QuoteFormWrapper. */
export function QuoteForm({ details, tx = {} }: { details: string; tx?: Record<string, string> }) {
  const router = useRouter();
  const asked = new URLSearchParams(details);
  const t = useT();
  const { lang } = useLang();
  const hi = lang === "hi";
  const L = (s: string) => tx[s] ?? s;

  const prefilledCategory = asked.get("category") ?? "";
  const productParam = (asked.get("product") ?? "").slice(0, 120);
  const clean = (key: string) => (asked.get(key) ?? "").replace(/[\u0000-\u001f]/g, "").trim().slice(0, 60);
  // Product links carry the slug; the customer should see the name ("GI Wire", not "gi-wire").
  const product = getProductBySlug(productParam);
  const prefilledProduct = L(product?.name ?? productParam);
  // What was picked on the product page: "12 mm" and "500 kg".
  const prefilledSize = clean("size");
  const prefilledQty = clean("qty") || clean("quantity");
  // location=Dewas (from the Indore regional map) pre-fills the delivery town; the customer can still change it.
  const prefilledLocation = clean("location");
  // Resolves our own brand ids (old "boarder" links included) and stocked-brand names.
  const brand = resolveBrand(asked.get("brand") ?? "");
  const prefilledBrand = brand?.key ?? "";
  const selectedBrand = brand?.id ? getBrandById(brand.id) : null;
  const categoryName = L(categories.find((c) => c.slug === prefilledCategory)?.name ?? "");
  const brandName = brand ? L(brand.name) : "";
  const brandPrefix = brand ? (hi ? `${brandName} ब्रांड: ` : `${brandName} brand: `) : "";
  const subject = prefilledProduct || categoryName;
  const named = brand ? (hi ? `${subject} (${brandName} ब्रांड)` : `${subject} (${brandName} brand)`) : subject;
  const itemsDefault = subject ? [named, prefilledSize, prefilledQty].filter(Boolean).join(", ") : brandPrefix;
  const rate = product ? rateText(product.indicativeRate, lang) : null;
  const photo = product ? getProductImages(product, getCategoryBySlug(product.categorySlug))[0] : undefined;

  const [values, setValues] = useState<Record<string, string>>({
    name: "",
    phone: "",
    email: "",
    items: itemsDefault,
    delivery: "",
    deliveryLocation: prefilledLocation,
    neededBy: "",
    customerType: "",
  });
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const optionalRef = useRef<HTMLDetailsElement>(null);
  // Today, in India, as YYYY-MM-DD: the earliest "needed by" date the picker offers.
  const today = new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
  const [honeypot, setHoneypot] = useState("");
  const submitting = useRef(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [failed, setFailed] = useState(false);

  // What this page was opened for, independent of language. A draft is only merged into the same context.
  const context = [productParam, prefilledCategory, prefilledBrand, prefilledSize, prefilledQty].join("|");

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
      setValues((prev) => ({
        ...prev,
        name: d.name || prev.name,
        phone: d.phone || prev.phone,
        email: d.email || prev.email,
        delivery: prev.delivery || d.delivery || "",
        deliveryLocation: prev.deliveryLocation || d.deliveryLocation || "",
        customerType: prev.customerType || d.customerType || "",
        items: !prev.items || (edited && sameContext) ? d.items || prev.items : prev.items,
      }));
    } catch {
      /* storage unavailable: the form still works */
    }
  }, [context]);

  useEffect(() => {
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

  /** What we actually send as the list: a brand-only prefill ("CM brand: ") is not a list. */
  const cleanItems = () => {
    const raw = values.items.trim();
    return brandPrefix && raw === brandPrefix.trim() ? "" : raw;
  };
  const sendValues = () => ({ ...values, items: cleanItems() });
  const waMessage = buildQuoteMessage(sendValues(), categoryName, undefined, brand ? brandName : undefined, hi);

  const msg: Record<FieldKey, string> = {
    name: t("Please enter your name.", "कृपया अपना नाम लिखिए।"),
    phone: t("Enter a 10-digit mobile number, like 98260 53563.", "10 अंकों का मोबाइल नंबर लिखिए, जैसे 98260 53563।"),
    email: t("That email looks incomplete.", "यह ईमेल अधूरा लग रहा है।"),
    items: t("Please tell us what you need, or leave it and call us.", "कृपया बताइए आपको क्या चाहिए, या खाली छोड़कर हमें कॉल कीजिए।"),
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
    const bad = validateQuoteFields({ name: values.name, phone: values.phone, email: values.email });
    (Object.keys(bad) as FieldKey[]).forEach((k) => (local[k] = msg[k]));
    if (Object.keys(local).length) {
      setFieldErrors(local);
      setError(t("Please check the highlighted fields.", "कृपया लाल निशान वाले खाने देख लीजिए।"));
      focusField(Object.keys(local)[0]);
      return;
    }
    setFieldErrors({});

    const sv = sendValues();
    const fd = new FormData();
    Object.entries(sv).forEach(([k, v]) => fd.set(k, v));
    if (brand && !sv.items.toLowerCase().includes(brandName.toLowerCase())) {
      fd.set("notes", `Brand enquired: ${brand.name}`);
    }
    fd.set("category", prefilledCategory);
    fd.set("website", honeypot);
    const landing = readLanding();
    if (landing) {
      fd.set("landing", landing.path);
      fd.set("source", landing.source);
    }
    if (file) fd.set("attachment", file);
    // The server looks the product up by slug (catalogue email); the visible name is already in the list.
    if (productParam) fd.set("product", productParam);
    if (prefilledBrand) fd.set("brand", prefilledBrand);

    submitting.current = true;
    setLoading(true);
    let navigating = false;
    try {
      const res = await submitQuote(fd);
      if (res.success) {
        const lead = {
          landing: landing?.path,
          channel: landing?.source,
          product: productParam || undefined,
          category: prefilledCategory || undefined,
          delivery: values.delivery || undefined,
          hasAttachment: !!file,
        };
        if (sv.items) trackQuoteRequest("quote_form", lead);
        else trackContactSubmit("quote_form", lead);
        try {
          sessionStorage.setItem(
            QUOTE_STORAGE_KEY,
            JSON.stringify({
              reference: res.reference,
              catalogSent: res.catalogSent,
              name: values.name,
              message: buildQuoteMessage(sv, categoryName, res.reference, brand ? brandName : undefined, hi),
            })
          );
          localStorage.removeItem(DRAFT_KEY);
        } catch {
          /* ignore */
        }
        // Stay locked while the success page loads: a second tap must not send a second request.
        navigating = true;
        router.push(localePath(lang, "/contact/success"));
        return;
      }
      if (res.code === "invalid" && res.fieldErrors) {
        const fe: FieldErrors = {};
        (Object.keys(res.fieldErrors) as FieldKey[]).forEach((k) => {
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
      setError(
        t(
          "Your connection dropped before we could confirm. Your details are still here.",
          "कनेक्शन टूट गया, पक्का नहीं हो पाया। आपकी जानकारी यहीं रखी है।"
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

  const describe = (...ids: (string | false | undefined)[]) => ids.filter(Boolean).join(" ") || undefined;
  const dropFile = () => {
    setFile(null);
    if (fileInput.current) fileInput.current.value = "";
  };

  return (
    <form onSubmit={handleSubmit} noValidate data-track="quote_form" className="q-form" aria-describedby={error ? "quote-error" : undefined} aria-busy={loading}>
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

      {(product || brand) && (
        <div className="q-item">
          {photo ? (
            <span className="q-pic">
              <Image src={photo} alt="" fill sizes="112px" />
            </span>
          ) : selectedBrand ? (
            <span className="q-pic q-logo">
              <Image src={selectedBrand.logo} alt="" fill sizes="112px" />
            </span>
          ) : null}
          <div>
            <b>{product ? L(product.name) : brandName}</b>
            {product && (brand || prefilledSize || prefilledQty) && <span>{[brandName, prefilledSize, prefilledQty].filter(Boolean).join(", ")}</span>}
            {rate && (
              <span>
                <strong>{rate.amount}</strong> {rate.unit}, {t("approximate", "अनुमानित")}
              </span>
            )}
          </div>
          <Link href={product ? `/products/${product.slug}` : "/products"} className="link">
            {t("Change", "बदलें")}
          </Link>
        </div>
      )}

      <div>
        <label htmlFor="items">
          <T en="What do you need?" hi="आपको क्या चाहिए?" />
        </label>
        <p id="items-hint">
          <T en="Item, size and quantity. Leave it empty if you would rather talk." hi="सामान, साइज़ और मात्रा। सीधे बात करनी हो तो खाली छोड़ दीजिए।" />
        </p>
        <textarea
          id="items"
          name="items"
          rows={3}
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
            <span aria-hidden="true">+91</span>
            <input
              id="phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              value={values.phone}
              onChange={set("phone")}
              className="fld"
              aria-required="true"
              aria-invalid={!!fieldErrors.phone}
              aria-describedby={describe("phone-hint", fieldErrors.phone && "phone-error")}
            />
          </div>
          <FieldError id="phone-error" message={fieldErrors.phone} />
        </div>
      </div>

      <details ref={optionalRef} className="acc" data-optional-details>
        <summary>
          <span>
            <T en="Delivery, date or email (optional)" hi="डिलीवरी, तारीख़ या ईमेल (ज़रूरी नहीं)" />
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
              <label htmlFor="deliveryLocation">
                <T en="Delivery town or site" hi="डिलीवरी का शहर या साइट" />
              </label>
              <input
                id="deliveryLocation"
                name="deliveryLocation"
                value={values.deliveryLocation}
                onChange={set("deliveryLocation")}
                placeholder={t("e.g. Pithampur, Sector 3", "जैसे पीथमपुर, सेक्टर 3")}
                className="fld"
                autoComplete="off"
                maxLength={160}
              />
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
                <option value="retail">{t("Retail (for my own use)", "रिटेल (अपने इस्तेमाल के लिए)")}</option>
                <option value="wholesale">{t("Wholesale or dealer", "थोक या डीलर")}</option>
                <option value="contractor">{t("Contractor or builder", "ठेकेदार या बिल्डर")}</option>
                <option value="other">{t("Other", "अन्य")}</option>
              </select>
            </div>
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

      <div className="q-go">
        <button type="submit" aria-disabled={loading} className="btn btn-main">
          {loading ? t("Sending your request…", "आपका अनुरोध भेज रहे हैं…") : failed ? t("Try again", "फिर कोशिश करें") : t("Get my quote", "मेरा कोटेशन भेजें")}
        </button>
        <a href={getWhatsAppLink(site.whatsapp, waMessage)} target="_blank" rel="noopener noreferrer" onClick={() => trackWhatsAppClick("quote_form_whatsapp")} className="btn">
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
