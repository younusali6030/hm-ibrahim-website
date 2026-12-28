"use client";

import { useState } from "react";
import { estimate } from "./CalcAsk";
import { Answer, Card, Num, Picks, num } from "./parts";
import type { KgRate } from "./FencingCalculators";
import type { EnquiryItem } from "@/lib/enquiry";
import { useT } from "@/lib/i18n";
import { SWG_MM, readNumber, type Swg } from "@/lib/calculators";
import { ANGLE_KG, CHANNEL_KG, SHEET_DENSITY, UNITS, convert, costRange, flatKg, roundKg, type UnitKind } from "@/lib/weights";

const THICK = [3, 4, 5, 6, 8, 10];
export type SteelShape = "angle" | "flat" | "channel" | "round" | "square" | "sheet";
const SLUG: Partial<Record<SteelShape, string>> = { angle: "ms-angles", flat: "ms-flats", channel: "ms-channels", round: "ms-round-bars" };

/** MS sections: angle and channel from IS 808, the rest from the size and the density of steel. */
export function SteelCalculator({ start = "angle", rates = {} }: { start?: SteelShape; rates?: Partial<Record<SteelShape, KgRate>> }) {
  const t = useT();
  const [shape, setShape] = useState<SteelShape>(start);
  const [angle, setAngle] = useState("50 x 50");
  const [angleT, setAngleT] = useState(6);
  const [channel, setChannel] = useState(100);
  const [width, setWidth] = useState("50");
  const [thick, setThick] = useState("6");
  const [bar, setBar] = useState("12");
  const [sheetW, setSheetW] = useState("4");
  const [sheetL, setSheetL] = useState("8");
  const [long, setLong] = useState("6");
  const [count, setCount] = useState("1");

  const row = ANGLE_KG.find(([s]) => s === angle)![1];
  const [w, th, d, len] = [width, thick, bar, long].map(readNumber);
  const pieces = Math.floor(readNumber(count));
  const kgM = shape === "angle" ? (row[THICK.indexOf(angleT)] ?? 0) : shape === "channel" ? CHANNEL_KG.find(([x]) => x === channel)![2] : shape === "flat" ? flatKg(w, th) : shape === "round" ? roundKg(d) : shape === "square" ? flatKg(d, d) : 0;
  const sheet = shape === "sheet";
  const one = sheet ? SHEET_DENSITY.ms * th * readNumber(sheetW) * readNumber(sheetL) * UNITS.area.sqft : kgM * len;
  const total = one * pieces;
  const ok = total > 0 && len <= 100;
  const [size, sizeHi] = {
    angle: [`${angle} x ${angleT} mm`, `${angle} x ${angleT} mm`],
    channel: [`ISMC ${channel}`, `ISMC ${channel}`],
    flat: [`${num(w, 1)} x ${num(th, 1)} mm`, `${num(w, 1)} x ${num(th, 1)} mm`],
    round: [`${num(d, 1)} mm`, `${num(d, 1)} mm`],
    square: [`${num(d, 1)} x ${num(d, 1)} mm`, `${num(d, 1)} x ${num(d, 1)} mm`],
    sheet: [`${sheetW} x ${sheetL} ft, ${num(th, 1)} mm`, `${sheetW} x ${sheetL} फीट, ${num(th, 1)} mm`],
  }[shape];
  const shapes: { v: SteelShape; label: string }[] = [
    { v: "angle", label: t("Angle", "एंगल") },
    { v: "flat", label: t("Flat (patti)", "पट्टी (फ्लैट)") },
    { v: "channel", label: t("Channel", "चैनल") },
    { v: "round", label: t("Round bar", "गोल सरिया") },
    { v: "square", label: t("Square bar", "चौकोर बार") },
    { v: "sheet", label: t("Plain sheet", "सादी चादर") },
  ];
  const name = shapes.find((s) => s.v === shape)!.label;
  const slug = SLUG[shape];
  const rate = rates[shape];
  const kg = (x: number) => t(`${num(x, x < 100 ? 1 : 0)} kg`, `${num(x, x < 100 ? 1 : 0)} किलो`);
  const items: EnquiryItem[] =
    ok && slug
      ? [
          {
            slug,
            specs: [
              shape === "round" ? { k: "diameter", en: size, hi: sizeHi } : { k: "size", en: shape === "angle" ? `${angle} mm` : shape === "channel" ? `${channel} mm` : size, hi: shape === "angle" ? `${angle} mm` : shape === "channel" ? `${channel} mm` : sizeHi },
              ...(shape === "angle" ? [{ k: "thickness" as const, en: `${angleT} mm`, hi: `${angleT} mm` }] : []),
              { k: "length", en: `${num(len, 2)} m`, hi: `${num(len, 2)} मीटर` },
              estimate(`about ${num(total, total < 100 ? 1 : 0)} kg in all`, `कुल लगभग ${num(total, total < 100 ? 1 : 0)} किलो`),
            ],
            amount: num(pieces),
            unit: "piece",
          },
        ]
      : [];

  return (
    <Card type="steel_section">
      <Picks legend={t("What are you buying?", "क्या लेना है?")} value={shape} onPick={setShape} options={shapes} />
      <div className="calc-more">
        {shape === "angle" && (
          <Picks
            legend={t("Angle size (mm)", "एंगल का साइज़ (mm)")}
            value={angle}
            onPick={(v) => {
              setAngle(v);
              const r = ANGLE_KG.find(([s]) => s === v)![1];
              if (!r[THICK.indexOf(angleT)]) setAngleT(THICK[r.findIndex(Boolean)]);
            }}
            options={ANGLE_KG.map(([s]) => ({ v: s, label: s }))}
          />
        )}
        {shape === "angle" && <Picks legend={t("Thickness", "मोटाई")} value={angleT} onPick={setAngleT} options={THICK.filter((_, i) => row[i]).map((v) => ({ v, label: `${v} mm` }))} />}
        {shape === "channel" && <Picks legend={t("Channel depth", "चैनल की ऊँचाई")} value={channel} onPick={setChannel} options={CHANNEL_KG.map(([x, f]) => ({ v: x as number, label: `${x} x ${f}` }))} />}
      </div>
      <div className="calc-nums">
        {shape === "flat" && <Num label={t("Width (mm)", "चौड़ाई (mm)")} value={width} onType={setWidth} />}
        {(shape === "flat" || sheet) && <Num label={t("Thickness (mm)", "मोटाई (mm)")} value={thick} onType={setThick} />}
        {(shape === "round" || shape === "square") && <Num label={shape === "round" ? t("Diameter (mm)", "व्यास (mm)") : t("Side (mm)", "एक तरफ़ (mm)")} value={bar} onType={setBar} />}
        {sheet && <Num label={t("Sheet width (ft)", "चादर की चौड़ाई (फ़ुट)")} value={sheetW} onType={setSheetW} />}
        {sheet && <Num label={t("Sheet length (ft)", "चादर की लंबाई (फ़ुट)")} value={sheetL} onType={setSheetL} />}
        {!sheet && <Num label={t("Length of each (m)", "एक की लंबाई (मीटर)")} value={long} onType={setLong} />}
        <Num label={t("How many?", "कितने?")} value={count} onType={setCount} />
      </div>
      <Answer
        type="steel_section"
        items={items}
        wait={t("Type the size, the length and how many.", "साइज़, लंबाई और गिनती लिखिए।")}
        lines={
          ok
            ? [
                { label: t("Total weight", "कुल वज़न"), value: kg(total) },
                ...(pieces > 1 ? [{ label: t("Each piece", "एक पीस"), value: kg(one) }] : []),
                ...(sheet ? [] : [{ label: t("Per metre", "प्रति मीटर"), value: t(`${num(kgM, 2)} kg`, `${num(kgM, 2)} किलो`) }]),
                ...(rate ? [{ label: t("Approx. cost", "लगभग लागत"), value: costRange(rate, total, total) }] : []),
              ]
            : null
        }
        ask={t(`Hi, I need MS ${name.toLowerCase()}, ${size}, ${num(pieces)} ${pieces === 1 ? "piece" : "pieces"}:`, `नमस्ते, मुझे एमएस ${name} चाहिए, ${sizeHi}, ${num(pieces)} पीस:`)}
        note={
          slug
            ? t("Angle and channel weights are from IS 808:1989; flat and round are worked out at 7,850 kg per cubic metre. Rolled steel can weigh a little less or more, and the weighbridge decides the bill.", "एंगल और चैनल का वज़न IS 808:1989 से है; पट्टी और गोल का हिसाब 7,850 किलो प्रति घन मीटर से। असली माल थोड़ा हल्का या भारी निकल सकता है, और बिल काँटे के वज़न से बनता है।")
            : t("Weight only, at 7,850 kg per cubic metre of steel. This item is not on our product list, so ask before you plan on it.", "सिर्फ़ वज़न, स्टील के 7,850 किलो प्रति घन मीटर से। यह आइटम हमारी लिस्ट में नहीं है, इसलिए पहले पूछ लीजिए।")
        }
      />
    </Card>
  );
}

