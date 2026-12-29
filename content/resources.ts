/**
 * Everything on /resources (TASK-051): the way in to the site's calculators, tables, drawings, files and guides.
 * It only points at things; each table and calculator stays on the page that explains it. tests/resources.test.mjs checks
 * that every link and file exists.
 */
type Bi = { en: string; hi: string };
const b = (en: string, hi: string): Bi => ({ en, hi });

export type ResourceLink = { href: string; name: Bi; gives: Bi };
export type ResourceGroup = { id: string; title: Bi; links: ResourceLink[] };
const l = (href: string, name: Bi, gives: Bi): ResourceLink => ({ href, name, gives });

/** Files to keep. {lang} in a path becomes "en" or "hi". An Excel file has both languages, one tab each. */
export const downloads: { file: string; name: Bi; gives: Bi; kind: Bi; about: string }[] = [
  { file: "/downloads/fence-plan-{lang}.pdf", name: b("Fence plan, one page", "फेंस का प्लान, एक पेज"), gives: b("Posts, rolls, wire and coils for common plots, with blanks for your own. Print it and show it at any shop.", "आम प्लॉट के खंभे, रोल, तार और कॉइल, और आपके नाप के लिए खाली जगह। प्रिंट करके किसी भी दुकान पर दिखाइए।"), kind: b("PDF, 1 page", "PDF, 1 पेज"), about: "/blog/farm-fencing-madhya-pradesh-posts-wire-angle-plan" },
  { file: "/downloads/fence-material-list.xlsx", name: b("Fence material list", "फेंस के माल की लिस्ट"), gives: b("Type your plot and the rates you were quoted. The sheet works out the posts, rolls, wire and cost.", "अपना प्लॉट और मिले हुए रेट लिखिए। शीट खंभे, रोल, तार और लागत निकाल देती है।"), kind: b("Excel, Hindi and English", "Excel, हिंदी और अंग्रेज़ी"), about: "/blog/how-to-estimate-material-quantity-fencing" },
  { file: "/downloads/steel-mesh-weight-sheet.xlsx", name: b("Steel and mesh weight sheet", "स्टील और जाली के वज़न की शीट"), gives: b("Bars, flats, sheet, weldmesh, chain link, perforated and expanded metal, with your own rates.", "बार, पट्टी, चादर, वेल्डमेश, चेन लिंक, छेद वाली शीट और एक्सपैंडेड मेटल, आपके अपने रेट के साथ।"), kind: b("Excel, Hindi and English", "Excel, हिंदी और अंग्रेज़ी"), about: "/calculators" },
  { file: "/downloads/steel-wire-mesh-tables-{lang}.pdf", name: b("Weight and gauge tables", "वज़न और गेज की तालिकाएँ"), gives: b("SWG and BWG in mm, bars, flats, angles, channels, sheet, weldmesh, chain link and barbed wire.", "SWG और BWG mm में, बार, पट्टी, एंगल, चैनल, चादर, वेल्डमेश, चेन लिंक और कांटेदार तार।"), kind: b("PDF, 3 pages", "PDF, 3 पेज"), about: "/calculators" },
];
export const fileFor = (file: string, lang: "en" | "hi") => file.replace("{lang}", lang);

