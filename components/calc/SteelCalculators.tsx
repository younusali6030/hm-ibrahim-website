"use client";

import { useState } from "react";
import { estimate } from "./CalcAsk";
import { Answer, Card, Num, Picks, num } from "./parts";
import type { KgRate } from "./FencingCalculators";
import type { EnquiryItem } from "@/lib/enquiry";
import { useT } from "@/lib/i18n";
import { GAUGE_MM, nearestGauge, readNumber, toMetres, type LengthUnit } from "@/lib/calculators";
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
  const [unit, setUnit] = useState<LengthUnit>("m");
  const [long, setLong] = useState("6");
  const [count, setCount] = useState("1");

  const row = ANGLE_KG.find(([s]) => s === angle)![1];
  const [w, th, d] = [width, thick, bar].map(readNumber);
  const len = toMetres(readNumber(long), unit);
  const [sw, sl] = [sheetW, sheetL].map((x) => toMetres(readNumber(x), unit));
  // The usual length in the other unit, unless the visitor has typed one: 6 m is sold as 20 ft, a sheet is 4 x 8 ft.
  const pickUnit = (u: LengthUnit) => {
    setUnit(u);
    if (["6", "20"].includes(long)) setLong(u === "m" ? "6" : "20");
    if (["4 x 8", "1.22 x 2.44"].includes(`${sheetW} x ${sheetL}`)) {
      setSheetW(u === "m" ? "1.22" : "4");
      setSheetL(u === "m" ? "2.44" : "8");
    }
  };
  const pickShape = (v: SteelShape) => {
    if ((v === "sheet") !== (shape === "sheet")) pickUnit(v === "sheet" ? "ft" : "m");
    setShape(v);
  };
  const pieces = Math.floor(readNumber(count));
  const kgM = shape === "angle" ? (row[THICK.indexOf(angleT)] ?? 0) : shape === "channel" ? CHANNEL_KG.find(([x]) => x === channel)![2] : shape === "flat" ? flatKg(w, th) : shape === "round" ? roundKg(d) : shape === "square" ? flatKg(d, d) : 0;
  const sheet = shape === "sheet";
  const one = sheet ? SHEET_DENSITY.ms * th * sw * sl : kgM * len;
  const total = one * pieces;
  const ok = total > 0 && (sheet ? th <= 100 && sw <= 10 && sl <= 20 : len <= 100) && w <= 1000 && d <= 500;
  const [size, sizeHi] = {
    angle: [`${angle} x ${angleT} mm`, `${angle} x ${angleT} mm`],
    channel: [`ISMC ${channel}`, `ISMC ${channel}`],
    flat: [`${num(w, 1)} x ${num(th, 1)} mm`, `${num(w, 1)} x ${num(th, 1)} mm`],
    round: [`${num(d, 1)} mm`, `${num(d, 1)} mm`],
    square: [`${num(d, 1)} x ${num(d, 1)} mm`, `${num(d, 1)} x ${num(d, 1)} mm`],
    sheet: [`${sheetW} x ${sheetL} ${unit}, ${num(th, 1)} mm`, `${sheetW} x ${sheetL} ${unit === "ft" ? "फीट" : "मीटर"}, ${num(th, 1)} mm`],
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
              { k: "length", en: `${num(readNumber(long), 2)} ${unit}`, hi: `${num(readNumber(long), 2)} ${unit === "ft" ? "फीट" : "मीटर"}` },
              estimate(`about ${num(total, total < 100 ? 1 : 0)} kg in all`, `कुल लगभग ${num(total, total < 100 ? 1 : 0)} किलो`),
            ],
            amount: num(pieces),
            unit: "piece",
          },
        ]
      : [];

  const steps: Record<SteelShape, [string, string]> = {
    angle: [`${size}: ${num(kgM, 2)} kg a metre, from the IS 808:1989 table.`, `${size}: ${num(kgM, 2)} किलो प्रति मीटर, IS 808:1989 की टेबल से।`],
    channel: [`${size}: ${num(kgM, 2)} kg a metre, from the IS 808:1989 table.`, `${size}: ${num(kgM, 2)} किलो प्रति मीटर, IS 808:1989 की टेबल से।`],
    flat: [`${num(w, 1)} x ${num(th, 1)} mm x 0.00785 = ${num(kgM, 3)} kg a metre.`, `${num(w, 1)} x ${num(th, 1)} mm x 0.00785 = ${num(kgM, 3)} किलो प्रति मीटर।`],
    round: [`${num(d, 1)}² ÷ 162 = ${num(kgM, 3)} kg a metre.`, `${num(d, 1)}² ÷ 162 = ${num(kgM, 3)} किलो प्रति मीटर।`],
    square: [`${num(d, 1)} x ${num(d, 1)} mm x 0.00785 = ${num(kgM, 3)} kg a metre.`, `${num(d, 1)} x ${num(d, 1)} mm x 0.00785 = ${num(kgM, 3)} किलो प्रति मीटर।`],
    sheet: [`7.85 kg for each mm of thickness on 1 sq m: 7.85 x ${num(th, 2)} x ${num(sw, 3)} m x ${num(sl, 3)} m = ${num(one, 2)} kg a sheet.`, `1 वर्ग मीटर पर हर mm मोटाई के 7.85 किलो: 7.85 x ${num(th, 2)} x ${num(sw, 3)} मीटर x ${num(sl, 3)} मीटर = ${num(one, 2)} किलो प्रति चादर।`],
  };
  const how = ok
    ? [
        t(...steps[shape]),
        ...(sheet ? [] : [t(`${num(kgM, 3)} kg x ${num(len, 3)} m = ${num(one, 2)} kg a piece.`, `${num(kgM, 3)} किलो x ${num(len, 3)} मीटर = ${num(one, 2)} किलो का एक पीस।`)]),
        ...(pieces > 1 ? [t(`${num(one, 2)} kg x ${num(pieces)} = ${num(total, 1)} kg.`, `${num(one, 2)} किलो x ${num(pieces)} = ${num(total, 1)} किलो।`)] : []),
      ]
    : [];
  const u = unit === "ft" ? t("ft", "फ़ुट") : t("m", "मीटर");

  return (
    <Card type="steel_section">
      <Picks legend={t("What are you buying?", "क्या लेना है?")} value={shape} onPick={pickShape} options={shapes} />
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
        <Picks legend={sheet ? t("Sheet measured in", "चादर का नाप किसमें है?") : t("Length in", "लंबाई किसमें है?")} value={unit} onPick={pickUnit} options={[{ v: "m", label: t("Metres", "मीटर") }, { v: "ft", label: t("Feet", "फ़ुट") }]} />
      </div>
      <div className="calc-nums">
        {shape === "flat" && <Num label={t("Width (mm)", "चौड़ाई (mm)")} value={width} onType={setWidth} />}
        {(shape === "flat" || sheet) && <Num label={t("Thickness (mm)", "मोटाई (mm)")} value={thick} onType={setThick} />}
        {(shape === "round" || shape === "square") && <Num label={shape === "round" ? t("Diameter (mm)", "व्यास (mm)") : t("Side (mm)", "एक तरफ़ (mm)")} value={bar} onType={setBar} />}
        {sheet && <Num label={t(`Sheet width (${u})`, `चादर की चौड़ाई (${u})`)} value={sheetW} onType={setSheetW} />}
        {sheet && <Num label={t(`Sheet length (${u})`, `चादर की लंबाई (${u})`)} value={sheetL} onType={setSheetL} />}
        {!sheet && <Num label={t(`Length of each (${u})`, `एक की लंबाई (${u})`)} value={long} onType={setLong} />}
        <Num label={t("How many?", "कितने?")} value={count} onType={setCount} />
      </div>
      <Answer
        type="steel_section"
        items={items}
        what={t(`MS ${name.toLowerCase()}, ${size}${sheet ? "" : `, ${long} ${u} long`}, ${num(pieces)} ${pieces === 1 ? "piece" : "pieces"}`, `एमएस ${name}, ${sizeHi}${sheet ? "" : `, ${long} ${u} लंबी`}, ${num(pieces)} पीस`)}
        how={how}
        own={ok ? [{ key: "steel", name, per: t("per kg", "प्रति किलो"), low: total, high: total }] : []}
        wait={total > 0 ? t("One of these numbers is far too big for steel. Please check the measurements.", "इनमें से कोई नंबर स्टील के लिए बहुत बड़ा है। नाप एक बार फिर देख लीजिए।") : t("Type the size, the length and how many.", "साइज़, लंबाई और गिनती लिखिए।")}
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

/** Units a buyer meets at the counter. Bigha is left out on purpose: its size changes from district to district. */
export function UnitConverter() {
  const t = useT();
  const [kind, setKind] = useState<Kind>("length");
  const [value, setValue] = useState("1");
  const [from, setFrom] = useState<string>("ft");
  const [by, setBy] = useState<"gauge" | "mm">("gauge");
  const [gauge, setGauge] = useState("12");
  const [mm, setMm] = useState("2.5");
  const names: Record<UnitKind, Record<string, string>> = {
    length: { mm: "mm", inch: t("Inches", "इंच"), ft: t("Feet", "फ़ुट"), m: t("Metres", "मीटर") },
    area: { sqft: t("Sq ft", "वर्ग फ़ुट"), sqm: t("Sq m", "वर्ग मीटर"), acre: t("Acres", "एकड़"), hectare: t("Hectares", "हेक्टेयर") },
    weight: { kg: t("Kilos", "किलो"), quintal: t("Quintals", "क्विंटल"), tonne: t("Tonnes", "टन") },
  };
  const v = readNumber(value);
  const digits = (x: number) => (x >= 1000 ? 0 : x >= 10 ? 2 : x >= 0.1 ? 3 : 5);
  const row = GAUGE_MM.find(([g]) => g === readNumber(gauge));
  const near = nearestGauge(readNumber(mm));
  const lines =
    kind === "gauge"
      ? by === "gauge"
        ? row
          ? [{ label: `${row[0]} SWG`, value: `${row[1]} mm` }, { label: `${row[0]} BWG`, value: `${row[2]} mm` }]
          : null
        : near
          ? [{ label: t("Nearest SWG", "सबसे पास का SWG"), value: `${near.swg} (${near.swgMm} mm)` }, { label: t("Nearest BWG", "सबसे पास का BWG"), value: `${near.bwg} (${near.bwgMm} mm)` }]
          : null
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
        <Picks legend={t("What do you know?", "आपको क्या पता है?")} value={by} onPick={setBy} options={[{ v: "gauge", label: t("The gauge number", "गेज नंबर") }, { v: "mm", label: t("The thickness in mm", "मोटाई, mm में") }]} />
      ) : (
        <Picks legend={t("From", "किससे")} value={from} onPick={setFrom} options={Object.entries(names[kind]).map(([k, label]) => ({ v: k, label }))} />
      )}
      <div className="calc-nums">
        {kind !== "gauge" && <Num label={names[kind][from]} value={value} onType={setValue} />}
        {kind === "gauge" && by === "gauge" && <Num label={t("Gauge, 1 to 24", "गेज, 1 से 24")} value={gauge} onType={setGauge} />}
        {kind === "gauge" && by === "mm" && <Num label={t("Thickness (mm)", "मोटाई (mm)")} value={mm} onType={setMm} />}
      </div>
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
          <p className="calc-wait">{kind !== "gauge" ? t("Type a number.", "एक नंबर लिखिए।") : by === "gauge" ? t("Type a whole gauge number from 1 to 24.", "1 से 24 तक का पूरा गेज नंबर लिखिए।") : t("Type a thickness from 0.55 to 7.9 mm.", "0.55 से 7.9 mm तक की मोटाई लिखिए।")}</p>
        )}
      </div>
    </Card>
  );
}
