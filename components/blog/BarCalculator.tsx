"use client";

import { useState } from "react";
import { CalcAsk, estimate } from "@/components/calc/CalcAsk";
import { Card } from "@/components/calc/parts";
import { ResultTools } from "@/components/calc/ResultTools";
import { useT } from "@/lib/i18n";
import { BAR_LENGTHS, BAR_SIZES, barsWeight, orderWeight, readCount, type BarLength, type BarSize } from "@/lib/barWeight";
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
    <Card type="tmt_bar">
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
            <CalcAsk
              type="tmt_bar"
              message={message}
              items={picked.map((s) => ({
                slug: "tmt-bars",
                specs: [
                  { k: "diameter", en: `${s} mm`, hi: `${s} mm` },
                  { k: "length", en: { m12: "12 m", ft40: "40 ft" }[length], hi: { m12: "12 मीटर", ft40: "40 फीट" }[length] },
                  estimate(`about ${kg(barsWeight(s, length, counts[s] ?? 0))} kg`, `लगभग ${kg(barsWeight(s, length, counts[s] ?? 0))} किलो`),
                ],
                amount: String(counts[s]),
                unit: "piece",
              }))}
            />
            <button type="button" className="barcalc-clear" onClick={() => setCounts({})}>
              {t("Clear", "मिटाइए")}
            </button>
          </div>
        )}
        {picked.length > 0 && (
          <ResultTools
            type="tmt_bar"
            title={t(`TMT bars (sariya), each ${long[length]} long`, `टीएमटी सरिया, हर छड़ ${long[length]} की`)}
            lines={[
              ...picked.map((s) => ({ label: t(`${s} mm, ${counts[s]} bars`, `${s} mm, ${counts[s]} छड़ें`), value: `${kg(barsWeight(s, length, counts[s] ?? 0))} ${t("kg", "किलो")}` })),
              { label: t("Total weight", "कुल वज़न"), value: `${kg(total)} ${t("kg", "किलो")}` },
            ]}
            how={[
              ...picked.map((s) => `${s} mm: ${s}² ÷ 162 x ${BAR_LENGTHS[length]} ${t("m", "मीटर")} x ${counts[s]} = ${kg(barsWeight(s, length, counts[s] ?? 0))} ${t("kg", "किलो")}`),
              t("A bundle may weigh a little less or more than this; the weighbridge decides the bill.", "असली बंडल थोड़ा हल्का या भारी निकल सकता है; बिल काँटे के वज़न से बनता है।"),
            ]}
            own={[{ key: "bar", name: t("Sariya", "सरिया"), per: t("per kg", "प्रति किलो"), low: total, high: total }]}
          />
        )}
      </div>
    </Card>
  );
}