export const resourceGroups: ResourceGroup[] = [
  {
    id: "calculators",
    title: b("Calculators", "कैलकुलेटर"),
    links: [
      l("/calculators", b("All calculators on one page", "सारे कैलकुलेटर एक पेज पर"), b("Fencing, wire, mesh, sheet, sections and sariya.", "फेंसिंग, तार, जाली, शीट, सेक्शन और सरिया।")),
      l("/calculators#formula-heading", b("The formulas we use", "हम कौन से फ़ॉर्मूले लगाते हैं"), b("Each rule and where it comes from.", "हर नियम और वह कहाँ से लिया।")),
    ],
  },
  {
    id: "conversion",
    title: b("Conversion tables", "नाप बदलने की तालिकाएँ"),
    links: [
      l("/blog/wire-gauge-chart-swg-bwg-mm-guide", b("Wire gauge in mm", "तार का गेज, mm में"), b("SWG and BWG, 1 to 24, side by side.", "SWG और BWG, 1 से 24, साथ-साथ।")),
      l("/calculators#units-heading", b("Feet, acres, kilos and gauge", "फ़ुट, एकड़, किलो और गेज"), b("Type one, read the other.", "एक लिखिए, दूसरा पढ़िए।")),
      l("/blog/wire-mesh-count-opening-selection-guide", b("Mesh count in mm", "मेश काउंट, mm में"), b("What 10 mesh or 40 mesh means in clear opening.", "10 मेश या 40 मेश का खुला खाना कितना।")),
    ],
  },
  {
    id: "specifications",
    title: b("Technical specifications", "तकनीकी जानकारी"),
    links: [
      l("/blog/how-barbed-wire-chain-link-are-made", b("How fencing wire is made", "फेंसिंग तार कैसे बनता है"), b("Barb length, gap and what IS 278 sets.", "काँटे की लंबाई, दूरी और IS 278 क्या तय करता है।")),
      l("/blog/zinc-coating-fencing-wire-quality-check", b("Zinc coating", "जिंक कोटिंग"), b("Light, medium and heavy, and how to check a wire.", "हल्की, मध्यम और भारी कोटिंग, और तार की जाँच।")),
      l("/blog/ms-angle-channel-flat-weight-chart", b("Angle and channel sizes", "एंगल और चैनल के साइज़"), b("From IS 808:1989.", "IS 808:1989 से।")),
    ],
  },
  {
    id: "fencing",
    title: b("Fencing estimation", "फेंसिंग का हिसाब"),
    links: [
      l("/blog/how-to-estimate-material-quantity-fencing", b("Posts, jali and wire for a plot", "प्लॉट के लिए खंभे, जाली और तार"), b("From the sides, the boundary or the acres.", "लंबाई-चौड़ाई, बाउंड्री या एकड़ से।")),
      l("/blog/barbed-wire-fencing-cost-per-acre", b("Barbed wire for half an acre to 10 acres", "आधे से 10 एकड़ का कांटेदार तार"), b("Metres, kilos and coils, by number of lines.", "मीटर, किलो और कॉइल, लाइनों के हिसाब से।")),
      l("/blog/chain-link-fencing-weight-cost-per-sq-ft", b("Chain link weight and cost per sq ft", "चेन लिंक का वज़न और प्रति वर्ग फ़ुट लागत"), b("Turn a rate per kg into a rate per sq ft.", "किलो के रेट को वर्ग फ़ुट के रेट में बदलिए।")),
    ],
  },
  {
    id: "steel",
    title: b("Steel weight charts", "स्टील के वज़न के चार्ट"),
    links: [
      l("/blog/tmt-bar-weight-chart-size-guide-indore", b("TMT bar (sariya)", "सरिया (टीएमटी)"), b("Per metre, per foot, per bar and per bundle.", "प्रति मीटर, प्रति फ़ुट, प्रति छड़ और प्रति बंडल।")),
      l("/blog/ms-angle-channel-flat-weight-chart", b("Angle, channel, flat and bar", "एंगल, चैनल, पट्टी और बार"), b("Kilos a metre for each size.", "हर साइज़ के किलो प्रति मीटर।")),
      l("/blog/weldmesh-weight-chart-size-guide", b("Weldmesh", "वेल्डमेश"), b("Kilos per sq m and per 4 x 8 ft sheet.", "किलो प्रति वर्ग मीटर और 4 x 8 फ़ुट की शीट का वज़न।")),
    ],
  },
  {
    id: "mesh",
    title: b("Industrial mesh selection", "उद्योग के लिए जाली चुनना"),
    links: [
      l("/blog/perforated-sheet-hole-patterns-open-area-guide", b("Hole patterns and open area", "छेद के पैटर्न और खुला हिस्सा"), b("The three numbers to give for a perforated sheet.", "छेद वाली शीट के लिए बताने वाली तीन संख्याएँ।")),
      l("/blog/perforated-sheet-dal-mill-flour-mill-screen-guide", b("Dal mill and flour mill screens", "दाल मिल और आटा मिल की जाली"), b("Find the hole size for the grain.", "दाने के हिसाब से छेद का साइज़।")),
      l("/blog/expanded-metal-mesh-uses-types-indore", b("Expanded metal", "एक्सपैंडेड मेटल"), b("LWD, SWD, strand and the weight.", "LWD, SWD, पट्टी और वज़न।")),
      l("/blog/wire-mesh-supplier-indore-types-uses-prices", b("Types of wire mesh", "तार जाली के प्रकार"), b("Which mesh for which machine or guard.", "किस मशीन या गार्ड के लिए कौन सी जाली।")),
    ],
  },
  {
    id: "farm",
    title: b("Agricultural applications", "खेती के काम"),
    links: [
      l("/blog/best-farm-fencing-options-compared", b("Which fence for which animal", "किस जानवर के लिए कौन सी फेंस"), b("Cattle, nilgai, wild boar and people.", "मवेशी, नीलगाय, जंगली सूअर और लोग।")),
      l("/blog/jhatka-wire-clutch-wire-insulators-guide", b("Jhatka wire and insulators", "झटका तार और इंसुलेटर"), b("Wire and insulators for 1 acre.", "1 एकड़ के लिए तार और इंसुलेटर।")),
      l("/blog/farm-fencing-madhya-pradesh-posts-wire-angle-plan", b("A fencing plan for Madhya Pradesh", "मध्य प्रदेश के लिए फेंसिंग प्लान"), b("Posts, wire and corners, step by step.", "खंभे, तार और कोने, एक-एक कदम।")),
    ],
  },
  {
    id: "guides",
    title: b("Buying guides", "खरीदारी गाइड"),
    links: [
      l("/blog", b("All buying guides", "सारी खरीदारी गाइड"), b("By job: farm, mill, house and balcony.", "काम के हिसाब से: खेत, मिल, मकान और बालकनी।")),
      l("/indore/rate-list", b("Approximate rates in Indore", "इंदौर के अनुमानित रेट"), b("Item by item, with the unit.", "हर आइटम का, इकाई के साथ।")),
      l("/indore#outside-indore", b("Ordering from another town", "दूसरे शहर से ऑर्डर"), b("What to send, and how freight is agreed.", "क्या भेजना है, और भाड़ा कैसे तय होता है।")),
      l("/blog/siyaganj-market-guide-buying-iron-hardware-indore", b("Siyaganj market guide", "सियागंज मार्केट गाइड"), b("How the iron market works.", "लोहा बाज़ार कैसे चलता है।")),
    ],
  },
];

export const resourcePage = {
  title: b("Free Fence Plan, Weight Tables and Excel Sheets", "मुफ़्त फेंस प्लान, वज़न की तालिकाएँ और Excel शीट"),
  description: b(
    "Free to download in Hindi and English: a one-page fence plan, an Excel material list, and weight and gauge tables for steel, wire and mesh. No sign-up.",
    "हिंदी और अंग्रेज़ी में मुफ़्त: एक पेज का फेंस प्लान, माल की Excel लिस्ट, और स्टील, तार और जाली के वज़न और गेज की तालिकाएँ। कोई साइन-अप नहीं।",
  ),
  h1: b("Plans, tables and sheets to keep", "रखने लायक प्लान, तालिकाएँ और शीट"),
  lede: b("Print them, fill them in, or share them. They are free, and you do not have to give a number.", "प्रिंट कीजिए, भरिए या किसी को भेजिए। सब मुफ़्त है, और नंबर देने की ज़रूरत नहीं।"),
} as const;
