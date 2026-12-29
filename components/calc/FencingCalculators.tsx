"use client";

import { useState } from "react";
import { estimate } from "./CalcAsk";
import { Answer, Card, Num, Picks, num } from "./parts";
import type { OwnRate } from "./ResultTools";
import type { EnquiryItem } from "@/lib/enquiry";
import { useT } from "@/lib/i18n";
import { ROLL_METRES, barbedNeed, barbedReach, chainLink, fence, readNumber, squareSide, toMetres, type LengthUnit } from "@/lib/calculators";
import { BARBED_G, UNITS, chainLinkKg, costRange } from "@/lib/weights";

/** The approximate rate per kg that the product page shows today, or null when it shows none. Comes from the server. */
export type KgRate = { low: number; high: number } | null;

const FT = UNITS.length.ft;
const EXTRAS = [0, 5, 10];
/** 12 x 14 gauge, a barb every 75 mm: the usual farm wire. */
const USUAL = BARBED_G[2];
const span = (a: number, b: number) => (a === b ? num(a) : `${num(a)}–${num(b)}`);

/** Metres, with feet beside them for someone who measured in feet. */
function useLengths() {
  const t = useT();
  const m = (x: number) => t(`${num(x)} m`, `${num(x)} मीटर`);
  const both = (x: number, unit: LengthUnit) => (unit === "ft" ? t(`${num(x / FT)} ft (${num(x)} m)`, `${num(x / FT)} फ़ुट (${num(x)} मीटर)`) : m(x));
  const written = (x: number, unit: LengthUnit) => (unit === "ft" ? [`${num(x / FT)} ft`, `${num(x / FT)} फीट`] : [`${num(x)} m`, `${num(x)} मीटर`]);
  return { m, both, written };
}

function UnitPicks({ unit, onPick }: { unit: LengthUnit; onPick: (u: LengthUnit) => void }) {
  const t = useT();
  return <Picks legend={t("Measure in", "नाप किसमें है?")} value={unit} onPick={onPick} options={[{ v: "ft", label: t("Feet", "फ़ुट") }, { v: "m", label: t("Metres", "मीटर") }]} />;
}

function ExtraPicks({ value, onPick }: { value: number; onPick: (v: number) => void }) {
  const t = useT();
  return <Picks legend={t("Extra for joints and wastage", "जोड़ और बर्बादी के लिए अतिरिक्त")} value={value} onPick={onPick} options={EXTRAS.map((v) => ({ v, label: `${v}%` }))} />;
}

type Area = keyof typeof UNITS.area;

