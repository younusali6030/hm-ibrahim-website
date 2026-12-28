"use client";

import { useEffect, useState, type ReactNode } from "react";
import { getProductMedia, getBrandVariant } from "@/content/productMedia";
import { getBrandById, type BrandId } from "@/content/brands";
import type { Product, Category } from "@/content/products";
import { ProductImageGallery } from "@/components/ProductImageGallery";
import { AskCard } from "@/components/product/AskCard";
import { ProductBrandComparison } from "@/components/product/ProductBrandPicker";
import { buildSheet, isCutToSize, splitSheetRows, trimRepeatedPacking } from "@/components/product/specSheet";
import { trackProductView } from "@/lib/analytics";
import { T, useT, useLang } from "@/lib/i18n";
import type { AskFieldsByBrand } from "@/lib/enquiryFields";
import type { QtyUnit } from "@/lib/askChoices";
import { Prices } from "@/components/ui/Prices";
import "./product.css";

type Props = {
  product: Product;
  category: Category | null;
  /** The approximate rate that may be shown now (lib/prices.ts), written out by the server. */
  rate: { amount: string; unit: string } | null;
  /** The page heading when it says more than the name (content/pageHeadings.ts). */
  heading?: string;
  /** What can be chosen, per brand (lib/enquiryFields.ts), and the units the item is ordered in. */
  fields: AskFieldsByBrand;
  units: QtyUnit[];
  /** The sizes in one line, under the name. */
  range?: string | null;
  /** Shown beside the ask card's buttons: what other buyers say of the shop. */
  proof?: ReactNode;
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
  /** What the same job usually needs, right after the size table and calculator. */
  also?: ReactNode;
};

export function ProductDetailClient({ product, category, rate, heading, fields, units, range, proof, tx = {}, say, crumbs, localNote, answer, sizes: sizeTable, calculator, afterSpecs, also }: Props) {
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

  const [brandId, setBrandId] = useState<BrandId | null>(null);
  const variant = brandId ? getBrandVariant(product, brandId) : null;
  const brandName = brandId ? L(getBrandById(brandId)?.name ?? "") : "";
  const media = getProductMedia(product, category, brandId ?? undefined);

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
              {range && (
                <p className="pd-range">
                  {t("Sizes", "साइज़")}: <b>{range}</b>
                </p>
              )}
            </header>

            <div className="surface-light askc" data-product-enquiry>
              {/* The same range is the AggregateOffer in this page's Product schema: keep the two together. */}
              <div className="card-rate" {...(rate ? { "data-indicative-rate": /[(,]/.test(rate.unit) ? "long" : "" } : {})}>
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
                    ? /\d{4}$/.test(rate.unit)
                      ? t("Indicative market rate. Size and quantity decide the final rate.", "बाज़ार का अनुमानित रेट। पक्का रेट साइज़ और मात्रा से तय होता है।")
                      : t("Approximate. Size and quantity decide the final rate.", "अनुमानित। पक्का रेट साइज़ और मात्रा से तय होता है।")
                    : t("It depends on size and quantity.", "रेट साइज़ और मात्रा पर निर्भर है।")}
                </span>
              </div>

              <AskCard slug={product.slug} categorySlug={product.categorySlug} fields={fields} units={units} brandVariants={product.brandVariants} brandId={brandId} onBrand={setBrandId} L={L} />
              {proof}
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
        {also}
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
