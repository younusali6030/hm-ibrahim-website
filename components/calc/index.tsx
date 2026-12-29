import type { ReactNode } from "react";
import Link from "@/components/LocaleLink";
import { BarCalculator } from "@/components/blog/BarCalculator";
import { rateOf } from "@/lib/sizeTables";
import { CoverBlockCalculator, NetCalculator, WireCalculator } from "./Calculators";
import { BarbedWireCalculator, ChainLinkCalculator, FenceCalculator } from "./FencingCalculators";
import { VisitShop, WhichMesh } from "./GuideAsk";
import { ExpandedCalculator, MeshCountCalculator, PerforatedCalculator, WeldmeshCalculator } from "./SheetCalculators";
import { SteelCalculator, type SteelShape } from "./SteelCalculators";
import type { Lang } from "@/lib/locale";

/**
 * The rates are read while the page is drawn, never once at the top of the file: a rate that has run out must leave the
 * calculator on the same night it leaves the product page (lib/prices.ts).
 */
const kgRate = (slug: string) => {
  const r = rateOf(slug, "kg");
  return r && { low: r.low, high: r.high };
};
const fence = () => <FenceCalculator barbedRate={kgRate("barbed-wire")} />;
const barbed = () => <BarbedWireCalculator rate={kgRate("barbed-wire")} />;
const chain = () => <ChainLinkCalculator rate={kgRate("chain-link-fencing")} />;
const steel = (start?: SteelShape) => (
  <SteelCalculator start={start} rates={{ angle: kgRate("ms-angles"), flat: kgRate("ms-flats"), channel: kgRate("ms-channels"), round: kgRate("ms-round-bars") }} />
);

/** A line on its own in a guide's Markdown, at the end of a section, puts that calculator (or question) there. */
export const GUIDE_CALCULATORS: Record<string, () => ReactNode> = {
  "<!-- bar-calculator -->": () => <BarCalculator />,
  "<!-- fence-calculator -->": fence,
  "<!-- barbed-wire-calculator -->": barbed,
  "<!-- chain-link-calculator -->": chain,
  "<!-- weldmesh-calculator -->": () => <WeldmeshCalculator />,
  "<!-- perforated-calculator -->": () => <PerforatedCalculator />,
  "<!-- expanded-calculator -->": () => <ExpandedCalculator />,
  "<!-- mesh-count-calculator -->": () => <MeshCountCalculator />,
  "<!-- steel-calculator -->": () => steel(),
  "<!-- cover-block-calculator -->": () => <CoverBlockCalculator />,
  "<!-- net-calculator -->": () => <NetCalculator />,
  "<!-- wire-calculator -->": () => <WireCalculator />,
  "<!-- visit-shop -->": () => <VisitShop />,
  "<!-- which-mesh -->": () => <WhichMesh />,
};

/** On other websites (app/embed): the same calculators without our own approximate rates. */
export const EMBED_CALCULATORS: Record<string, () => ReactNode> = {
  ...GUIDE_CALCULATORS,
  "<!-- fence-calculator -->": () => <FenceCalculator barbedRate={null} />,
  "<!-- barbed-wire-calculator -->": () => <BarbedWireCalculator rate={null} />,
  "<!-- chain-link-calculator -->": () => <ChainLinkCalculator rate={null} />,
  "<!-- steel-calculator -->": () => <SteelCalculator rates={{}} />,
};

type Entry = { title: [string, string]; say: [string, string]; calc: () => ReactNode };

const steelSay: Entry["say"] = ["Pick the size, type the length and the pieces, and see the weight.", "साइज़ चुनिए, लंबाई और पीस लिखिए, और वज़न देखिए।"];
const meshSay: Entry["say"] = ["Type the opening, the wire and the size of the sheet or roll.", "खाना, तार और शीट या रोल का नाप लिखिए।"];
const sheetSay: Entry["say"] = ["Type the hole, the pitch and the thickness. See the open area and the weight.", "छेद, पिच और मोटाई लिखिए। खुला हिस्सा और वज़न देखिए।"];
const wireSay: Entry["say"] = ["Metres to kilos, or kilos to metres, for the gauge you need.", "जो गेज चाहिए उसके मीटर से किलो, या किलो से मीटर।"];

