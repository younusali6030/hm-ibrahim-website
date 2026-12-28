"use client";

import { useState } from "react";
import { estimate } from "./CalcAsk";
import { Answer, Card, Num, Picks, num, type Line } from "./parts";
import type { EnquiryItem } from "@/lib/enquiry";
import { useT } from "@/lib/i18n";
import { BINDING_GAUGES, GI_GAUGES, SWG_MM, coverBlocks, net, readNumber, wireKgPerMetre, type LengthUnit, type Swg } from "@/lib/calculators";
import { roundKg } from "@/lib/weights";
import "./calc.css";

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
    <Card type="cover_block">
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
    </Card>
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
    <Card type="pigeon_net">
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
    </Card>
  );
}

export function WireCalculator({ start = "gi" }: { start?: "gi" | "binding" }) {
  const t = useT();
  const [kind, setKind] = useState<"gi" | "binding">(start);
  const [swg, setSwg] = useState<Swg | 0>(start === "gi" ? 12 : 18);
  const [own, setOwn] = useState("");
  const [from, setFrom] = useState<"m" | "kg">("m");
  const [amount, setAmount] = useState("");

  const gauges = kind === "gi" ? GI_GAUGES : BINDING_GAUGES;
  const n = readNumber(amount);
  // 0: the customer's own diameter in mm. Above 12 mm it is a bar, not a wire.
  const typed = readNumber(own);
  const mm = swg ? SWG_MM[swg] : typed <= 12 ? typed : 0;
  const per = swg ? wireKgPerMetre(swg) : roundKg(mm);
  const metres = from === "m" ? n : n / per;
  const kilos = from === "kg" ? n : n * per;
  const kg = t("kg", "किलो");
  const m = t("m", "मीटर");
  const wire = kind === "gi" ? t("GI wire", "जीआई तार") : t("Binding wire", "बाइंडिंग तार");
  const lines: Line[] = [
    { label: t("Length", "लंबाई"), value: `${num(metres)} ${m}` },
    { label: t("Weight", "वज़न"), value: `${num(kilos, kilos < 100 ? 1 : 0)} ${kg}` },
  ];

  const gauge = swg ? `${swg} SWG (${mm} mm)` : `${mm} mm`;
  const ready = n > 0 && mm > 0;
  const items: EnquiryItem[] = ready
    ? [
        {
          slug: kind === "gi" ? "gi-wire" : "binding-wire",
          specs: [{ k: "gauge", en: gauge, hi: gauge, ...(swg ? {} : { own: true as const }) }, ...(from === "m" ? [estimate(`weight of ${num(metres)} m of wire`, `${num(metres)} मीटर तार का वज़न`)] : [])],
          amount: num(kilos, kilos < 100 ? 1 : 0),
          unit: "kg",
        },
      ]
    : [];

  return (
    <Card type="wire">
      <Picks
        legend={t("Which wire?", "कौन सा तार?")}
        value={kind}
        onPick={(k) => {
          setKind(k);
          if (k === "binding" && swg && !BINDING_GAUGES.includes(swg)) setSwg(18);
        }}
        options={[{ v: "gi", label: t("GI wire", "जीआई तार") }, { v: "binding", label: t("Binding wire", "बाइंडिंग तार") }]}
      />
      <Picks legend={t("Gauge", "गेज")} value={swg} onPick={setSwg} options={[...gauges.map((g) => ({ v: g as Swg | 0, label: `${g} SWG` })), { v: 0, label: t("Size in mm", "mm में साइज़") }]} />
      <Picks legend={t("What do you know?", "आपको क्या पता है?")} value={from} onPick={setFrom} options={[{ v: "m", label: t("Length", "लंबाई") }, { v: "kg", label: t("Weight", "वज़न") }]} />
      <div className="calc-nums">
        {!swg && <Num label={t("Wire thickness (mm)", "तार की मोटाई (mm)")} value={own} onType={setOwn} />}
        <Num label={from === "m" ? t("Metres of wire", "कितने मीटर तार") : t("Kilos of wire", "कितने किलो तार")} value={amount} onType={setAmount} />
      </div>
      <Answer
        type="wire"
        items={items}
        wait={!mm ? t("Type the wire thickness in mm, up to 12 mm.", "तार की मोटाई mm में लिखिए, 12 mm तक।") : from === "m" ? t("Type the metres to see the weight.", "वज़न देखने के लिए मीटर लिखिए।") : t("Type the kilos to see the length.", "लंबाई देखने के लिए किलो लिखिए।")}
        lines={ready ? (from === "m" ? [...lines].reverse() : lines) : null}
        ask={t(`Hi, I need ${wire}, ${gauge}:`, `नमस्ते, मुझे ${wire} चाहिए, ${gauge}:`)}
        note={t(
          `${swg ? `${swg} SWG is ${mm} mm. ` : ""}The weight is theoretical, so the weighed coil can differ a little.`,
          `${swg ? `${swg} SWG यानी ${mm} mm। ` : ""}वज़न हिसाब से निकला है, इसलिए तौला हुआ कॉइल थोड़ा अलग हो सकता है।`,
        )}
      />
    </Card>
  );
}
