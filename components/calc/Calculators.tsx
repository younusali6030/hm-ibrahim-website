"use client";

import { useState, type ReactNode } from "react";
import { CalcAsk, estimate } from "./CalcAsk";
import type { EnquiryItem } from "@/lib/enquiry";
import { useT } from "@/lib/i18n";
import {
  BINDING_GAUGES,
  GI_GAUGES,
  ROLL_METRES,
  SWG_MM,
  coverBlocks,
  fence,
  net,
  readNumber,
  toMetres,
  wireKgPerMetre,
  type LengthUnit,
  type Swg,
} from "@/lib/calculators";
import "./calc.css";

const num = (n: number, digits = 0) => n.toLocaleString("en-IN", { maximumFractionDigits: digits });

function Picks<V extends string | number>({ legend, value, options, onPick }: { legend: string; value: V; options: { v: V; label: string }[]; onPick: (v: V) => void }) {
  return (
    <fieldset>
      <legend>{legend}</legend>
      <div className="calc-picks">
        {options.map((o) => (
          <button key={o.v} type="button" aria-pressed={o.v === value} onClick={() => onPick(o.v)}>
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function Num({ label, value, onType, placeholder = "0" }: { label: string; value: string; onType: (v: string) => void; placeholder?: string }) {
  return (
    <label>
      {label}
      <input type="text" inputMode="decimal" autoComplete="off" maxLength={8} placeholder={placeholder} value={value} onChange={(e) => onType(e.target.value)} />
    </label>
  );
}

type Line = { label: string; value: string };

/** The answer, straight away, and the ways to send the same list to the shop. */
function Answer({ type, lines, items, wait, ask, note }: { type: string; lines: Line[] | null; items: EnquiryItem[]; wait: string; ask: string; note: ReactNode }) {
  const t = useT();
  const list = lines?.map((l) => `${l.label}: ${l.value}`) ?? [];
  const message = [ask, ...list, t("What is today's rate?", "आज का रेट क्या है?")].join("\n");
  return (
    <div className="barcalc-sum calc-answer">
      <div role="status">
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
          <p className="calc-wait">{wait}</p>
        )}
      </div>
      {lines && (
        <div className="barcalc-go">
          <CalcAsk type={type} items={items} message={message} />
        </div>
      )}
      <p className="calc-note">{note}</p>
    </div>
  );
}

export function FenceCalculator() {
  const t = useT();
  const [unit, setUnit] = useState<LengthUnit>("ft");
  const [length, setLength] = useState("");
  const [width, setWidth] = useState("");
  const [gate, setGate] = useState("");
  const [height, setHeight] = useState(5);
  const [lines, setLines] = useState(2);
  const [spacing, setSpacing] = useState(2.5);

  const l = readNumber(length);
  const w = readNumber(width);
  const u = unit === "ft" ? t("ft", "फ़ुट") : t("m", "मीटर");
  // Only a length typed: one straight side, not a plot.
  const total = w ? 2 * (l + w) : l;
  const r = l ? fence({ perimeter: toMetres(total, unit), gates: toMetres(readNumber(gate), unit), spacing, lines, mesh: height > 0 }) : null;
  const m = t("m", "मीटर");
  const runs = r && (unit === "ft" ? [`${num(r.run / 0.3048)} ft`, `${num(r.run / 0.3048)} फीट`] : [`${num(r.run)} m`, `${num(r.run)} मीटर`]);
  const about = r && runs && estimate(`${runs[0]} of fence, ${num(r.posts)} posts`, `${runs[1]} फेंस, ${num(r.posts)} पोस्ट`);
  const items: EnquiryItem[] = r && about
    ? [
        ...(r.rolls ? [{ slug: "chain-link-fencing", specs: [{ k: "height" as const, en: `${height} ft`, hi: `${height} फीट` }, { k: "bundle" as const, en: `${ROLL_METRES} m`, hi: `${ROLL_METRES} मीटर` }, about], amount: num(r.rolls), unit: "roll" as const }] : []),
        ...(r.barbed ? [{ slug: "barbed-wire", specs: [estimate(`${lines} ${lines === 1 ? "line" : "lines"}, ${runs![0]} of fence${r.rolls ? "" : `, ${num(r.posts)} posts`}`, `${lines} लाइन, ${runs![1]} फेंस${r.rolls ? "" : `, ${num(r.posts)} पोस्ट`}`)], amount: num(r.barbed), unit: "metre" as const }] : []),
      ]
    : [];

  return (
    <div className="barcalc surface-dark" data-track="fence_calculator">
      <Picks legend={t("Measure in", "नाप किसमें है?")} value={unit} onPick={setUnit} options={[{ v: "ft", label: t("Feet", "फ़ुट") }, { v: "m", label: t("Metres", "मीटर") }]} />
      <div className="calc-nums">
        <Num label={t(`Plot length (${u})`, `प्लॉट की लंबाई (${u})`)} value={length} onType={setLength} />
        <Num label={t(`Plot width (${u})`, `प्लॉट की चौड़ाई (${u})`)} value={width} onType={setWidth} />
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
          options={[2.5, 3].map((s) => ({ v: s, label: t(`${s} m (about ${s === 3 ? 10 : 8} ft)`, `${s} मीटर (लगभग ${s === 3 ? 10 : 8} फ़ुट)`) }))}
        />
      </div>
      <Answer
        type="fence"
        items={items}
        wait={
          l
            ? t("The gate is wider than the fence. Please check the measurements.", "गेट फेंस से चौड़ा है। नाप एक बार फिर देख लीजिए।")
            : t("Type the length and width of the plot. For one straight side, type only the length.", "प्लॉट की लंबाई और चौड़ाई लिखिए। सिर्फ़ एक सीधी तरफ़ के लिए केवल लंबाई लिखिए।")
        }
        lines={
          r && [
            { label: t("Fence length", "फेंस की लंबाई"), value: unit === "ft" ? `${num(r.run / 0.3048)} ${u} (${num(r.run)} ${m})` : `${num(r.run)} ${m}` },
            ...(r.rolls ? [{ label: t(`Chain link, ${height} ft high, ${ROLL_METRES} m rolls`, `चेन लिंक, ${height} फ़ुट ऊँची, ${ROLL_METRES} मीटर के रोल`), value: t(`${num(r.rolls)} ${r.rolls === 1 ? "roll" : "rolls"}`, `${num(r.rolls)} रोल`) }] : []),
            ...(r.barbed ? [{ label: t(`Barbed wire, ${lines} ${lines === 1 ? "line" : "lines"}`, `कांटेदार तार, ${lines} लाइन`), value: `${num(r.barbed)} ${m}` }] : []),
            { label: t("Posts", "पोस्ट"), value: num(r.posts) },
          ]
        }
        ask={t("Hi, I need material for a fence (worked out on your website):", "नमस्ते, मुझे फेंस के लिए माल चाहिए (आपकी वेबसाइट पर हिसाब लगाया है):")}
        note={t(
          "Approximate. Chain link has 5% extra for joints. Posts include 4 extra for corners and the gate. Barbed wire is sold by weight, so we tell you the kg with the rate.",
          "अनुमानित। चेन लिंक में जोड़ के लिए 5% अतिरिक्त है। पोस्ट में कोनों और गेट के 4 अतिरिक्त शामिल हैं। कांटेदार तार वज़न से बिकता है, इसलिए किलो हम रेट के साथ बताते हैं।",
        )}
      />
    </div>
  );
}

export function CoverBlockCalculator() {
  const t = useT();
  const [unit, setUnit] = useState<LengthUnit>("ft");
  const [area, setArea] = useState("");
  const [size, setSize] = useState(20);
  const [spacing, setSpacing] = useState(0.5);

  const a = readNumber(area);
  const u = unit === "ft" ? t("sq ft", "वर्ग फ़ुट") : t("sq m", "वर्ग मीटर");
  const blocks = a ? coverBlocks(unit === "ft" ? a * 0.3048 * 0.3048 : a, spacing) : 0;

  const items: EnquiryItem[] = blocks
    ? [{ slug: "concrete-cover-block", specs: [{ k: "cover", en: `${size} mm`, hi: `${size} mm` }, estimate(`slab of ${num(a, 1)} ${unit === "ft" ? "sq ft" : "sq m"}`, `${num(a, 1)} ${unit === "ft" ? "वर्ग फीट" : "वर्ग मीटर"} का स्लैब`)], amount: num(blocks), unit: "piece" }]
    : [];

  return (
    <div className="barcalc surface-dark" data-track="cover_block_calculator">
      <Picks legend={t("Measure in", "नाप किसमें है?")} value={unit} onPick={setUnit} options={[{ v: "ft", label: t("Square feet", "वर्ग फ़ुट") }, { v: "m", label: t("Square metres", "वर्ग मीटर") }]} />
      <div className="calc-nums">
        <Num label={t(`Slab area (${u})`, `स्लैब का एरिया (${u})`)} value={area} onType={setArea} />
      </div>
      <div className="calc-more">
        <Picks legend={t("Cover size on your drawing", "ड्रॉइंग में कवर का साइज़")} value={size} onPick={setSize} options={[20, 25, 30, 40, 50].map((s) => ({ v: s, label: `${s} mm` }))} />
        <Picks legend={t("One block every", "हर कितनी दूरी पर एक ब्लॉक")} value={spacing} onPick={setSpacing} options={[0.5, 0.75, 1].map((s) => ({ v: s, label: t(`${s} m`, `${s} मीटर`) }))} />
      </div>
      <Answer
        type="cover_block"
        items={items}
        wait={t("Type the slab area to see how many blocks you need.", "कितने ब्लॉक लगेंगे, यह देखने के लिए स्लैब का एरिया लिखिए।")}
        lines={
          blocks
            ? [
                { label: t("Slab area", "स्लैब का एरिया"), value: `${num(a, 1)} ${u}` },
                { label: t(`Cover blocks, ${size} mm`, `कवर ब्लॉक, ${size} mm`), value: t(`about ${num(blocks)}`, `लगभग ${num(blocks)}`) },
              ]
            : null
        }
        ask={t("Hi, I need cover blocks for a slab:", "नमस्ते, मुझे स्लैब के लिए कवर ब्लॉक चाहिए:")}
        note={t(
          "For ordering only, with 10% extra. Slab only: beams and columns need their own blocks. Your engineer's drawing decides the cover and the spacing.",
          "सिर्फ़ ऑर्डर के अंदाज़े के लिए, 10% अतिरिक्त के साथ। केवल स्लैब के लिए: बीम और कॉलम के ब्लॉक अलग लगेंगे। कवर और दूरी आपके इंजीनियर की ड्रॉइंग से तय होती है।",
        )}
      />
    </div>
  );
}

export function NetCalculator() {
  const t = useT();
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [count, setCount] = useState("1");

  const n = Math.floor(readNumber(count));
  const w = readNumber(width);
  const h = readNumber(height);
  const r = net(w, h, n);
  const ft = t("ft", "फ़ुट");

  const items: EnquiryItem[] = r
    ? [{ slug: "pigeon-nets", specs: [{ k: "size", en: `${num(r.w, 1)} x ${num(r.h, 1)} ft`, hi: `${num(r.w, 1)} x ${num(r.h, 1)} फीट` }, estimate(`for an opening of ${num(w, 1)} x ${num(h, 1)} ft`, `${num(w, 1)} x ${num(h, 1)} फीट की खुली जगह के लिए`)], amount: num(n), unit: "piece" }]
    : [];

  return (
    <div className="barcalc surface-dark" data-track="pigeon_net_calculator">
      <div className="calc-nums !mt-0">
        <Num label={t("Opening width (ft)", "खुले हिस्से की चौड़ाई (फ़ुट)")} value={width} onType={setWidth} />
        <Num label={t("Opening height (ft)", "खुले हिस्से की ऊँचाई (फ़ुट)")} value={height} onType={setHeight} />
        <Num label={t("How many like this?", "ऐसे कितने?")} value={count} onType={setCount} />
      </div>
      <Answer
        type="pigeon_net"
        items={items}
        wait={t("Type the width and height of the balcony or window opening.", "बालकनी या खिड़की के खुले हिस्से की चौड़ाई और ऊँचाई लिखिए।")}
        lines={
          r && [
            { label: t("Opening", "खुला हिस्सा"), value: `${num(w, 1)} x ${num(h, 1)} ${ft}` },
            { label: t("Net to order", "जाली मँगाइए"), value: `${num(r.w, 1)} x ${num(r.h, 1)} ${ft}` },
            ...(n > 1 ? [{ label: t("Pieces", "पीस"), value: num(n) }] : []),
            { label: t("Total net", "कुल जाली"), value: t(`${num(r.area)} sq ft`, `${num(r.area)} वर्ग फ़ुट`) },
          ]
        }
        ask={t("Hi, I need pigeon net:", "नमस्ते, मुझे कबूतर जाली चाहिए:")}
        note={
          r?.joined
            ? t("Our net comes up to 20 ft wide, so this opening needs two pieces joined. Send us the size and we will work it out.", "हमारी जाली 20 फ़ुट तक चौड़ी आती है, इसलिए यहाँ दो टुकड़े जोड़ने होंगे। साइज़ भेजिए, हम हिसाब बता देंगे।")
            : t("6 inches are added on every side so the net can be pulled tight. We cut it to size. We sell the net; we do not fit it.", "जाली कसकर खिंच सके, इसलिए हर तरफ़ 6 इंच जोड़े गए हैं। हम नाप से काटकर देते हैं। हम जाली बेचते हैं, लगाते नहीं।")
        }
      />
    </div>
  );
}

export function WireCalculator({ start = "gi" }: { start?: "gi" | "binding" }) {
  const t = useT();
  const [kind, setKind] = useState<"gi" | "binding">(start);
  const [swg, setSwg] = useState<Swg>(start === "gi" ? 12 : 18);
  const [from, setFrom] = useState<"m" | "kg">("m");
  const [amount, setAmount] = useState("");

  const gauges = kind === "gi" ? GI_GAUGES : BINDING_GAUGES;
  const n = readNumber(amount);
  const per = wireKgPerMetre(swg);
  const metres = from === "m" ? n : n / per;
  const kilos = from === "kg" ? n : n * per;
  const kg = t("kg", "किलो");
  const m = t("m", "मीटर");
  const wire = kind === "gi" ? t("GI wire", "जीआई तार") : t("Binding wire", "बाइंडिंग तार");
  const lines: Line[] = [
    { label: t("Length", "लंबाई"), value: `${num(metres)} ${m}` },
    { label: t("Weight", "वज़न"), value: `${num(kilos, kilos < 100 ? 1 : 0)} ${kg}` },
  ];

  const gauge = `${swg} SWG (${SWG_MM[swg]} mm)`;
  const items: EnquiryItem[] = n
    ? [
        {
          slug: kind === "gi" ? "gi-wire" : "binding-wire",
          specs: [{ k: "gauge", en: gauge, hi: gauge }, ...(from === "m" ? [estimate(`weight of ${num(metres)} m of wire`, `${num(metres)} मीटर तार का वज़न`)] : [])],
          amount: num(kilos, kilos < 100 ? 1 : 0),
          unit: "kg",
        },
      ]
    : [];

  return (
    <div className="barcalc surface-dark" data-track="wire_calculator">
      <Picks
        legend={t("Which wire?", "कौन सा तार?")}
        value={kind}
        onPick={(k) => {
          setKind(k);
          if (k === "binding" && !BINDING_GAUGES.includes(swg)) setSwg(18);
        }}
        options={[{ v: "gi", label: t("GI wire", "जीआई तार") }, { v: "binding", label: t("Binding wire", "बाइंडिंग तार") }]}
      />
      <Picks legend={t("Gauge", "गेज")} value={swg} onPick={setSwg} options={gauges.map((g) => ({ v: g, label: `${g} SWG` }))} />
      <Picks legend={t("What do you know?", "आपको क्या पता है?")} value={from} onPick={setFrom} options={[{ v: "m", label: t("Length", "लंबाई") }, { v: "kg", label: t("Weight", "वज़न") }]} />
      <div className="calc-nums">
        <Num label={from === "m" ? t("Metres of wire", "कितने मीटर तार") : t("Kilos of wire", "कितने किलो तार")} value={amount} onType={setAmount} />
      </div>
      <Answer
        type="wire"
        items={items}
        wait={from === "m" ? t("Type the metres to see the weight.", "वज़न देखने के लिए मीटर लिखिए।") : t("Type the kilos to see the length.", "लंबाई देखने के लिए किलो लिखिए।")}
        lines={n ? (from === "m" ? [...lines].reverse() : lines) : null}
        ask={t(`Hi, I need ${wire}, ${swg} SWG (${SWG_MM[swg]} mm):`, `नमस्ते, मुझे ${wire} चाहिए, ${swg} SWG (${SWG_MM[swg]} mm):`)}
        note={t(
          `${swg} SWG is ${SWG_MM[swg]} mm. The weight is theoretical, so the weighed coil can differ a little.`,
          `${swg} SWG यानी ${SWG_MM[swg]} mm। वज़न हिसाब से निकला है, इसलिए तौला हुआ कॉइल थोड़ा अलग हो सकता है।`,
        )}
      />
    </div>
  );
}
