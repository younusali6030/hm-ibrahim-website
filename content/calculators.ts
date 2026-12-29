/** Everything on /calculators (TASK-050). Each calculator stays in the guide that explains it; this page is the way in. */
type Bi = { en: string; hi: string };
const b = (en: string, hi: string): Bi => ({ en, hi });

/** `marker` is the line in the guide's Markdown that puts the calculator there, so the link can jump straight to it. */
export type CalculatorCard = { slug: string; marker: string; name: Bi; gives: Bi };

export const calculatorCards: CalculatorCard[] = [
  { slug: "how-to-estimate-material-quantity-fencing", marker: "<!-- fence-calculator -->", name: b("Farm and plot fencing", "खेत और प्लॉट की फेंसिंग"), gives: b("From the sides, the boundary or the acres: chain link rolls, barbed wire, coils and posts.", "लंबाई-चौड़ाई, बाउंड्री या एकड़ से: चेन लिंक के रोल, कांटेदार तार, कॉइल और खंभे।") },
  { slug: "barbed-wire-fencing-cost-per-acre", marker: "<!-- barbed-wire-calculator -->", name: b("Barbed wire", "कांटेदार तार"), gives: b("Metres, kilos and coils for 2 to 7 lines, by wire size and barb spacing.", "2 से 7 लाइन के मीटर, किलो और कॉइल, तार और काँटों की दूरी के हिसाब से।") },
  { slug: "chain-link-fencing-weight-cost-per-sq-ft", marker: "<!-- chain-link-calculator -->", name: b("Chain link jali", "चेन लिंक जाली"), gives: b("Rolls, sq ft and weight for your height, mesh and wire.", "आपकी ऊँचाई, खाने और तार के लिए रोल, वर्ग फ़ुट और वज़न।") },
  { slug: "weldmesh-weight-chart-size-guide", marker: "<!-- weldmesh-calculator -->", name: b("Weldmesh", "वेल्डमेश"), gives: b("Weight of a sheet or roll from the opening and the wire.", "खाने और तार से शीट या रोल का वज़न।") },
  { slug: "perforated-sheet-weight-calculator", marker: "<!-- perforated-calculator -->", name: b("Perforated sheet", "छेद वाली शीट"), gives: b("Open area, and the weight before and after punching.", "खुला हिस्सा, और छेद से पहले और बाद का वज़न।") },
  { slug: "ms-angle-channel-flat-weight-chart", marker: "<!-- steel-calculator -->", name: b("Angle, channel, flat, bar and sheet", "एंगल, चैनल, पट्टी, बार और चादर"), gives: b("Kilos for any length and number of pieces.", "किसी भी लंबाई और गिनती के किलो।") },
  { slug: "tmt-bar-weight-chart-size-guide-indore", marker: "<!-- bar-calculator -->", name: b("TMT bar (sariya)", "सरिया (टीएमटी)"), gives: b("Total weight for a mixed list of bar sizes.", "अलग-अलग साइज़ के सरिये की लिस्ट का कुल वज़न।") },
  { slug: "wire-gauge-chart-swg-bwg-mm-guide", marker: "<!-- wire-calculator -->", name: b("GI wire and binding wire", "जीआई तार और बाइंडिंग तार"), gives: b("Metres to kilos and back, by gauge or by mm.", "मीटर से किलो और किलो से मीटर, गेज या mm से।") },
  { slug: "expanded-metal-mesh-uses-types-indore", marker: "<!-- expanded-calculator -->", name: b("Expanded metal", "एक्सपैंडेड मेटल"), gives: b("Weight of a sheet from the diamond, the strand and the thickness.", "डायमंड, पट्टी और मोटाई से शीट का वज़न।") },
  { slug: "wire-mesh-count-opening-selection-guide", marker: "<!-- mesh-count-calculator -->", name: b("Mesh count to mm", "मेश काउंट से mm"), gives: b("The clear opening and the open area of a fine mesh.", "बारीक जाली का खुला खाना और खुला हिस्सा।") },
  { slug: "concrete-cover-blocks-why-cover-matters-slab-beam-column", marker: "<!-- cover-block-calculator -->", name: b("Cover blocks", "कवर ब्लॉक"), gives: b("How many blocks a slab needs.", "स्लैब में कितने ब्लॉक लगेंगे।") },
  { slug: "pigeon-net-balcony-indore-mesh-size-fixing-guide", marker: "<!-- net-calculator -->", name: b("Pigeon net", "कबूतर जाली"), gives: b("The net to order for a balcony or window.", "बालकनी या खिड़की के लिए कितनी जाली मँगाएँ।") },
];