const PRODUCT_CALCULATORS: Record<string, Entry> = {
  "chain-link-fencing": {
    title: ["Chain link calculator", "चेन लिंक कैलकुलेटर"],
    say: ["Type the length of your fence. See the rolls and the weight, then send us the list for the rate.", "अपनी फेंस की लंबाई लिखिए। रोल और वज़न देखिए, फिर रेट के लिए लिस्ट हमें भेज दीजिए।"],
    calc: chain,
  },
  "barbed-wire": {
    title: ["Barbed wire calculator", "कांटेदार तार कैलकुलेटर"],
    say: ["Type the length of your boundary. See the metres, the weight and the coils, then send us the list.", "अपनी बाउंड्री की लंबाई लिखिए। मीटर, वज़न और कॉइल देखिए, फिर लिस्ट हमें भेज दीजिए।"],
    calc: barbed,
  },
  "gi-weldmesh": { title: ["Weldmesh weight calculator", "वेल्डमेश वज़न कैलकुलेटर"], say: meshSay, calc: () => <WeldmeshCalculator /> },
  "ms-weldmesh": { title: ["Weldmesh weight calculator", "वेल्डमेश वज़न कैलकुलेटर"], say: meshSay, calc: () => <WeldmeshCalculator start="ms" /> },
  "gi-perforated-sheet": { title: ["Perforated sheet calculator", "छेद वाली शीट का कैलकुलेटर"], say: sheetSay, calc: () => <PerforatedCalculator start="gi" /> },
  "ms-perforated-sheet": { title: ["Perforated sheet calculator", "छेद वाली शीट का कैलकुलेटर"], say: sheetSay, calc: () => <PerforatedCalculator /> },
  "expanded-metal-mesh": {
    title: ["Expanded metal weight calculator", "एक्सपैंडेड मेटल वज़न कैलकुलेटर"],
    say: ["Type the thickness, the strand and the sheet size, and see the weight.", "मोटाई, पट्टी की चौड़ाई और शीट का साइज़ लिखिए, और वज़न देखिए।"],
    calc: () => <ExpandedCalculator />,
  },
  "ms-angles": { title: ["Angle weight calculator", "एंगल वज़न कैलकुलेटर"], say: steelSay, calc: () => steel("angle") },
  "ms-flats": { title: ["Flat bar weight calculator", "पट्टी वज़न कैलकुलेटर"], say: steelSay, calc: () => steel("flat") },
  "ms-channels": { title: ["Channel weight calculator", "चैनल वज़न कैलकुलेटर"], say: steelSay, calc: () => steel("channel") },
  "ms-round-bars": { title: ["Round bar weight calculator", "गोल सरिया वज़न कैलकुलेटर"], say: steelSay, calc: () => steel("round") },
  "tmt-bars": {
    title: ["Sariya weight calculator", "सरिया वज़न कैलकुलेटर"],
    say: ["Type how many bars you need of each size and see the total weight.", "हर साइज़ की कितनी छड़ें चाहिए, लिखिए और कुल वज़न देखिए।"],
    calc: () => <BarCalculator />,
  },
  "concrete-cover-block": {
    title: ["Cover block calculator", "कवर ब्लॉक कैलकुलेटर"],
    say: ["Type the slab area and see about how many blocks to order.", "स्लैब का एरिया लिखिए और देखिए कि लगभग कितने ब्लॉक मँगाने हैं।"],
    calc: () => <CoverBlockCalculator />,
  },
  "pigeon-nets": {
    title: ["Net size calculator", "जाली साइज़ कैलकुलेटर"],
    say: ["Type the size of the opening and see the net to order.", "खुले हिस्से का नाप लिखिए और देखिए कि कितनी जाली मँगानी है।"],
    calc: () => <NetCalculator />,
  },
  "gi-wire": { title: ["Wire weight calculator", "तार वज़न कैलकुलेटर"], say: wireSay, calc: () => <WireCalculator /> },
  "binding-wire": { title: ["Wire weight calculator", "तार वज़न कैलकुलेटर"], say: wireSay, calc: () => <WireCalculator start="binding" /> },
};

/** The calculator of a product page. Renders nothing for a product without one. */
export function ProductCalculator({ slug, lang }: { slug: string; lang: Lang }) {
  const c = PRODUCT_CALCULATORS[slug];
  if (!c) return null;
  const i = lang === "hi" ? 1 : 0;
  return (
    <section className="pd-calc" aria-labelledby="calc-heading">
      <div>
        <h2 id="calc-heading">{c.title[i]}</h2>
        <p>{c.say[i]}</p>
        <p>
          <Link href="/calculators" className="link">
            {["All calculators", "सारे कैलकुलेटर"][i]}
          </Link>
        </p>
      </div>
      {c.calc()}
    </section>
  );
}
