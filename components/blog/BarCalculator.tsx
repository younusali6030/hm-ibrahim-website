"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { site } from "@/content/site";
import { useT } from "@/lib/i18n";
import { getWhatsAppLink } from "@/lib/utils";
import { BAR_SIZES, barsWeight, orderWeight, readCount, type BarLength, type BarSize } from "@/lib/barWeight";
import "@/components/calc/calc.css";

const kg = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 1 });

/** Bars of each size in, total weight out. The heading above it is in the guide's own text. */
export function BarCalculator() {
  const t = useT();
  const [length, setLength] = useState<BarLength>("m12");
  const [counts, setCounts] = useState<Partial<Record<BarSize, number>>>({});

  const total = orderWeight(counts, length);
  const picked = BAR_SIZES.filter((s) => counts[s]);
  const long = { m12: t("12 m", "12 मीटर"), ft40: t("40 ft", "40 फ़ुट") };
  const message = [
    t("Hi, I need these TMT bars (sariya):", "नमस्ते, मुझे यह टीएमटी सरिया चाहिए:"),
    ...picked.map((s) => t(`${s} mm: ${counts[s]} bars`, `${s} mm: ${counts[s]} छड़ें`)),
    t(`Bar length ${long[length]}. About ${kg(total)} kg in all. What is today's rate?`, `छड़ की लंबाई ${long[length]}। कुल लगभग ${kg(total)} किलो। आज का रेट क्या है?`),
  ].join("\n");

  return (
    <div className="barcalc surface-dark" data-track="bar_calculator">
      <fieldset>
        <legend>{t("Length of each bar", "एक छड़ की लंबाई")}</legend>
        <div className="barcalc-len">
          {(["m12", "ft40"] as const).map((k) => (
            <button key={k} type="button" aria-pressed={k === length} onClick={() => setLength(k)}>
              {long[k]}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>{t("How many bars of each size?", "हर साइज़ की कितनी छड़ें?")}</legend>
        <div className="barcalc-rows">
          {BAR_SIZES.map((s) => (
            <label key={s}>
              <b>{s} mm</b>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="off"
                maxLength={4}
                placeholder="0"
                aria-label={t(`Number of ${s} mm bars`, `${s} mm की छड़ों की गिनती`)}
                value={counts[s] || ""}
                onChange={(e) => setCounts((c) => ({ ...c, [s]: readCount(e.target.value) }))}
              />
              <span className={counts[s] ? "on" : undefined}>
                {kg(barsWeight(s, length, counts[s] ?? 0))} {t("kg", "किलो")}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="barcalc-sum">
        <p role="status">
          <span>{t("Total weight", "कुल वज़न")}</span>
          <strong className="font-display">
            {kg(total)} {t("kg", "किलो")}
          </strong>
          {total >= 1000 && <span>{t(`${(total / 1000).toFixed(2)} tonnes`, `${(total / 1000).toFixed(2)} टन`)}</span>}
        </p>
        {picked.length > 0 && (
          <div className="barcalc-go">
            <a className="btn btn-main" href={getWhatsAppLink(site.whatsapp, message)} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="h-5 w-5" aria-hidden />
              {t("Ask the rate for this list", "इस लिस्ट का रेट पूछिए")}
              <span className="sr-only"> {t("(opens WhatsApp in a new tab)", "(व्हाट्सएप नए टैब में खुलेगा)")}</span>
            </a>
            <button type="button" className="barcalc-clear" onClick={() => setCounts({})}>
              {t("Clear", "मिटाइए")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