export const formulas: { what: Bi; formula: Bi; source: Bi }[] = [
  { what: b("Round bar and wire", "गोल बार और तार"), formula: b("d² ÷ 162 = kg per metre, d in mm", "d² ÷ 162 = किलो प्रति मीटर, d mm में"), source: b("Steel at 7,850 kg per cubic metre", "स्टील 7,850 किलो प्रति घन मीटर") },
  { what: b("Flat, square bar and sheet", "पट्टी, चौकोर बार और चादर"), formula: b("Width x thickness x 0.00785 = kg per metre, in mm", "चौड़ाई x मोटाई x 0.00785 = किलो प्रति मीटर, mm में"), source: b("Steel at 7,850 kg per cubic metre", "स्टील 7,850 किलो प्रति घन मीटर") },
  { what: b("Angle and channel", "एंगल और चैनल"), formula: b("Table of kg per metre", "किलो प्रति मीटर की टेबल"), source: b("IS 808:1989", "IS 808:1989") },
  { what: b("Barbed wire", "कांटेदार तार"), formula: b("Boundary x lines x grams per metre", "बाउंड्री x लाइनें x प्रति मीटर ग्राम"), source: b("Least and most weight in IS 278:2009", "IS 278:2009 में कम से कम और ज़्यादा से ज़्यादा वज़न") },
  { what: b("Weldmesh and chain link", "वेल्डमेश और चेन लिंक"), formula: b("Metres of wire in 1 sq m x kg per metre", "1 वर्ग मीटर में तार के मीटर x किलो प्रति मीटर"), source: b("Geometry. Chain link adds 5% for bends and edges", "ज्यामिति। चेन लिंक में मोड़ और किनारों के 5% जोड़े हैं") },
  { what: b("Perforated sheet, round holes", "छेद वाली शीट, गोल छेद"), formula: b("Open % = 90.7 x (hole ÷ pitch)², staggered", "खुला % = 90.7 x (छेद ÷ पिच)², तिरछी कतार"), source: b("Geometry", "ज्यामिति") },
  { what: b("Expanded metal, raised", "एक्सपैंडेड मेटल, उभरी हुई"), formula: b("Thickness x 7.85 x 2 x strand ÷ SWD = kg per sq m, in mm", "मोटाई x 7.85 x 2 x पट्टी ÷ SWD = किलो प्रति वर्ग मीटर, mm में"), source: b("Geometry, compared with a maker's table", "ज्यामिति, एक निर्माता की तालिका से मिलाया हुआ") },
  { what: b("Square plot from its area", "एरिया से चौकोर प्लॉट"), formula: b("4 x square root of the area", "4 x एरिया का वर्गमूल"), source: b("Geometry. A long plot needs more", "ज्यामिति। लंबे प्लॉट में ज़्यादा लगता है") },
];

