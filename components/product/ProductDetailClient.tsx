"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { MessageCircle } from "lucide-react";
import Link from "@/components/LocaleLink";
import { getProductMedia, getBrandVariant } from "@/content/products";
import { getBrandById, type BrandId } from "@/content/brands";
import type { Product, Category } from "@/content/products";
import { site } from "@/content/site";
import { getWhatsAppLink, telHref } from "@/lib/utils";
import { ProductImageGallery } from "@/components/ProductImageGallery";
import { ProductBrandSelector, ProductBrandComparison } from "@/components/product/ProductBrandPicker";
import { buildSheet, isCutToSize, sheetKind, splitSheetRows, trimRepeatedPacking } from "@/components/product/specSheet";
import { ShopStatus } from "@/components/visit/VisitUs";
import { trackProductView, trackCallClick, trackWhatsAppClick } from "@/lib/analytics";
import { T, useT, useLang } from "@/lib/i18n";
import { enquiryMessage, quoteHrefFor, type EnquiryContext } from "@/lib/enquiry";
import { setBarYields, setEnquiryContext } from "@/lib/enquiryStore";
import type { RateUnit } from "@/lib/indicativeRate";
import { Prices } from "@/components/ui/Prices";
import { quantityUnits, quantityWords, sizeGroups, sizeWords, SIZE_QUESTION, UNIT_WORDS, type QtyUnit, type SizeKey } from "@/lib/askChoices";
import "./product.css";

type Props = {
  product: Product;
  category: Category | null;
  /** The approximate rate that may be shown now (lib/prices.ts), written out by the server. */
  rate: { amount: string; unit: string } | null;
  /** The page heading when it says more than the name (content/pageHeadings.ts). */
  heading?: string;
  /** What the item is sold by; stays when the rate runs out. */
  soldBy: RateUnit | null;
  /** { english: hindi } for the strings of this product, category and brands. Empty in English. */
  tx?: Record<string, string>;
  /** The counter name, e.g. "Sariya, सरिया". */
  say: string | null;
  crumbs: ReactNode;
  /** Server-rendered pointer to the local-supply page that owns "<product> Indore". */
  localNote?: ReactNode;
  /** What the shop keeps, in which sizes and at about what rate: one sentence above the spec sheet. */
  answer?: string | null;
  /** Weights, coverage and costs per size, first under the spec sheet. */
  sizes?: ReactNode;
  /** Quantity calculator, under the size table. */
  calculator?: ReactNode;
  /** Server-rendered trade reference, last in the section. */
  afterSpecs?: ReactNode;
};