export function FenceCalculator({ barbedRate = null }: { barbedRate?: KgRate }) {
  const t = useT();
  const say = useLengths();
  const [know, setKnow] = useState<"sides" | "boundary" | "area">("sides");
  const [unit, setUnit] = useState<LengthUnit>("ft");
  const [length, setLength] = useState("");
  const [width, setWidth] = useState("");
  const [boundary, setBoundary] = useState("");
  const [area, setArea] = useState("1");
  const [areaUnit, setAreaUnit] = useState<Area>("acre");
  const [side, setSide] = useState("");
  const [gate, setGate] = useState("");
  const [height, setHeight] = useState(5);
  const [lines, setLines] = useState(2);
  const [spacing, setSpacing] = useState(2.5);
  const [extra, setExtra] = useState(5);

  const u = unit === "ft" ? t("ft", "फ़ुट") : t("m", "मीटर");
  const l = toMetres(readNumber(length), unit);
  const w = toMetres(readNumber(width), unit);
  const sqm = readNumber(area) * UNITS.area[areaUnit];
  const one = toMetres(readNumber(side), unit);
  // Only a length typed: one straight side, not a plot.
  const total = know === "sides" ? (w && l ? 2 * (l + w) : l) : know === "boundary" ? toMetres(readNumber(boundary), unit) : sqm ? (one ? 2 * (one + sqm / one) : squareSide(sqm)) : 0;
  const assumed = know === "area" && !one;
  const r = total
    ? fence({ perimeter: total, gates: toMetres(readNumber(gate), unit), spacing, lines, mesh: height > 0, extra: extra / 100, wireExtra: extra / 100 })
    : null;
  const wire = r?.barbed ? barbedNeed(r.barbed, [USUAL[3], USUAL[4]], 25) : null;
  const run = r && say.written(r.run, unit);
  const items: EnquiryItem[] =
    r && run
      ? [
          ...(r.rolls
            ? [{ slug: "chain-link-fencing", specs: [{ k: "height" as const, en: `${height} ft`, hi: `${height} फीट` }, { k: "bundle" as const, en: `${ROLL_METRES} m`, hi: `${ROLL_METRES} मीटर` }, estimate(`${run[0]} of fence, ${num(r.posts)} posts`, `${run[1]} फेंस, ${num(r.posts)} पोस्ट`)], amount: num(r.rolls), unit: "roll" as const }]
            : []),
          ...(r.barbed
            ? [{ slug: "barbed-wire", specs: [estimate(`${lines} ${lines === 1 ? "line" : "lines"}, ${run[0]} of fence${r.rolls ? "" : `, ${num(r.posts)} posts`}`, `${lines} लाइन, ${run[1]} फेंस${r.rolls ? "" : `, ${num(r.posts)} पोस्ट`}`)], amount: num(r.barbed), unit: "metre" as const }]
            : []),
        ]
      : [];

  const gateM = toMetres(readNumber(gate), unit);
  const m1 = (x: number) => num(x, 1);
  const grew = 1 + extra / 100;
  const how = r
    ? [
        ...(assumed
          ? [t(`A square of ${num(sqm)} sq m has a boundary of 4 x √${num(sqm)} = ${m1(total)} m.`, `${num(sqm)} वर्ग मीटर के चौकोर प्लॉट की बाउंड्री: 4 x √${num(sqm)} = ${m1(total)} मीटर।`)]
          : [t(`Boundary: ${m1(total)} m.`, `बाउंड्री: ${m1(total)} मीटर।`)]),
        ...(gateM ? [t(`Less the gate: ${m1(total)} − ${m1(gateM)} = ${m1(r.run)} m of fence.`, `गेट घटाकर: ${m1(total)} − ${m1(gateM)} = ${m1(r.run)} मीटर फेंस।`)] : []),
        ...(r.rolls ? [t(`Chain link: ${m1(r.run)} m x ${num(grew, 2)} ÷ ${ROLL_METRES} m a roll = ${num(r.rolls)} rolls, rounded up.`, `चेन लिंक: ${m1(r.run)} मीटर x ${num(grew, 2)} ÷ ${ROLL_METRES} मीटर का रोल = ${num(r.rolls)} रोल, ऊपर की तरफ़ पूरा करके।`)] : []),
        ...(wire
          ? [
              t(`Barbed wire: ${m1(r.run)} m x ${lines} x ${num(grew, 2)} = ${num(r.barbed)} m.`, `कांटेदार तार: ${m1(r.run)} मीटर x ${lines} x ${num(grew, 2)} = ${num(r.barbed)} मीटर।`),
              t(`Its weight: ${num(r.barbed)} m x ${USUAL[3]} to ${USUAL[4]} g a metre (IS 278:2009) = ${span(Math.round(wire.kg[0]), Math.round(wire.kg[1]))} kg.`, `उसका वज़न: ${num(r.barbed)} मीटर x ${USUAL[3]} से ${USUAL[4]} ग्राम प्रति मीटर (IS 278:2009) = ${span(Math.round(wire.kg[0]), Math.round(wire.kg[1]))} किलो।`),
            ]
          : []),
        t(`Posts: ${m1(r.run)} m ÷ ${spacing} m, rounded up, and 4 more for corners and the gate = ${num(r.posts)}.`, `पोस्ट: ${m1(r.run)} मीटर ÷ ${spacing} मीटर, ऊपर की तरफ़ पूरा करके, और कोनों व गेट के 4 = ${num(r.posts)}।`),
      ]
    : [];
  const own: OwnRate[] = r
    ? [
        ...(r.rolls ? [{ key: "roll", name: t("Chain link", "चेन लिंक"), per: t("per roll", "प्रति रोल"), low: r.rolls, high: r.rolls }] : []),
        ...(wire ? [{ key: "barbed", name: t("Barbed wire", "कांटेदार तार"), per: t("per kg", "प्रति किलो"), low: wire.kg[0], high: wire.kg[1] }] : []),
        { key: "post", name: t("Posts", "पोस्ट"), per: t("each", "एक का"), low: r.posts, high: r.posts },
      ]
    : [];

  return (
    <Card type="fence">
      <Picks
        legend={t("What do you know?", "आपको क्या पता है?")}
        value={know}
        onPick={setKnow}
        options={[
          { v: "sides", label: t("Length and width", "लंबाई और चौड़ाई") },
          { v: "boundary", label: t("Full boundary", "पूरी बाउंड्री") },
          { v: "area", label: t("Only the area", "सिर्फ़ एरिया") },
        ]}
      />
      {know === "area" && (
        <Picks
          legend={t("Area in", "एरिया किसमें है?")}
          value={areaUnit}
          onPick={setAreaUnit}
          options={[
            { v: "acre", label: t("Acres", "एकड़") },
            { v: "hectare", label: t("Hectares", "हेक्टेयर") },
            { v: "sqft", label: t("Sq ft", "वर्ग फ़ुट") },
            { v: "sqm", label: t("Sq m", "वर्ग मीटर") },
          ]}
        />
      )}
      <UnitPicks unit={unit} onPick={setUnit} />
      <div className="calc-nums">
        {know === "sides" && <Num label={t(`Plot length (${u})`, `प्लॉट की लंबाई (${u})`)} value={length} onType={setLength} />}
        {know === "sides" && <Num label={t(`Plot width (${u})`, `प्लॉट की चौड़ाई (${u})`)} value={width} onType={setWidth} />}
        {know === "boundary" && <Num label={t(`Full boundary (${u})`, `पूरी बाउंड्री (${u})`)} value={boundary} onType={setBoundary} />}
        {know === "area" && <Num label={t("Area", "एरिया")} value={area} onType={setArea} />}
        {know === "area" && <Num label={t(`One side, if known (${u})`, `एक तरफ़, अगर पता हो (${u})`)} value={side} onType={setSide} placeholder={t("optional", "ज़रूरी नहीं")} />}
        <Num label={t(`Gate opening (${u})`, `गेट की चौड़ाई (${u})`)} value={gate} onType={setGate} />
      </div>
      <div className="calc-more">
        <Picks
          legend={t("Chain link height", "चेन लिंक जाली की ऊँचाई")}
          value={height}
          onPick={setHeight}
          options={[...[3, 4, 5, 6, 8, 10].map((h) => ({ v: h, label: t(`${h} ft`, `${h} फ़ुट`) })), { v: 0, label: t("No chain link", "जाली नहीं") }]}
        />
        <Picks legend={t("Lines of barbed wire", "कांटेदार तार की लाइनें")} value={lines} onPick={setLines} options={[0, 1, 2, 3, 4, 5, 6].map((n) => ({ v: n, label: String(n) }))} />
        <Picks
          legend={t("Gap between posts", "दो पोस्ट के बीच की दूरी")}
          value={spacing}
          onPick={setSpacing}
          options={[2, 2.5, 3].map((s) => ({ v: s, label: t(`${s} m (about ${Math.round(s / FT)} ft)`, `${s} मीटर (लगभग ${Math.round(s / FT)} फ़ुट)`) }))}
        />
        <ExtraPicks value={extra} onPick={setExtra} />
      </div>
      <Answer
        type="fence"
        items={items}
        what={t(
          `Fence${r?.rolls ? `, chain link ${height} ft high` : ""}${lines ? `, ${lines} ${lines === 1 ? "line" : "lines"} of barbed wire` : ""}, posts every ${spacing} m`,
          `फेंस${r?.rolls ? `, चेन लिंक ${height} फ़ुट ऊँची` : ""}${lines ? `, कांटेदार तार की ${lines} लाइन` : ""}, हर ${spacing} मीटर पर पोस्ट`,
        )}
        how={how}
        own={own}
        wait={
          total
            ? t("The gate is wider than the fence. Please check the measurements.", "गेट फेंस से चौड़ा है। नाप एक बार फिर देख लीजिए।")
            : know === "sides"
              ? t("Type the length and width of the plot. For one straight side, type only the length.", "प्लॉट की लंबाई और चौड़ाई लिखिए। सिर्फ़ एक सीधी तरफ़ के लिए केवल लंबाई लिखिए।")
              : know === "boundary"
                ? t("Type the full length of the boundary.", "बाउंड्री की पूरी लंबाई लिखिए।")
                : t("Type the area of the land.", "ज़मीन का एरिया लिखिए।")
        }
        lines={
          r && [
            { label: assumed ? t("Fence length, if the plot is square", "फेंस की लंबाई, अगर प्लॉट चौकोर हो") : t("Fence length", "फेंस की लंबाई"), value: say.both(r.run, unit) },
            ...(r.rolls ? [{ label: t(`Chain link, ${height} ft high, ${ROLL_METRES} m rolls`, `चेन लिंक, ${height} फ़ुट ऊँची, ${ROLL_METRES} मीटर के रोल`), value: t(`${num(r.rolls)} ${r.rolls === 1 ? "roll" : "rolls"}`, `${num(r.rolls)} रोल`) }] : []),
            ...(wire
              ? [
                  { label: t(`Barbed wire, ${lines} ${lines === 1 ? "line" : "lines"}`, `कांटेदार तार, ${lines} लाइन`), value: say.m(r.barbed) },
                  { label: t("That is, in 25 kg coils", "यानी 25 किलो के कॉइल"), value: span(...wire.coils) },
                  ...(barbedRate ? [{ label: t("Barbed wire, approx. cost", "कांटेदार तार, लगभग लागत"), value: costRange(barbedRate, ...wire.kg) }] : []),
                ]
              : []),
            { label: t("Posts", "पोस्ट"), value: num(r.posts) },
          ]
        }
        ask={t("Hi, I need material for a fence (worked out on your website):", "नमस्ते, मुझे फेंस के लिए माल चाहिए (आपकी वेबसाइट पर हिसाब लगाया है):")}
        note={
          <>
            {assumed && t("This is for a square plot. A long or crooked plot of the same area has a longer boundary, so measure yours before you order. ", "यह हिसाब चौकोर प्लॉट का है। उतने ही एरिया का लंबा या टेढ़ा प्लॉट ज़्यादा बाउंड्री माँगता है, इसलिए ऑर्डर से पहले नाप लीजिए। ")}
            {t(
              "Approximate, for buying material; it is not a structural design. Posts include 4 extra for corners and the gate. Coils are for 12 x 14 gauge wire with a barb every 75 mm.",
              "यह माल खरीदने का अंदाज़ा है, स्ट्रक्चर का डिज़ाइन नहीं। पोस्ट में कोनों और गेट के 4 अतिरिक्त शामिल हैं। कॉइल 12 x 14 गेज तार के हैं, हर 75 mm पर काँटा।",
            )}
          </>
        }
      />
    </Card>
  );
}

