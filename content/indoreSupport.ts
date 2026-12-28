import type { IndorePageSlug } from "@/content/indorePages";

/**
 * "Before you order" links on the /indore/* pages (TASK-047): the guide that answers the size question, and goods the
 * same job needs that the page does not already show as a tile. The Indore page stays the page that sells the product;
 * these links hand the reader (and Google) on to the page that owns the next question.
 *
 * Link text is the target page's own subject, at most 6 a page. tests/indoreSupport.test.mjs checks that every target
 * exists, in both languages, and that nothing repeats a product tile.
 */
export type SupportLink = { href: string; en: string; hi: string };

const tata: SupportLink = { href: "/brands/tata", en: "Authorised Tata Wiron dealer: the range we keep", hi: "अधिकृत टाटा वायरॉन डीलर: हमारे पास की रेंज" };
const posts: SupportLink = { href: "/products/ms-angles", en: "MS angles for fence posts", hi: "फेंसिंग के खंभों के लिए एमएस एंगल" };
const quantity: SupportLink = { href: "/blog/how-to-estimate-material-quantity-fencing", en: "Fencing calculator: posts, jali and wire per acre", hi: "फेंसिंग का हिसाब: 1 एकड़ में खंभे, जाली और तार" };
const meshOrChainLink: SupportLink = { href: "/blog/welded-wire-mesh-vs-chain-link", en: "Weldmesh or chain link: cost, openings and uses", hi: "वेल्डमेश या चेन लिंक: लागत, खाना और उपयोग" };
const farmPlan: SupportLink = { href: "/blog/farm-fencing-madhya-pradesh-posts-wire-angle-plan", en: "Farm fencing plan: posts, wire and angle", hi: "खेत की फेंसिंग का प्लान: खंभे, तार और एंगल" };
const perAcre: SupportLink = { href: "/blog/barbed-wire-fencing-cost-per-acre", en: "Barbed wire for 1 acre: kilos and coils", hi: "1 एकड़ में कितना कांटेदार तार: किलो और कॉइल" };
const chainWeight: SupportLink = { href: "/blog/chain-link-fencing-weight-cost-per-sq-ft", en: "Chain link weight per sq ft and per roll", hi: "चेन लिंक का वजन प्रति वर्ग फुट और प्रति रोल" };
const weldWeight: SupportLink = { href: "/blog/weldmesh-weight-chart-size-guide", en: "Weldmesh weight chart by opening and wire", hi: "खाने और तार से वेल्डमेश का वजन चार्ट" };
const meshCount: SupportLink = { href: "/blog/wire-mesh-count-opening-selection-guide", en: "Mesh count in mm, and which mesh for which job", hi: "मेश काउंट mm में, और किस काम की कौन सी जाली" };
const zinc: SupportLink = { href: "/blog/zinc-coating-fencing-wire-quality-check", en: "Zinc coating: what to check on fencing wire", hi: "जिंक कोटिंग: फेंसिंग तार में क्या देखें" };
const compareFences: SupportLink = { href: "/blog/best-farm-fencing-options-compared", en: "Farm fencing options compared", hi: "खेत की फेंसिंग के विकल्प" };
const barbedOrConcertina: SupportLink = { href: "/blog/barbed-wire-vs-concertina-wire", en: "Barbed wire or concertina wire", hi: "कांटेदार तार या कंसर्टिना तार" };
const steelMistakes: SupportLink = { href: "/blog/common-mistakes-buying-steel-sections", en: "Common mistakes when buying steel sections", hi: "स्टील सेक्शन खरीदते समय आम गलतियाँ" };
const storing: SupportLink = { href: "/blog/best-practices-storing-steel-wire-warehouse", en: "How to store steel and wire", hi: "स्टील और तार गोदाम में कैसे रखें" };
const gauge: SupportLink = { href: "/blog/wire-gauge-chart-swg-bwg-mm-guide", en: "Wire gauge chart: SWG and BWG in mm", hi: "तार गेज चार्ट: SWG और BWG, mm में" };
const weldingRods: SupportLink = { href: "/products/welding-rods", en: "Welding rods", hi: "वेल्डिंग रॉड" };
const cuttingDiscs: SupportLink = { href: "/products/cutting-discs-grinding-wheels", en: "Cutting discs and grinding wheels", hi: "कटिंग डिस्क और ग्राइंडिंग व्हील" };

