"use client";

import { useState } from "react";
import { estimate } from "./CalcAsk";
import { Answer, Card, Num, Picks, num } from "./parts";
import type { EnquiryItem } from "@/lib/enquiry";
import { useT } from "@/lib/i18n";
import { readNumber, toMetres, type LengthUnit } from "@/lib/calculators";
import { SHEET_DENSITY, UNITS, meshOpening, openShare, weldmeshKg, wovenOpenArea, type HolePattern, type SheetMetal } from "@/lib/weights";

const kgSay = (kg: number) => num(kg, kg < 100 ? 1 : 0);

export function WeldmeshCalculator({ start = "gi" }: { start?: "gi" | "ms" }) {
  const t = useT();
  const [metal, setMetal] = useState<"gi" | "ms">(start);
  const [a, setA] = useState("50");
  const [b, setB] = useState("50");
  const [wire, setWire] = useState(3);
  const [unit, setUnit] = useState<LengthUnit>("ft");
  const [width, setWidth] = useState("4");
  const [length, setLength] = useState("");
  const [count, setCount] = useState("1");

  const [o1, o2] = [readNumber(a), readNumber(b)];
  const pieces = Math.floor(readNumber(count));
  const area = toMetres(readNumber(width), unit) * toMetres(readNumber(length), unit) * pieces;
  const fits = o1 >= 5 && o2 >= 5 && o1 <= 300 && o2 <= 300;
  const per = fits ? weldmeshKg(o1, o2, wire) : 0;
  const ok = fits && area > 0;
  const u = unit === "ft" ? t("ft", "फ़ुट") : t("m", "मीटर");
  const opening = `${num(o1, 1)} x ${num(o2, 1)} mm`;
  const piece = [`${width} x ${length} ${unit}`, `${width} x ${length} ${unit === "ft" ? "फीट" : "मीटर"}`];
  const items: EnquiryItem[] = ok
    ? [{ slug: `${metal}-weldmesh`, specs: [{ k: "opening", en: opening, hi: opening }, { k: "wire", en: `${wire} mm`, hi: `${wire} mm` }, estimate(`${opening}, ${wire} mm, piece ${piece[0]}, ${kgSay(per * area)} kg`, `${opening}, ${wire} mm, पीस ${piece[1]}, ${kgSay(per * area)} किलो`)], amount: num(pieces), unit: "piece" }]
    : [];

  return (
    <Card type="weldmesh">
      <Picks legend={t("Which weldmesh?", "कौन सी वेल्डमेश?")} value={metal} onPick={setMetal} options={[{ v: "gi", label: t("GI", "जीआई") }, { v: "ms", label: t("MS (black)", "एमएस (काली)") }]} />
      <div className="calc-nums">
        <Num label={t("Opening, one way (mm)", "खाना, एक तरफ़ (mm)")} value={a} onType={setA} />
        <Num label={t("Opening, other way (mm)", "खाना, दूसरी तरफ़ (mm)")} value={b} onType={setB} />
      </div>
      <div className="calc-more">
        <Picks legend={t("Wire thickness", "तार की मोटाई")} value={wire} onPick={setWire} options={[2, 2.5, 3, 4, 5, 6].map((v) => ({ v, label: `${v} mm` }))} />
        <Picks legend={t("Sheet or roll measured in", "शीट या रोल का नाप किसमें है?")} value={unit} onPick={setUnit} options={[{ v: "ft", label: t("Feet", "फ़ुट") }, { v: "m", label: t("Metres", "मीटर") }]} />
      </div>
      <div className="calc-nums">
        <Num label={t(`Width or height (${u})`, `चौड़ाई या ऊँचाई (${u})`)} value={width} onType={setWidth} />
        <Num label={t(`Length (${u})`, `लंबाई (${u})`)} value={length} onType={setLength} />
        <Num label={t("How many?", "कितने?")} value={count} onType={setCount} />
      </div>
      <Answer
        type="weldmesh"
        items={items}
        wait={fits ? t("Type the width, the length and how many.", "चौड़ाई, लंबाई और गिनती लिखिए।") : t("Type the opening in mm, from 5 to 300.", "खाना mm में लिखिए, 5 से 300 तक।")}
        lines={
          ok
            ? [
                { label: t("Weight, about", "वज़न, लगभग"), value: t(`${kgSay(per * area)} kg`, `${kgSay(per * area)} किलो`) },
                { label: t("Area", "एरिया"), value: t(`${num(area / UNITS.area.sqft)} sq ft`, `${num(area / UNITS.area.sqft)} वर्ग फ़ुट`) },
                { label: t("Per sq m", "प्रति वर्ग मीटर"), value: t(`${num(per, 2)} kg`, `${num(per, 2)} किलो`) },
              ]
            : null
        }
        ask={t(`Hi, I need ${metal === "gi" ? "GI" : "MS"} weldmesh, ${opening} opening, ${wire} mm wire, ${num(pieces)} of ${piece[0]}:`, `नमस्ते, मुझे ${metal === "gi" ? "जीआई" : "एमएस"} वेल्डमेश चाहिए, खाना ${opening}, तार ${wire} mm, ${piece[1]} के ${num(pieces)} पीस:`)}
        note={t(
          "The opening is the clear gap between two wires. The weight is plain steel, before zinc or edge wires, so a weighed roll differs a little. Not every opening is made in every wire; we confirm yours with the rate. For a slab, follow the structural drawing.",
          "खाना यानी दो तारों के बीच की खुली जगह। वज़न सादे स्टील का है, जिंक और किनारे के तार से पहले, इसलिए तौला हुआ रोल थोड़ा अलग होगा। हर खाना हर तार में नहीं बनता; आपका साइज़ हम रेट के साथ पक्का करते हैं। स्लैब के लिए स्ट्रक्चरल ड्रॉइंग मानिए।",
        )}
      />
    </Card>
  );
}