const SPECS = BARBED_G.map(([line, barb, gap], i) => ({ i, line, barb, gap }));

export function BarbedWireCalculator({ rate = null }: { rate?: KgRate }) {
  const t = useT();
  const say = useLengths();
  const [unit, setUnit] = useState<LengthUnit>("ft");
  const [know, setKnow] = useState<"boundary" | "stock">("boundary");
  const [boundary, setBoundary] = useState("");
  const [stock, setStock] = useState("");
  const [lines, setLines] = useState(4);
  const [spec, setSpec] = useState(2);
  const [coil, setCoil] = useState(25);
  const [extra, setExtra] = useState(5);

  const run = know === "boundary" ? toMetres(readNumber(boundary), unit) : 0;
  const kilos = know === "stock" ? readNumber(stock) : 0;
  const metres = run * lines * (1 + extra / 100);
  const [line, barb, gap, least, most] = BARBED_G[spec];
  const need = run ? barbedNeed(metres, [least, most], coil) : null;
  const reach = kilos ? barbedReach(kilos, [least, most], lines, extra / 100) : null;
  const size = `${line} x ${barb.toFixed(1)} mm`;
  const grew = num(1 + extra / 100, 2);
  const how = need
    ? [
        t(`${num(run, 1)} m of boundary x ${lines} lines x ${grew} = ${num(metres)} m of wire.`, `${num(run, 1)} मीटर बाउंड्री x ${lines} लाइन x ${grew} = ${num(metres)} मीटर तार।`),
        t(`${num(metres)} m x ${least} to ${most} g a metre (IS 278:2009) ÷ 1,000 = ${span(Math.round(need.kg[0]), Math.round(need.kg[1]))} kg.`, `${num(metres)} मीटर x ${least} से ${most} ग्राम प्रति मीटर (IS 278:2009) ÷ 1,000 = ${span(Math.round(need.kg[0]), Math.round(need.kg[1]))} किलो।`),
        t(`Divided by ${coil} kg a coil and rounded up = ${span(...need.coils)} coils.`, `${coil} किलो के कॉइल से भाग देकर, ऊपर की तरफ़ पूरा करके = ${span(...need.coils)} कॉइल।`),
      ]
    : reach
      ? [
          t(`${num(kilos)} kg x 1,000 ÷ ${least} to ${most} g a metre (IS 278:2009) = ${span(Math.round(reach.wire[0]), Math.round(reach.wire[1]))} m of wire.`, `${num(kilos)} किलो x 1,000 ÷ ${least} से ${most} ग्राम प्रति मीटर (IS 278:2009) = ${span(Math.round(reach.wire[0]), Math.round(reach.wire[1]))} मीटर तार।`),
          t(`Divided by ${lines} lines x ${grew} = ${span(Math.floor(reach.fence[0]), Math.floor(reach.fence[1]))} m of fence.`, `${lines} लाइन x ${grew} से भाग देकर = ${span(Math.floor(reach.fence[0]), Math.floor(reach.fence[1]))} मीटर फेंस।`),
        ]
      : [];
  const reachSay = ([a, b]: [number, number]) => {
    const [x, y] = [a, b].map((v) => Math.floor(unit === "ft" ? v / FT : v));
    return unit === "ft" ? t(`${span(x, y)} ft`, `${span(x, y)} फ़ुट`) : t(`${span(x, y)} m`, `${span(x, y)} मीटर`);
  };
  const items: EnquiryItem[] = need
    ? [{ slug: "barbed-wire", specs: [{ k: "coil", en: `${coil} kg`, hi: `${coil} किलो` }, estimate(`${size}, barb every ${gap} mm, ${lines} lines, ${say.written(run, unit)[0]} boundary`, `${size}, हर ${gap} mm पर काँटा, ${lines} लाइन, ${say.written(run, unit)[1]} बाउंड्री`)], amount: num(metres), unit: "metre" }]
    : [];

  return (
    <Card type="barbed_wire">
      <Picks
        legend={t("What do you know?", "आपको क्या पता है?")}
        value={know}
        onPick={setKnow}
        options={[
          { v: "boundary", label: t("My boundary", "मेरी बाउंड्री") },
          { v: "stock", label: t("The kilos I have", "मेरे पास के किलो") },
        ]}
      />
      <UnitPicks unit={unit} onPick={setUnit} />
      <div className="calc-nums">
        {know === "boundary" ? (
          <Num label={unit === "ft" ? t("Boundary (ft)", "बाउंड्री (फ़ुट)") : t("Boundary (m)", "बाउंड्री (मीटर)")} value={boundary} onType={setBoundary} />
        ) : (
          <Num label={t("Barbed wire (kg)", "कांटेदार तार (किलो)")} value={stock} onType={setStock} />
        )}
      </div>
      <div className="calc-more">
        <Picks legend={t("Lines of wire", "तार की लाइनें")} value={lines} onPick={setLines} options={[2, 3, 4, 5, 6, 7].map((v) => ({ v, label: String(v) }))} />
        <Picks
          legend={t("Line wire x barb wire, and a barb every", "मुख्य तार x काँटे का तार, और काँटा हर")}
          value={spec}
          onPick={setSpec}
          options={SPECS.map((s) => ({ v: s.i, label: `${s.line} x ${s.barb.toFixed(1)}, ${s.gap} mm` }))}
        />
        {know === "boundary" && <Picks legend={t("Coil weight", "कॉइल का वज़न")} value={coil} onPick={setCoil} options={[10, 20, 25].map((v) => ({ v, label: t(`${v} kg`, `${v} किलो`) }))} />}
        <ExtraPicks value={extra} onPick={setExtra} />
      </div>
      <Answer
        type="barbed_wire"
        items={items}
        what={t(`Barbed wire, ${size}, barb every ${gap} mm, ${lines} lines`, `कांटेदार तार, ${size}, हर ${gap} mm पर काँटा, ${lines} लाइन`)}
        how={how}
        own={need ? [{ key: "wire", name: t("Barbed wire", "कांटेदार तार"), per: t("per kg", "प्रति किलो"), low: need.kg[0], high: need.kg[1] }] : []}
        wait={
          know === "boundary"
            ? t("Type the length of the boundary. A square acre is about 835 ft.", "बाउंड्री की लंबाई लिखिए। एक एकड़ का चौकोर प्लॉट लगभग 835 फ़ुट होता है।")
            : t("Type the kilos of wire you have, and see how much fence it will make.", "आपके पास कितने किलो तार है, लिखिए, और देखिए कितनी फेंस बनेगी।")
        }
        lines={
          reach
            ? [
                { label: t(`Fence it will make, ${lines} lines`, `इतनी फेंस बनेगी, ${lines} लाइन`), value: reachSay(reach.fence) },
                { label: t("Wire in it", "इसमें तार"), value: reachSay(reach.wire) },
              ]
            : need && [
            { label: t("Wire needed", "कुल तार"), value: say.both(metres, unit) },
            { label: t("Weight", "वज़न"), value: t(`${span(Math.round(need.kg[0]), Math.round(need.kg[1]))} kg`, `${span(Math.round(need.kg[0]), Math.round(need.kg[1]))} किलो`) },
            { label: t(`Coils of ${coil} kg`, `${coil} किलो के कॉइल`), value: span(...need.coils) },
            ...(rate ? [{ label: t("Approx. cost of the wire", "तार की लगभग लागत"), value: costRange(rate, ...need.kg) }] : []),
          ]
        }
        ask={
          reach
            ? t(`Hi, I have ${num(kilos)} kg of barbed wire, ${size}, barb every ${gap} mm, and may need more:`, `नमस्ते, मेरे पास ${num(kilos)} किलो कांटेदार तार है, ${size}, हर ${gap} mm पर काँटा, और शायद और चाहिए:`)
            : t(`Hi, I need barbed wire, ${size}, barb every ${gap} mm:`, `नमस्ते, मुझे कांटेदार तार चाहिए, ${size}, हर ${gap} mm पर काँटा:`)
        }
        note={[
          t(
            "Weights are the least and the most allowed by IS 278:2009 for two twisted line wires, so the answer is a range. 2.5 x 2.0 mm is close to 12 x 14 gauge. Posts and tying wire are extra.",
            "वज़न IS 278:2009 की कम से कम और ज़्यादा से ज़्यादा सीमा से है, दो बटे हुए तारों के लिए, इसलिए जवाब दो अंकों के बीच में है। 2.5 x 2.0 mm लगभग 12 x 14 गेज होता है। पोस्ट और बाँधने का तार अलग।",
          ),
          rate && t("The cost uses the approximate rate on our barbed wire page; it is not a quotation.", "लागत हमारे कांटेदार तार पेज के अनुमानित रेट से है, यह कोटेशन नहीं।"),
        ]
          .filter(Boolean)
          .join(" ")}
      />
    </Card>
  );
}

