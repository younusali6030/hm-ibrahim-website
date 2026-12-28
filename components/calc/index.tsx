import type { ReactNode } from "react";
import { BarCalculator } from "@/components/blog/BarCalculator";
import { CoverBlockCalculator, FenceCalculator, NetCalculator, WireCalculator } from "./Calculators";
import { VisitShop, WhichMesh } from "./GuideAsk";
import type { Lang } from "@/lib/locale";

/** A line on its own in a guide's Markdown, at the end of a section, puts that calculator (or question) there. */
export const GUIDE_CALCULATORS: Record<string, ReactNode> = {
  "<!-- bar-calculator -->": <BarCalculator />,
  "<!-- fence-calculator -->": <FenceCalculator />,
  "<!-- cover-block-calculator -->": <CoverBlockCalculator />,
  "<!-- net-calculator -->": <NetCalculator />,
  "<!-- wire-calculator -->": <WireCalculator />,
  "<!-- visit-shop -->": <VisitShop />,
  "<!-- which-mesh -->": <WhichMesh />,
};

type Entry = { title: [string, string]; say: [string, string]; calc: ReactNode };

const fenceEntry: Entry = {
  title: ["Fence calculator", "फेंस कैलकुलेटर"],
  say: ["Type the size of your plot. See the rolls, wire and posts, then send us the list for the rate.", "अपने प्लॉट का नाप लिखिए। रोल, तार और पोस्ट की गिनती देखिए, फिर रेट के लिए लिस्ट हमें भेज दीजिए।"],
  calc: <FenceCalculator />,
};
const wireSay: Entry["say"] = ["Metres to kilos, or kilos to metres, for the gauge you need.", "जो गेज चाहिए उसके मीटर से किलो, या किलो से मीटर।"];

const PRODUCT_CALCULATORS: Record<string, Entry> = {
  "chain-link-fencing": fenceEntry,
  "barbed-wire": fenceEntry,
  "tmt-bars": {
    title: ["Sariya weight calculator", "सरिया वज़न कैलकुलेटर"],
    say: ["Type how many bars you need of each size and see the total weight.", "हर साइज़ की कितनी छड़ें चाहिए, लिखिए और कुल वज़न देखिए।"],
    calc: <BarCalculator />,
  },
  "concrete-cover-block": {
    title: ["Cover block calculator", "कवर ब्लॉक कैलकुलेटर"],
    say: ["Type the slab area and see about how many blocks to order.", "स्लैब का एरिया लिखिए और देखिए कि लगभग कितने ब्लॉक मँगाने हैं।"],
    calc: <CoverBlockCalculator />,
  },
  "pigeon-nets": {
    title: ["Net size calculator", "जाली साइज़ कैलकुलेटर"],
    say: ["Type the size of the opening and see the net to order.", "खुले हिस्से का नाप लिखिए और देखिए कि कितनी जाली मँगानी है।"],
    calc: <NetCalculator />,
  },
  "gi-wire": { title: ["Wire weight calculator", "तार वज़न कैलकुलेटर"], say: wireSay, calc: <WireCalculator /> },
  "binding-wire": { title: ["Wire weight calculator", "तार वज़न कैलकुलेटर"], say: wireSay, calc: <WireCalculator start="binding" /> },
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
      </div>
      {c.calc}
    </section>
  );
}