export const calculatorPage = {
  title: b("Fencing, Wire Mesh and Steel Weight Calculators", "फेंसिंग, जाली और स्टील वजन कैलकुलेटर"),
  description: b(
    "Free calculators for barbed wire, chain link, weldmesh, perforated sheet, angle, sariya and GI wire. See the metres and kilos, then ask for the rate.",
    "कांटेदार तार, चेन लिंक, वेल्डमेश, छेद वाली शीट, एंगल, सरिया और जीआई तार के मुफ़्त कैलकुलेटर। मीटर और किलो देखिए, फिर रेट पूछिए।",
  ),
  h1: b("Work out the material before you buy", "खरीदने से पहले माल का हिसाब लगाइए"),
  lede: b(
    "Type your measurements and see the metres, kilos, rolls or pieces. Add the result to a quotation or send it to us on WhatsApp.",
    "अपना नाप लिखिए और मीटर, किलो, रोल या पीस देखिए। नतीजा कोटेशन में जोड़िए या व्हाट्सएप पर भेज दीजिए।",
  ),
  faqs: [
    {
      q: b("Are these weights exact?", "क्या ये वज़न बिल्कुल सही हैं?"),
      a: b(
        "No. They are theoretical weights from the size and the density of steel, or from an Indian standard. Rolled steel, wire and mesh all vary a little, so the weighed weight at the counter is the one on the bill.",
        "नहीं। ये साइज़ और स्टील के घनत्व से, या भारतीय मानक से निकाले गए वज़न हैं। स्टील, तार और जाली सब में थोड़ा फ़र्क रहता है, इसलिए बिल काउंटर पर तौले हुए वज़न से बनता है।",
      ),
    },
    {
      q: b("Does the cost shown count as a quotation?", "क्या दिखाया गया खर्च कोटेशन है?"),
      a: b(
        "No. Where a cost is shown, it uses the approximate rate on our product page that day. The firm rate depends on the size, the quality and the quantity, so send us the list.",
        "नहीं। जहाँ खर्च दिखता है, वह उस दिन हमारे उत्पाद पेज के अनुमानित रेट से निकला है। पक्का रेट साइज़, क्वालिटी और मात्रा पर निर्भर है, इसलिए लिस्ट हमें भेज दीजिए।",
      ),
    },
    {
      q: b("Can I use my own rate?", "क्या मैं अपना रेट लगा सकता हूँ?"),
      a: b(
        "Yes. Under each result, open \"Work out the cost at your own rate\" and type the rate you were quoted. We do not record what you type, and it is not put in the WhatsApp message. Transport, labour and tax are not added.",
        "हाँ। हर नतीजे के नीचे \"अपने रेट से लागत निकालिए\" खोलिए और जो रेट आपको मिला है वह लिखिए। आपका लिखा रेट हम दर्ज नहीं करते, और वह व्हाट्सएप मैसेज में भी नहीं जाता। भाड़ा, मज़दूरी और टैक्स नहीं जुड़ते।",
      ),
    },
    {
      q: b("I only know the acres. Can I still work out the fence?", "मुझे सिर्फ़ एकड़ पता है। फेंस का हिसाब हो जाएगा?"),
      a: b(
        "Yes, as a rough figure. The fencing calculator then takes the plot as a square and says so. A long or crooked plot of the same area has a longer boundary, so measure it before you order.",
        "हाँ, मोटा अंदाज़ा मिल जाएगा। तब फेंसिंग कैलकुलेटर प्लॉट को चौकोर मानता है और यह बता भी देता है। उतने ही एरिया का लंबा या टेढ़ा प्लॉट ज़्यादा बाउंड्री माँगता है, इसलिए ऑर्डर से पहले नाप लीजिए।",
      ),
    },
    {
      q: b("Why is there no bigha in the converter?", "कन्वर्टर में बीघा क्यों नहीं है?"),
      a: b(
        "The size of a bigha changes from state to state, and even between districts. Ask your patwari for the size in acres or hectares, or use the length and width of the plot.",
        "बीघा का नाप हर राज्य में, और कई बार ज़िले में भी, अलग होता है। पटवारी से एकड़ या हेक्टेयर में नाप पूछिए, या प्लॉट की लंबाई-चौड़ाई लिखिए।",
      ),
    },
    {
      q: b("Can I use these for a building design?", "क्या इनसे मकान का डिज़ाइन बना सकते हैं?"),
      a: b(
        "No. They are for buying material. The size and grade of steel in a building must come from an engineer.",
        "नहीं। ये माल खरीदने के लिए हैं। मकान में स्टील का साइज़ और ग्रेड इंजीनियर से तय कराइए।",
      ),
    },
  ],
};