const PATTERNS: { v: HolePattern; en: string; hi: string; spec: [string, string] }[] = [
  { v: "round60", en: "Round, staggered", hi: "गोल, तिरछी कतार", spec: ["Round holes", "गोल छेद"] },
  { v: "round90", en: "Round, straight", hi: "गोल, सीधी कतार", spec: ["Round holes", "गोल छेद"] },
  { v: "square", en: "Square, straight", hi: "चौकोर, सीधी कतार", spec: ["Square holes", "चौकोर छेद"] },
  { v: "hex", en: "Hexagon", hi: "छह कोने वाले", spec: ["Hexagonal", "छह कोने वाले"] },
];

export function PerforatedCalculator({ start = "ms" }: { start?: "ms" | "gi" }) {
  const t = useT();
  const [metal, setMetal] = useState<SheetMetal>(start);
  const [pattern, setPattern] = useState<HolePattern>("round60");
  const [hole, setHole] = useState("5");
  const [pitch, setPitch] = useState("8");
  const [thick, setThick] = useState("1");
  const [width, setWidth] = useState("4");
  const [length, setLength] = useState("8");
  const [count, setCount] = useState("1");

  const [d, p, th] = [readNumber(hole), readNumber(pitch), readNumber(thick)];
  const pieces = Math.floor(readNumber(count));
  const share = openShare(pattern, d, p);
  const area = readNumber(width) * readNumber(length) * UNITS.area.sqft * pieces;
  const ok = share !== null && th > 0 && th <= 12 && area > 0;
  const plain = SHEET_DENSITY[metal] * th * area;
  const kind = PATTERNS.find((x) => x.v === pattern)!;
  const sheet = [`${width} x ${length} ft`, `${width} x ${length} फीट`];
  const sold = metal === "ms" || metal === "gi";
  const items: EnquiryItem[] =
    ok && sold
      ? [{ slug: `${metal}-perforated-sheet`, specs: [{ k: "thickness", en: `${th} mm`, hi: `${th} mm` }, { k: "pattern", en: kind.spec[0], hi: kind.spec[1] }, { k: "hole", en: `${d} mm`, hi: `${d} mm` }, estimate(`pitch ${p} mm, sheet ${sheet[0]}, ${kgSay(plain * (1 - share))} kg punched`, `पिच ${p} mm, शीट ${sheet[1]}, छेद के बाद ${kgSay(plain * (1 - share))} किलो`)], amount: num(pieces), unit: "piece" }]
      : [];
  const metals: { v: SheetMetal; label: string }[] = [{ v: "ms", label: t("MS", "एमएस") }, { v: "gi", label: t("GI", "जीआई") }, { v: "ss", label: t("SS 304", "एसएस 304") }, { v: "al", label: t("Aluminium", "एल्युमिनियम") }];
  const name = metals.find((x) => x.v === metal)!.label;

  return (
    <Card type="perforated_sheet">
      <Picks legend={t("Metal", "मटीरियल")} value={metal} onPick={setMetal} options={metals} />
      <Picks legend={t("Holes", "छेद")} value={pattern} onPick={setPattern} options={PATTERNS.map((x) => ({ v: x.v, label: t(x.en, x.hi) }))} />
      <div className="calc-nums">
        <Num label={t("Hole size (mm)", "छेद का साइज़ (mm)")} value={hole} onType={setHole} />
        <Num label={t("Pitch, centre to centre (mm)", "पिच, बीच से बीच (mm)")} value={pitch} onType={setPitch} />
        <Num label={t("Thickness (mm)", "मोटाई (mm)")} value={thick} onType={setThick} />
        <Num label={t("Sheet width (ft)", "शीट की चौड़ाई (फ़ुट)")} value={width} onType={setWidth} />
        <Num label={t("Sheet length (ft)", "शीट की लंबाई (फ़ुट)")} value={length} onType={setLength} />
        <Num label={t("How many?", "कितनी?")} value={count} onType={setCount} />
      </div>
      <Answer
        type="perforated_sheet"
        items={items}
        wait={
          d && p && share === null
            ? t("The pitch must be bigger than the hole, or no metal is left between them.", "पिच छेद से बड़ी होनी चाहिए, नहीं तो बीच में धातु बचेगी ही नहीं।")
            : t("Type the hole, the pitch, the thickness (up to 12 mm) and the sheet size.", "छेद, पिच, मोटाई (12 mm तक) और शीट का साइज़ लिखिए।")
        }
        lines={
          ok
            ? [
                { label: t("Open area", "खुला हिस्सा"), value: `${num(share * 100)}%` },
                { label: t("Weight after punching, about", "छेद के बाद वज़न, लगभग"), value: t(`${kgSay(plain * (1 - share))} kg`, `${kgSay(plain * (1 - share))} किलो`) },
                { label: t("Plain sheet, before punching", "सादी शीट, छेद से पहले"), value: t(`${kgSay(plain)} kg`, `${kgSay(plain)} किलो`) },
              ]
            : null
        }
        ask={t(`Hi, I need perforated sheet: ${name}, ${th} mm, ${kind.en.toLowerCase()} holes ${d} mm at ${p} mm pitch, ${num(pieces)} of ${sheet[0]}:`, `नमस्ते, मुझे छेद वाली शीट चाहिए: ${name}, ${th} mm, ${d} mm के ${kind.hi} छेद, पिच ${p} mm, ${sheet[1]} की ${num(pieces)} शीट:`)}
        note={
          <>
            {ok && d < th && t("The hole is smaller than the sheet is thick. Many punches cannot make that, so ask first. ", "छेद शीट की मोटाई से छोटा है। कई मशीनें ऐसा छेद नहीं कर पातीं, इसलिए पहले पूछ लीजिए। ")}
            {!sold && t("MS and GI are the sheets on our list. For this metal, ask us first. ", "हमारी लिस्ट में एमएस और जीआई शीट हैं। इस धातु के लिए पहले पूछिए। ")}
            {t(
              "As if holes ran to every edge. A sheet with a plain border is less open and a little heavier. Ask whether a per-kg rate is on the plain or the punched weight.",
              "यह हिसाब ऐसे है जैसे छेद हर किनारे तक हों। सादे बॉर्डर वाली शीट कम खुली और थोड़ी भारी होती है। प्रति किलो रेट सादे वज़न पर है या छेद के बाद के वज़न पर, यह पूछ लीजिए।",
            )}
          </>
        }
      />
    </Card>
  );
}