export function ProductDetailClient({ product, category, rate, heading, soldBy, tx = {}, say, crumbs, localNote, answer, sizes: sizeTable, calculator, afterSpecs }: Props) {
  const t = useT();
  const { lang } = useLang();
  const hi = lang === "hi";
  // The page logic runs on the English record (spec labels are matched by pattern); only display is translated.
  const L = (s: string): string => tx[s] ?? s;
  const Lj = (s: string): string => (tx[s] ? tx[s] : s.includes(", ") ? s.split(", ").map(L).join(", ") : s);
  const name = L(product.name);

  useEffect(() => {
    trackProductView(product.slug, product.name, category?.name);
  }, [product.slug, product.name, category?.name]);

  // Nothing is chosen for the visitor: the message carries a brand, size or quantity only once they pick one.
  const [brandId, setBrandId] = useState<BrandId | null>(null);
  const [picks, setPicks] = useState<Partial<Record<SizeKey, string>>>({});
  const [other, setOther] = useState("");
  const [otherOpen, setOtherOpen] = useState(false);
  const kind = sheetKind(product);
  const units = quantityUnits(kind, soldBy);
  const [amount, setAmount] = useState("");
  const [unit, setUnit] = useState<QtyUnit>(units[0]);

  const variant = brandId ? getBrandVariant(product, brandId) : null;
  const brandName = brandId ? L(getBrandById(brandId)?.name ?? "") : "";
  const media = getProductMedia(product, category, brandId ?? undefined);
  const sizes = variant?.sizes ?? product.sizes;
  const groups = sizeGroups(sizes, kind);

  // A size typed by hand replaces the first list; a pick that the chosen brand does not list is dropped.
  const typed = other.trim().slice(0, 60);
  const byHand = groups.length === 0 || otherOpen;
  const live: Partial<Record<SizeKey, string>> = {};
  groups.forEach((g, i) => {
    const v = picks[g.key];
    if (v && g.options.includes(v) && !(i === 0 && byHand)) live[g.key] = v;
  });
  const size = [byHand ? typed : "", sizeWords(live, lang)].filter(Boolean).join(", ");
  const quantity = quantityWords(amount, unit, lang);

  const enquiry = useMemo<EnquiryContext>(
    () => ({ productSlug: product.slug, productName: name, categorySlug: product.categorySlug, brandId, brandName: brandName || null, size, quantity }),
    [product.slug, product.categorySlug, name, brandId, brandName, size, quantity],
  );
  useEffect(() => {
    setEnquiryContext(enquiry);
    return () => setEnquiryContext(null);
  }, [enquiry]);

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

  const useCases = variant?.useCases ?? product.useCases;
  const notes = variant?.notes ?? product.notes;
  // A Tata Wiron variant is already offered by the brand picker; other Tata lines are obtained on request.
  const hasTataVariant = !!product.brandVariants?.some((v) => v.brandId === "tata");
  const tataLine =
    (product.tataOfficial || product.tataAvailable) && !hasTataVariant ? t("Tata product available on request.", "टाटा उत्पाद माँगने पर उपलब्ध।") : null;
  const sheet = buildSheet(
    {
      specs: variant?.specs ?? product.specs,
      sizes: variant?.sizes ?? product.sizes,
      materials: variant?.materials ?? product.materials,
      variants: product.variants,
      useCases,
      notes,
    },
    { slug: product.slug, categorySlug: product.categorySlug },
    variant ? null : tataLine,
  );
  const { known, unknown } = splitSheetRows(sheet.rows);
  const nothingOnFile = known.length === 0 && sheet.extras.length === 0;
  const packShown = sheet.rows.some((r) => r.key === "pack" && r.value);
  // With no brand chosen, a make whose shelf configuration is on file is named first, so the stocked pack is not
  // buried under the maker's wider catalogue range.
  const stocked = variant
    ? []
    : (product.brandVariants ?? []).flatMap((v) => {
        const spec = v.specs?.find((sp) => sp.label === "Stocked configuration");
        const b = getBrandById(v.brandId);
        return spec && b ? [{ key: `stocked-${v.brandId}`, label: `${b.name} stocked`, hi: `${L(b.name)} स्टॉक में`, value: spec.value }] : [];
      });
  const rows = [...stocked, ...known, ...sheet.extras];
  const label = (r: { label: string; hi: string }) => (hi ? (r.hi !== r.label ? r.hi : L(r.label)) : r.label);
  const value = (r: (typeof rows)[number]) =>
    r.key === "availability" ? t("Depends on stock. Confirm at the counter.", "स्टॉक पर निर्भर। काउंटर पर पुष्टि कर लीजिए।") : r.value ? Lj(r.value) : null;
  // Built from translated parts: the joined English sentence is not a dictionary key.
  const alt = product.imageAlt ? L(product.imageAlt) : `${name} – ${L(product.shortDesc)}`;
  const message = enquiryMessage(enquiry, lang);

  return (
    <>
      <section className="surface-dark pd" aria-labelledby="product-heading">
        <div className="page-container">
          {crumbs}
          <div className="pd-top">
            <div className="pd-pic">
              <ProductImageGallery key={`${product.slug}-${brandId ?? "default"}`} media={media} alt={alt} productName={name} productSlug={product.slug} />
            </div>

            <header className="pd-name" data-speakable>
              <h1 id="product-heading">{heading ?? name}</h1>
              {say && (
                <p className="pd-say">
                  {t("Also called", "इसे यह भी कहते हैं:")} <b>{say}</b>
                </p>
              )}
              <p>{L(product.shortDesc)}</p>
            </header>

            <div className="surface-light askc" data-product-enquiry>
              {/* The same range is the AggregateOffer in this page's Product schema: keep the two together. */}
              <div className="card-rate" {...(rate ? { "data-indicative-rate": "" } : {})}>
                {rate ? (
                  <p>
                    <b>{rate.amount}</b> {rate.unit}
                  </p>
                ) : (
                  <p>
                    <b>{t("Ask for the rate", "रेट पूछें")}</b>
                  </p>
                )}
                <span>
                  {rate
                    ? t("Approximate. Size and quantity decide the final rate.", "अनुमानित। पक्का रेट साइज़ और मात्रा से तय होता है।")
                    : t("It depends on size and quantity.", "रेट साइज़ और मात्रा पर निर्भर है।")}
                </span>
              </div>

              <div className="card-b">
                {product.brandVariants && product.brandVariants.length > 0 && (
                  <ProductBrandSelector variants={product.brandVariants} selectedBrandId={brandId} onSelect={setBrandId} L={L} />
                )}

                {groups.map((g, i) => (
                  <fieldset key={g.key}>
                    <legend>{SIZE_QUESTION[g.key][lang]}</legend>
                    <div className="picks">
                      {g.options.map((o) => {
                        const on = live[g.key] === o;
                        return (
                          <button
                            key={o}
                            type="button"
                            className="pick"
                            aria-pressed={on}
                            onClick={() => {
                              if (i === 0) setOtherOpen(false);
                              setPicks((p) => ({ ...p, [g.key]: on ? undefined : o }));
                            }}
                          >
                            {o}
                          </button>
                        );
                      })}
                      {i === 0 && (
                        <button
                          type="button"
                          className="pick"
                          aria-pressed={otherOpen}
                          aria-expanded={otherOpen}
                          aria-controls="other-size"
                          onClick={() => setOtherOpen((v) => !v)}
                        >
                          {t("Another size", "दूसरा साइज़")}
                        </button>
                      )}
                    </div>
                    {i === 0 && otherOpen && (
                      <input
                        id="other-size"
                        className="fld"
                        value={other}
                        onChange={(e) => setOther(e.target.value)}
                        maxLength={60}
                        autoFocus
                        autoComplete="off"
                        aria-label={t("The size you need", "आपको जो साइज़ चाहिए")}
                        placeholder={t("The size you need", "आपको जो साइज़ चाहिए")}
                      />
                    )}
                  </fieldset>
                ))}
                {groups.length === 0 && (
                  <div>
                    <label htmlFor="other-size">{t("Which size?", "कौन सा साइज़?")}</label>
                    <input
                      id="other-size"
                      className="fld"
                      value={other}
                      onChange={(e) => setOther(e.target.value)}
                      maxLength={60}
                      autoComplete="off"
                      placeholder={t("Leave empty if you are not sure", "पक्का न हो तो खाली छोड़ दीजिए")}
                    />
                  </div>
                )}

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

                <div className="card-go">
                  <div className="acts" ref={acts}>
                    <a
                      href={getWhatsAppLink(site.whatsapp, message)}
                      onClick={() => trackWhatsAppClick(`product_${product.slug}`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-main"
                    >
                      <MessageCircle className="h-5 w-5" aria-hidden />
                      <T en="Ask on WhatsApp" hi="व्हाट्सएप पर पूछें" />
                      <span className="sr-only"> {t("(opens in a new tab)", "(नए टैब में खुलेगा)")}</span>
                    </a>
                    <Link href={quoteHrefFor(enquiry)} className="btn">
                      <T en="Request a call back" hi="कॉल बैक माँगें" />
                    </Link>
                  </div>
                  <p className="msg">
                    <span>{t("Your message", "आपका मैसेज")}</span>
                    {message}
                  </p>
                  <div className="card-call">
                    <ShopStatus />
                    <a href={telHref(site.phone)} onClick={() => trackCallClick(`product_${product.slug}`)} className="link">
                      {t("Call", "कॉल करें")} {site.phone.replace("+91 ", "")}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="surface-light pd-specs" aria-labelledby="spec-heading">
        <div className="page-container pd-cols">
          <div>
            <h2 id="spec-heading">
              <T en="Specifications" hi="स्पेसिफ़िकेशन" />
            </h2>
            {answer && (
              <p className="answer">
                <Prices text={answer} />
              </p>
            )}
            {brandName && <p className="pd-for">{brandName}</p>}
            {rows.length > 0 && (
              <dl className="sheet">
                {rows.map((r) => (
                  <div key={r.key}>
                    <dt>{label(r)}</dt>
                    <dd>{value(r)}</dd>
                  </div>
                ))}
              </dl>
            )}
            {(unknown.length > 0 || nothingOnFile) && (
              <p className="pd-gap" data-spec-gap>
                {nothingOnFile && unknown.length === 0 ? (
                  <T
                    en="Size and pack details for this item are confirmed when you ask for the rate. Tell us the size and quantity you need."
                    hi="इस आइटम का साइज़ और पैक रेट पूछते समय पक्का किया जाता है। अपनी ज़रूरत का साइज़ और मात्रा बताइए।"
                  />
                ) : (
                  <>
                    <T en="Confirmed when you ask for the rate: " hi="रेट पूछते समय पक्का किया जाता है: " />
                    {unknown.map(label).join(", ")}.
                  </>
                )}
              </p>
            )}
          </div>

          <div className="pd-side">
            {useCases && useCases.length > 0 && (
              <>
                <h2>
                  <T en="Used for" hi="कहाँ लगता है" />
                </h2>
                <ul>
                  {useCases.map((u) => (
                    <li key={u}>{L(u)}</li>
                  ))}
                </ul>
              </>
            )}
            {isCutToSize(product) && <p>{t("We cut this to size at our Indore counter.", "इंदौर के अपने काउंटर पर हम इसे नाप से काट देते हैं।")}</p>}
            {notes && <p>{trimRepeatedPacking(L(notes), packShown)}</p>}
            {localNote}
          </div>
        </div>

        {sizeTable && <div className="page-container pd-more empty:hidden">{sizeTable}</div>}
        {calculator && <div className="page-container pd-more empty:hidden">{calculator}</div>}
        {(product.brandVariants?.length ?? 0) > 1 && (
          <div className="page-container pd-more">
            <h2>
              <T en="Compare the brands" hi="ब्रांड की तुलना" />
            </h2>
            <ProductBrandComparison variants={product.brandVariants!} selectedBrandId={brandId} L={L} Lj={Lj} />
          </div>
        )}
        {afterSpecs && <div className="page-container pd-more">{afterSpecs}</div>}
      </section>
    </>
  );
}