type Kind = UnitKind | "gauge";
const BWG_MM: Record<Swg, number> = { 8: 4.19, 10: 3.4, 12: 2.77, 14: 2.11, 16: 1.65, 18: 1.24 };

/** Units a buyer meets at the counter. Bigha is left out on purpose: its size changes from district to district. */
export function UnitConverter() {
  const t = useT();
  const [kind, setKind] = useState<Kind>("length");
  const [value, setValue] = useState("1");
  const [from, setFrom] = useState<string>("ft");
  const [swg, setSwg] = useState<Swg>(12);
  const names: Record<UnitKind, Record<string, string>> = {
    length: { mm: "mm", inch: t("Inches", "इंच"), ft: t("Feet", "फ़ुट"), m: t("Metres", "मीटर") },
    area: { sqft: t("Sq ft", "वर्ग फ़ुट"), sqm: t("Sq m", "वर्ग मीटर"), acre: t("Acres", "एकड़"), hectare: t("Hectares", "हेक्टेयर") },
    weight: { kg: t("Kilos", "किलो"), quintal: t("Quintals", "क्विंटल"), tonne: t("Tonnes", "टन") },
  };
  const v = readNumber(value);
  const digits = (x: number) => (x >= 1000 ? 0 : x >= 10 ? 2 : x >= 0.1 ? 3 : 5);
  const lines =
    kind === "gauge"
      ? [{ label: "SWG", value: `${SWG_MM[swg]} mm` }, { label: "BWG", value: `${BWG_MM[swg]} mm` }]
      : v
        ? Object.entries(names[kind]).filter(([k]) => k !== from).map(([k, label]) => ({ label, value: num(convert(kind, v, from, k), digits(convert(kind, v, from, k))) }))
        : null;
  return (
    <Card type="unit_converter">
      <Picks
        legend={t("What do you want to convert?", "क्या बदलना है?")}
        value={kind}
        onPick={(k) => {
          setKind(k);
          if (k !== "gauge") setFrom({ length: "ft", area: "acre", weight: "kg" }[k]);
        }}
        options={[{ v: "length", label: t("Length", "लंबाई") }, { v: "area", label: t("Area", "एरिया") }, { v: "weight", label: t("Weight", "वज़न") }, { v: "gauge", label: t("Wire gauge", "तार का गेज") }]}
      />
      {kind === "gauge" ? (
        <Picks legend={t("Gauge", "गेज")} value={swg} onPick={setSwg} options={([8, 10, 12, 14, 16, 18] as Swg[]).map((g) => ({ v: g, label: String(g) }))} />
      ) : (
        <Picks legend={t("From", "किससे")} value={from} onPick={setFrom} options={Object.entries(names[kind]).map(([k, label]) => ({ v: k, label }))} />
      )}
      {kind !== "gauge" && (
        <div className="calc-nums">
          <Num label={names[kind][from]} value={value} onType={setValue} />
        </div>
      )}
      <div className="barcalc-sum calc-answer" role="status">
        {lines ? (
          <dl className="calc-out">
            {lines.map((l) => (
              <div key={l.label}>
                <dt>{l.label}</dt>
                <dd>{l.value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="calc-wait">{t("Type a number.", "एक नंबर लिखिए।")}</p>
        )}
      </div>
    </Card>
  );
}
