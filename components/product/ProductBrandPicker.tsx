"use client";

import Image from "next/image";
import { getBrandById } from "@/content/brands";
import type { BrandId } from "@/content/brands";
import type { BrandVariant } from "@/content/products";
import { compareBrands } from "@/components/product/specSheet";
import { T, useLang } from "@/lib/i18n";

type Props = {
  variants: BrandVariant[];
  selectedBrandId: BrandId | null;
  onSelect?: (brandId: BrandId | null) => void;
  className?: string;
  /** Translate a catalog string / a comma list of catalog strings. Identity in English. */
  L?: (s: string) => string;
  Lj?: (s: string) => string;
};

const ASK = "Confirmed at quote";

/** Brand choice inside the ask card. Nothing is chosen until the visitor chooses. */
export function ProductBrandSelector({ variants, selectedBrandId, onSelect, L = (s) => s }: Props) {
  const brands = variants.map((v) => getBrandById(v.brandId)).filter((b): b is NonNullable<typeof b> => !!b);
  if (brands.length === 0) return null;
  const selected = selectedBrandId ? getBrandById(selectedBrandId) : undefined;

  return (
    <fieldset>
      <legend>
        <T en="Which brand?" hi="कौन सा ब्रांड?" />
      </legend>
      <div className="picks">
        {brands.map((brand) => {
          const on = selectedBrandId === brand.id;
          return (
            <button key={brand.id} type="button" className="pick pick-brand" aria-pressed={on} onClick={() => onSelect?.(on ? null : brand.id)}>
              <span>
                <Image src={brand.logo} alt="" fill sizes="64px" />
              </span>
              {L(brand.name)}
            </button>
          );
        })}
      </div>
      {selected && (
        <p className="pick-note" aria-live="polite">
          {L(selected.tagline)}
        </p>
      )}
    </fieldset>
  );
}

/** Side-by-side of what the catalog says for each brand, on normalised fields. Nothing renders for one brand. */
export function ProductBrandComparison({ variants, selectedBrandId, className = "", L = (s) => s, Lj = (s) => s }: Props) {
  const { lang } = useLang();
  const hi = lang === "hi";
  const brands = variants.map((v) => getBrandById(v.brandId)).filter((b): b is NonNullable<typeof b> => !!b);
  if (brands.length < 2) return null;
  const rows = compareBrands(variants);
  const differing = rows.filter((r) => r.differs);
  const selected = selectedBrandId ? getBrandById(selectedBrandId) : undefined;

  return (
    <div className={`overflow-x-auto ${className}`} tabIndex={0} role="region" aria-label={hi ? "ब्रांड की तुलना" : "Brand comparison"}>
      <table className="w-full min-w-[34rem] border-collapse text-left text-base">
        <caption className="pb-3 text-left text-base text-muted-foreground">
          {differing.length > 0 ? (
            <T
              en={`${differing.length} real difference${differing.length === 1 ? "" : "s"}, marked in orange`}
              hi={`${differing.length} असली फ़र्क़, नारंगी निशान के साथ`}
            />
          ) : (
            <T
              en="The catalog lists the same spec for each brand. Ask at the counter which is on the shelf."
              hi="कैटलॉग में हर ब्रांड का स्पेक एक है। काउंटर पर पूछिए कौन सा माल शेल्फ़ पर है।"
            />
          )}
        </caption>
        <thead>
          <tr className="border-y border-border">
            <th scope="col" className="py-2 pr-3">
              <span className="sr-only">{hi ? "स्पेक" : "Spec"}</span>
            </th>
            {brands.map((b) => (
              <th
                key={b.id}
                scope="col"
                className={"px-2 py-2 text-lg font-bold text-foreground " + (b.id === selected?.id ? "underline decoration-primary decoration-[3px] underline-offset-4" : "")}
              >
                {L(b.name)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label} className="border-b border-border align-top">
              <th scope="row" className="py-3 pr-3 font-normal text-muted-foreground">
                {r.differs && <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-primary align-middle" aria-hidden="true" />}
                {hi ? r.hi ?? L(r.label) : r.label}
                {r.differs && <span className="sr-only"> {hi ? "(ब्रांड के बीच अलग)" : "(differs between brands)"}</span>}
              </th>
              {r.values.map((v, i) => (
                <td key={i} className={"px-2 py-3 " + (v ? "text-foreground" : "text-muted-foreground")}>
                  {v ? Lj(v) : hi ? "रेट के समय पक्का" : ASK}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
