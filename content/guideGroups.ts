/**
 * The guides, calculators and price pages in the order a buyer looks for them (TASK-050). One list feeds the "Find it by
 * job" block on /blog, so a guide is never more than one click from there. tests/guideGroups.test.mjs checks that every
 * guide is in a group and that every link exists.
 */
type Bi = { en: string; hi: string };
export type GuideLink = { href: string; en: string; hi: string };
export type GuideGroup = { id: string; title: Bi; links: GuideLink[] };

const g = (slug: string, en: string, hi: string): GuideLink => ({ href: `/blog/${slug}`, en, hi });

export const guideGroups: GuideGroup[] = [
  {
    id: "prices",
    title: { en: "Price guides", hi: "रेट समझिए" },
    links: [
      { href: "/indore/rate-list", en: "Approximate rates, item by item", hi: "हर आइटम के अनुमानित रेट" },
      g("barbed-wire-price-per-kg-what-decides-the-rate", "Barbed wire: per kg and per metre", "कांटेदार तार: प्रति किलो और प्रति मीटर"),
      g("chain-link-fencing-weight-cost-per-sq-ft", "Chain link: per kg and per sq ft", "चेन लिंक: प्रति किलो और प्रति वर्ग फुट"),
      g("tmt-bar-rate-what-decides-sariya-price-indore", "Compare two sariya quotes", "सरिया के दो कोटेशन मिलाइए"),
      g("how-bulk-buyers-save-cost-loha-mandi-indore", "Buying in bulk at Loha Mandi", "लोहा मंडी से थोक में खरीदना"),
    ],
  },
  {
    id: "weights",
    title: { en: "Weight and size charts", hi: "वजन और साइज़ चार्ट" },
    links: [
      g("tmt-bar-weight-chart-size-guide-indore", "TMT bar (sariya)", "सरिया (टीएमटी)"),
      g("ms-angle-channel-flat-weight-chart", "Angle, channel and flat", "एंगल, चैनल और पट्टी"),
      g("weldmesh-weight-chart-size-guide", "Weldmesh", "वेल्डमेश"),
      g("perforated-sheet-weight-calculator", "Perforated sheet", "छेद वाली शीट"),
      g("wire-gauge-chart-swg-bwg-mm-guide", "Wire gauge in mm", "तार का गेज, mm में"),
      g("wire-mesh-count-opening-selection-guide", "Mesh count in mm", "मेश काउंट, mm में"),
    ],
  },
  {
    id: "farm",
    title: { en: "Farm and boundary fencing", hi: "खेत और बाउंड्री की फेंसिंग" },
    links: [
      g("best-farm-fencing-options-compared", "Which fence for which animal", "किस जानवर के लिए कौन सी फेंस"),
      g("barbed-wire-fencing-cost-per-acre", "Barbed wire for 1 acre", "1 एकड़ में कितना कांटेदार तार"),
      g("jhatka-wire-clutch-wire-insulators-guide", "Jhatka wire and insulators", "झटका तार और इंसुलेटर"),
      g("how-to-estimate-material-quantity-fencing", "Posts, jali and wire per acre", "एक एकड़ में खंभे, जाली और तार"),
      g("farm-fencing-madhya-pradesh-posts-wire-angle-plan", "A fencing plan for Madhya Pradesh", "मध्य प्रदेश के लिए फेंसिंग प्लान"),
      g("concertina-razor-rbt-wire-security-fencing", "RBT and concertina on a wall", "दीवार पर RBT और कंसर्टिना"),
    ],
  },
  {
    id: "compare",
    title: { en: "This or that?", hi: "यह या वह?" },
    links: [
      g("welded-wire-mesh-vs-chain-link", "Weldmesh or chain link", "वेल्डमेश या चेन लिंक"),
      g("barbed-wire-vs-concertina-wire", "Barbed or concertina wire", "कांटेदार या कंसर्टिना तार"),
      g("gi-wire-vs-ms-wire-binding-fencing", "GI wire or MS wire", "जीआई तार या एमएस तार"),
      g("perforated-sheets-ms-vs-ss-applications", "MS or GI perforated sheet", "एमएस या जीआई छेद वाली शीट"),
      g("frp-bars-vs-tmt-bars-where-each-belongs", "FRP or TMT bars", "FRP या टीएमटी सरिया"),
    ],
  },
  {
    id: "industry",
    title: { en: "Mills, workshops and stores", hi: "मिल, कारखाना और गोदाम" },
    links: [
      g("perforated-sheet-dal-mill-flour-mill-screen-guide", "Dal mill and flour mill screens", "दाल मिल और आटा मिल की जाली"),
      g("perforated-sheet-hole-patterns-open-area-guide", "Hole patterns and open area", "छेद के पैटर्न और खुला हिस्सा"),
      g("expanded-metal-mesh-uses-types-indore", "Expanded metal mesh", "एक्सपैंडेड मेटल मेश"),
      g("wire-mesh-supplier-indore-types-uses-prices", "Wire mesh types and uses", "तार जाली के प्रकार और उपयोग"),
      g("best-practices-storing-steel-wire-warehouse", "Storing steel and wire", "स्टील और तार गोदाम में रखना"),
    ],
  },
  {
    id: "building",
    title: { en: "House and construction", hi: "मकान और निर्माण" },
    links: [
      g("how-to-choose-tmt-bars-indore", "Which sariya: size and grade", "कौन सा सरिया: साइज़ और ग्रेड"),
      g("binding-wire-per-ton-steel-quantity", "Binding wire per ton of steel", "1 टन सरिया पर बाइंडिंग तार"),
      g("concrete-cover-blocks-why-cover-matters-slab-beam-column", "Concrete cover blocks", "कंक्रीट कवर ब्लॉक"),
      g("fibre-mesh-plaster-cracks-guide", "Fibre mesh for plaster cracks", "प्लास्टर की दरार के लिए फाइबर मेश"),
      g("nails-guide-wire-nails-roofing-nails-concrete-nails", "Which nail for which job", "किस काम के लिए कौन सी कील"),
      g("top-hardware-contractors-buy-siyaganj", "Contractor's checklist", "ठेकेदार की चेकलिस्ट"),
    ],
  },
  {
    id: "windows",
    title: { en: "Windows, balconies and birds", hi: "खिड़की, बालकनी और पक्षी" },
    links: [
      g("mosquito-net-types-fibreglass-ss-aluminium-indore", "Mosquito net for windows", "खिड़की की मच्छर जाली"),
      g("pigeon-net-balcony-indore-mesh-size-fixing-guide", "Pigeon net for balconies", "बालकनी की कबूतर जाली"),
      g("pigeon-spikes-netting-installation-guide", "Net or bird spikes", "जाली या बर्ड स्पाइक"),
    ],
  },
  {
    id: "buying",
    title: { en: "Before you pay", hi: "पैसे देने से पहले" },
    links: [
      g("zinc-coating-fencing-wire-quality-check", "Zinc coating and wire checks", "जिंक कोटिंग और तार की जाँच"),
      g("common-mistakes-buying-steel-sections", "Mistakes when buying steel", "स्टील खरीदते समय गलतियाँ"),
      g("how-barbed-wire-chain-link-are-made", "How fencing wire is made", "फेंसिंग तार कैसे बनता है"),
      g("hardware-tool-names-hindi-english", "Tool names in Hindi and English", "औज़ारों के नाम हिंदी-अंग्रेज़ी में"),
      g("siyaganj-market-guide-buying-iron-hardware-indore", "Siyaganj market guide", "सियागंज मार्केट गाइड"),
    ],
  },
];