export function MeshCountCalculator() {
  const t = useT();
  const [count, setCount] = useState("");
  const [wire, setWire] = useState("");
  const [c, w] = [readNumber(count), readNumber(wire)];
  const o = meshOpening(c, w);
  return (
    <Card type="mesh_count">
      <div className="calc-nums !mt-0">
        <Num label={t("Mesh count (holes per inch)", "मेश काउंट (एक इंच में खाने)")} value={count} onType={setCount} />
        <Num label={t("Wire thickness (mm)", "तार की मोटाई (mm)")} value={wire} onType={setWire} />
      </div>
      <Answer
        type="mesh_count"
        items={[]}
        wait={c && w ? t("That wire is too thick for this count: no hole is left. Please check both numbers.", "इस काउंट के लिए तार बहुत मोटा है: खाना बचता ही नहीं। दोनों नंबर फिर देखिए।") : t("Type the count and the wire thickness.", "काउंट और तार की मोटाई लिखिए।")}
        lines={
          o
            ? [
                { label: t("Clear opening", "खुला खाना"), value: `${num(o, 2)} mm` },
                { label: t("Open area", "खुला हिस्सा"), value: `${num(wovenOpenArea(o, w) * 100)}%` },
              ]
            : null
        }
        ask={t(`Hi, I need wire mesh, ${count} mesh, ${wire} mm wire:`, `नमस्ते, मुझे तार जाली चाहिए, ${count} मेश, ${wire} mm तार:`)}
        note={t("For square woven mesh with the same count both ways. Opening = 25.4 ÷ count − wire, in mm.", "चौकोर बुनी जाली के लिए, जिसमें दोनों तरफ़ काउंट एक जैसा हो। खाना = 25.4 ÷ काउंट − तार, mm में।")}
      />
    </Card>
  );
}