export const indoreSupport: Record<IndorePageSlug, SupportLink[]> = {
  "tmt-bars": [
    { href: "/blog/tmt-bar-weight-chart-size-guide-indore", en: "TMT bar weight chart, 6 to 32 mm", hi: "सरिया का वजन चार्ट, 6 से 32 mm" },
    { href: "/blog/tmt-bar-rate-what-decides-sariya-price-indore", en: "How to compare two sariya quotes", hi: "सरिया के दो कोटेशन की तुलना कैसे करें" },
    { href: "/blog/how-to-choose-tmt-bars-indore", en: "Which sariya for a house: size and grade", hi: "घर के लिए कौन-सा सरिया लें: साइज़ और ग्रेड" },
    { href: "/products/binding-wire", en: "Binding wire for tying sariya", hi: "सरिया बाँधने का बाइंडिंग तार" },
    { href: "/products/concrete-cover-block", en: "Concrete cover blocks", hi: "कंक्रीट कवर ब्लॉक" },
    cuttingDiscs,
  ],
  "barbed-wire": [
    { href: "/blog/barbed-wire-price-per-kg-what-decides-the-rate", en: "Barbed wire: metres in a coil and cost per metre", hi: "कांटेदार तार: एक कॉइल में कितने मीटर, प्रति मीटर खर्च" },
    perAcre,
    barbedOrConcertina,
    tata,
    posts,
    { href: "/indore/fencing", en: "All fencing material in one place", hi: "फेंसिंग का सारा सामान एक जगह" },
  ],
  "chain-link-fencing-jaali": [chainWeight, meshOrChainLink, quantity, farmPlan, tata, posts],
  fencing: [quantity, compareFences, perAcre, farmPlan, barbedOrConcertina, tata],
  "gi-wire": [
    gauge,
    { href: "/blog/gi-wire-vs-ms-wire-binding-fencing", en: "GI wire or MS wire for binding and fencing", hi: "बाइंडिंग और फेंसिंग के लिए GI तार या MS तार" },
    zinc,
    storing,
    tata,
  ],
  "wire-mesh": [
    { href: "/blog/wire-mesh-supplier-indore-types-uses-prices", en: "Wire mesh types, uses and what sets the price", hi: "वायर मेश के प्रकार, उपयोग और दाम किससे तय होता है" },
    meshCount,
    meshOrChainLink,
    { href: "/products/aluminium-wiremesh", en: "Aluminium wiremesh", hi: "एल्युमिनियम वायर मेश" },
    { href: "/products/expanded-metal-mesh", en: "Expanded metal mesh", hi: "एक्सपैंडेड मेटल मेश" },
  ],
  "weld-mesh": [weldWeight, meshOrChainLink, gauge, { href: "/products/gi-wiremesh", en: "GI wiremesh (woven)", hi: "जीआई वायर मेश (बुनी हुई)" }],
  "perforated-sheets": [
    { href: "/blog/perforated-sheet-weight-calculator", en: "Perforated sheet weight, 4 x 8 ft chart", hi: "छेद वाली शीट का वजन, 4 x 8 फुट चार्ट" },
    { href: "/blog/perforated-sheet-dal-mill-flour-mill-screen-guide", en: "Screens for dal mills and flour mills", hi: "दाल मिल और आटा मिल की जाली" },
    { href: "/blog/perforated-sheet-hole-patterns-open-area-guide", en: "Perforated sheet hole patterns and open area", hi: "परफोरेटेड शीट के छेद के पैटर्न और ओपन एरिया" },
    { href: "/blog/perforated-sheets-ms-vs-ss-applications", en: "MS or GI perforated sheet", hi: "MS या GI परफोरेटेड शीट" },
    { href: "/blog/expanded-metal-mesh-uses-types-indore", en: "Expanded metal mesh: what it is and how to order", hi: "एक्सपैंडेड मेटल मेश: क्या है और कैसे ऑर्डर करें" },
  ],
  "ms-angles-channels": [
    { href: "/blog/ms-angle-channel-flat-weight-chart", en: "Angle, channel and flat weight chart", hi: "एंगल, चैनल और पट्टी का वजन चार्ट" },
    steelMistakes,
    { href: "/blog/how-bulk-buyers-save-cost-loha-mandi-indore", en: "Buying steel in bulk at Loha Mandi", hi: "लोहा मंडी से थोक में स्टील खरीदना" },
    { href: "/indore/ms-gi-pipes", en: "MS and GI pipes", hi: "एमएस और जीआई पाइप" },
    weldingRods,
    cuttingDiscs,
  ],
  "ms-gi-pipes": [steelMistakes, storing, weldingRods, cuttingDiscs, { href: "/products/ms-holepass", en: "MS holepass", hi: "एमएस होलपास" }],
  "wire-rope": [storing, gauge],
  "mosquito-net": [
    { href: "/blog/mosquito-net-types-fibreglass-ss-aluminium-indore", en: "Mosquito net types: fibreglass, SS, aluminium or GI", hi: "मच्छर जाली के प्रकार: फाइबरग्लास, SS, एल्युमिनियम या GI" },
    { href: "/products/aluminium-wiremesh", en: "Aluminium wiremesh", hi: "एल्युमिनियम वायर मेश" },
    { href: "/indore/pigeon-net", en: "Pigeon net for balconies", hi: "बालकनी के लिए कबूतर जाली" },
  ],
  "pigeon-net": [
    { href: "/blog/pigeon-net-balcony-indore-mesh-size-fixing-guide", en: "Pigeon net mesh size and how to fix it", hi: "कबूतर जाली का मेश साइज़ और लगाने का तरीका" },
    { href: "/blog/pigeon-spikes-netting-installation-guide", en: "Net or bird spikes: how to choose and fix", hi: "जाली या बर्ड स्पाइक: कैसे चुनें और लगाएँ" },
    { href: "/indore/mosquito-net", en: "Mosquito net for windows", hi: "खिड़की के लिए मच्छर जाली" },
  ],
  "construction-hardware": [
    { href: "/blog/top-hardware-contractors-buy-siyaganj", en: "Contractor's hardware checklist", hi: "ठेकेदारों की हार्डवेयर चेकलिस्ट" },
    { href: "/blog/hardware-tool-names-hindi-english", en: "Tool names in Hindi and English", hi: "औज़ारों के नाम हिंदी और अंग्रेज़ी में" },
    { href: "/blog/nails-guide-wire-nails-roofing-nails-concrete-nails", en: "Which nail for which job", hi: "किस काम के लिए कौन-सी कील" },
    { href: "/blog/concrete-cover-blocks-why-cover-matters-slab-beam-column", en: "Why concrete cover blocks matter", hi: "कंक्रीट कवर ब्लॉक क्यों ज़रूरी हैं" },
  ],
};