/** Mesh in inches and the wires it is made in (content/specRules.ts). */
const MESHES: { inch: number; en: string; wires: number[] }[] = [
  { inch: 1, en: "1 inch", wires: [1.5, 2, 2.5, 3] },
  { inch: 1.5, en: "1.5 inches", wires: [2, 2.5, 3, 3.5, 4] },
  { inch: 2, en: "2 inches", wires: [2, 2.5, 3, 3.5, 4] },
  { inch: 2.5, en: "2.5 inches", wires: [3, 3.5, 4] },
  { inch: 3, en: "3 inches", wires: [2.5, 3, 3.5, 4] },
  { inch: 4, en: "4 inches", wires: [2.5, 3, 3.5, 4] },
];

export function ChainLinkCalculator({ rate = null }: { rate?: KgRate }) {
  const t = useT();
  const say = useLengths();
  const [unit, setUnit] = useState<LengthUnit>("ft");
  const [boundary, setBoundary] = useState("");
  const [gate, setGate] = useState("");
  const [height, setHeight] = useState(5);
  const [inch, setInch] = useState(2);
  const [wire, setWire] = useState(3);
  const [extra, setExtra] = useState(5);

  const mesh = MESHES.find((m) => m.inch === inch)!;
  const total = toMetres(readNumber(boundary), unit);
  const run = total - toMetres(readNumber(gate), unit);
  const r = chainLink({ run, heightM: height * FT, kgPerSqM: chainLinkKg(inch * 25, wire), extra: extra / 100, roll: ROLL_METRES });
  const sqft = r ? r.area / UNITS.area.sqft : 0;
  const items: EnquiryItem[] = r
    ? [
        {
          slug: "chain-link-fencing",
          specs: [
            { k: "height", en: `${height} ft`, hi: `${height} फीट` },
            { k: "opening", en: mesh.en, hi: `${inch} इंच` },
            { k: "wire", en: `${wire} mm`, hi: `${wire} mm` },
            { k: "bundle", en: `${ROLL_METRES} m`, hi: `${ROLL_METRES} मीटर` },
            estimate(`${say.written(run, unit)[0]} of fence, about ${num(r.kg)} kg`, `${say.written(run, unit)[1]} फेंस, लगभग ${num(r.kg)} किलो`),
          ],
          amount: num(r.rolls),
          unit: "roll",
        },
      ]
    : [];

  const per = chainLinkKg(inch * 25, wire);
  const how = r
    ? [
        t(`${num(run, 1)} m of fence x ${num(1 + extra / 100, 2)} ÷ ${ROLL_METRES} m a roll = ${num(r.rolls)} rolls, rounded up.`, `${num(run, 1)} मीटर फेंस x ${num(1 + extra / 100, 2)} ÷ ${ROLL_METRES} मीटर का रोल = ${num(r.rolls)} रोल, ऊपर की तरफ़ पूरा करके।`),
        t(`${num(r.rolls)} rolls x ${ROLL_METRES} m x ${num(height * FT, 2)} m high = ${num(r.area, 1)} sq m, or ${num(sqft)} sq ft.`, `${num(r.rolls)} रोल x ${ROLL_METRES} मीटर x ${num(height * FT, 2)} मीटर ऊँचाई = ${num(r.area, 1)} वर्ग मीटर, यानी ${num(sqft)} वर्ग फ़ुट।`),
        t(`Weight of 1 sq m: 2 x (${wire}² ÷ 162) x 1,000 ÷ ${inch * 25} mm x 1.05 = ${num(per, 2)} kg.`, `1 वर्ग मीटर का वज़न: 2 x (${wire}² ÷ 162) x 1,000 ÷ ${inch * 25} mm x 1.05 = ${num(per, 2)} किलो।`),
        t(`${num(r.area, 1)} sq m x ${num(per, 2)} kg = ${num(r.kg)} kg.`, `${num(r.area, 1)} वर्ग मीटर x ${num(per, 2)} किलो = ${num(r.kg)} किलो।`),
      ]
    : [];

  return (
    <Card type="chain_link">
      <UnitPicks unit={unit} onPick={setUnit} />
      <div className="calc-nums">
        <Num label={unit === "ft" ? t("Fence length (ft)", "फेंस की लंबाई (फ़ुट)") : t("Fence length (m)", "फेंस की लंबाई (मीटर)")} value={boundary} onType={setBoundary} />
        <Num label={unit === "ft" ? t("Gate opening (ft)", "गेट की चौड़ाई (फ़ुट)") : t("Gate opening (m)", "गेट की चौड़ाई (मीटर)")} value={gate} onType={setGate} />
      </div>
      <div className="calc-more">
        <Picks legend={t("Height", "ऊँचाई")} value={height} onPick={setHeight} options={[3, 4, 5, 6, 7, 8, 10].map((v) => ({ v, label: t(`${v} ft`, `${v} फ़ुट`) }))} />
        <Picks
          legend={t("Mesh opening (khana)", "जाली का खाना")}
          value={inch}
          onPick={(v) => {
            setInch(v);
            const wires = MESHES.find((m) => m.inch === v)!.wires;
            if (!wires.includes(wire)) setWire(3);
          }}
          options={MESHES.map((m) => ({ v: m.inch, label: t(`${m.inch} in`, `${m.inch} इंच`) }))}
        />
        <Picks legend={t("Wire thickness", "तार की मोटाई")} value={wire} onPick={setWire} options={mesh.wires.map((v) => ({ v, label: `${v} mm` }))} />
        <ExtraPicks value={extra} onPick={setExtra} />
      </div>
      <Answer
        type="chain_link"
        items={items}
        what={t(`Chain link jali, ${height} ft high, ${mesh.en} mesh, ${wire} mm wire`, `चेन लिंक जाली, ${height} फ़ुट ऊँची, ${inch} इंच खाना, ${wire} mm तार`)}
        how={how}
        own={r ? [{ key: "jali", name: t("Chain link", "चेन लिंक"), per: t("per kg", "प्रति किलो"), low: r.kg, high: r.kg }] : []}
        wait={total > 0 ? t("The gate is wider than the fence. Please check the measurements.", "गेट फेंस से चौड़ा है। नाप एक बार फिर देख लीजिए।") : t("Type the length of the fence.", "फेंस की लंबाई लिखिए।")}
        lines={
          r && [
            { label: t(`Rolls of ${ROLL_METRES} m`, `${ROLL_METRES} मीटर के रोल`), value: num(r.rolls) },
            { label: t("Jali in those rolls", "इन रोल में जाली"), value: t(`${num(sqft)} sq ft`, `${num(sqft)} वर्ग फ़ुट`) },
            { label: t("Weight, about", "वज़न, लगभग"), value: t(`${num(r.kg)} kg`, `${num(r.kg)} किलो`) },
            ...(rate
              ? [
                  { label: t("Approx. cost of the jali", "जाली की लगभग लागत"), value: costRange(rate, r.kg, r.kg) },
                  { label: t("Per sq ft", "प्रति वर्ग फ़ुट"), value: costRange(rate, r.kg / sqft, r.kg / sqft) },
                ]
              : []),
          ]
        }
        ask={t(`Hi, I need chain link, ${height} ft high, ${mesh.en} mesh, ${wire} mm wire:`, `नमस्ते, मुझे चेन लिंक जाली चाहिए, ${height} फ़ुट ऊँची, ${inch} इंच खाना, ${wire} mm तार:`)}
        note={t(
          "The weight is worked out from the mesh and the wire, with 5% for the bends and edges, for GI chain link. The roll is weighed at the counter and that weight decides the bill. Posts, line wire and fixing are extra.",
          "वज़न खाने और तार से निकाला गया है, मोड़ और किनारों का 5% जोड़कर, जीआई चेन लिंक के लिए। रोल काउंटर पर तौला जाता है और बिल उसी वज़न से बनता है। पोस्ट, लाइन तार और लगाने का खर्च अलग।",
        )}
      />
    </Card>
  );
}
