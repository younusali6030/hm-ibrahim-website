import type { SpecChoice } from "./enquirySpecs";

/**
 * The standard sizes the trade makes a product in, for customers who want to pick before they call (TASK-048, D-022).
 *
 * These are sizes to ORDER, not a stock list. The owner's word (27 Dec 2026): the shop supplies the standard commercial
 * sizes, and the page asks the customer to confirm size, quantity and stock. So nothing in this file may say a size is
 * in stock, ready or in the godown, and nothing may give a price (tests/marketSizes.test.mjs).
 *
 * What the shop keeps day to day stays in content/products.ts. Sources for every figure: private/phase-3b.
 */
type Bi = { en: string; hi: string };
export type MarketGrid = { caption: Bi; head: Bi[]; rows: (string | Bi)[][] };
export type MarketSizes = {
  /** How to choose, in a sentence or two. */
  lead: Bi;
  /** The first is open on the page, the rest open on a tap. */
  tables: MarketGrid[];
  note?: Bi;
  /** Joined to the choices on the product card and in the quote form (lib/enquiryFields.ts). */
  ask?: SpecChoice[];
  /** Added after the product's own questions, on the page and in its FAQ markup. */
  faqs?: { q: Bi; a: Bi }[];
};

const b = (en: string, hi: string): Bi => ({ en, hi });

export const marketSizes: Record<string, MarketSizes> = {
  "barbed-wire": {
    lead: b("Fix three things and any seller can quote you the same wire: the gauge pair, the barb spacing and the coil weight. The first number of the gauge is the line wire, the second is the barb wire.", "तीन बातें तय कर लीजिए, फिर हर दुकान एक ही तार का रेट देगी: गेज की जोड़ी, काँटों की दूरी और कॉइल का वज़न। गेज का पहला नंबर मुख्य तार का है, दूसरा काँटे वाले तार का।"),
    tables: [
      { caption: b("Gauge pairs, and how far 25 kg runs", "गेज की जोड़ी, और 25 किलो कितना चलता है"),
        head: [b("Gauge", "गेज"), b("Line / barb, as sold (mm)", "मुख्य / काँटा, बाज़ार में (mm)"), b("25 kg, about", "25 किलो, लगभग"), b("Usual job", "आम काम")],
        rows: [
          ["12 x 12", "2.5 / 2.5", b("160–185 m", "160–185 मीटर"), b("Cattle pressure, long life", "जहाँ मवेशी ज़ोर लगाएँ, लंबा चलाना हो")],
          ["12 x 14", "2.5 / 2.0", b("180–230 m", "180–230 मीटर"), b("Farm and plot boundary", "खेत और प्लॉट की बाउंड्री")],
          ["13 x 13", "2.3 / 2.3", b("240–275 m", "240–275 मीटर"), b("Medium farm fence", "मध्यम खेत की फेंस")],
          ["14 x 14", "2.0 / 2.0", b("270–290 m", "270–290 मीटर"), b("Light fence, top line", "हल्की फेंस, ऊपर की लाइन")],
        ] },
      { caption: b("Strands, points and barb spacing", "लड़, पॉइंट और काँटों की दूरी"),
        head: [b("Choice", "चुनाव"), b("What you get", "क्या मिलता है")],
        rows: [
          [b("Double strand", "डबल स्ट्रैंड"), b("Two line wires twisted together. Stays tight, holds the barbs in place. IS 278 covers only this kind.", "दो मुख्य तार आपस में बटे हुए। कसा रहता है, काँटे अपनी जगह रहते हैं। IS 278 में सिर्फ़ यही है।")],
          [b("Single strand", "सिंगल स्ट्रैंड"), b("One line wire. More metres per kilo, less strength.", "एक मुख्य तार। एक किलो में ज़्यादा मीटर, मज़बूती कम।")],
          [b("4-point", "4-पॉइंट"), b("Four sharp ends at every barb. The usual choice against cattle.", "हर काँटे पर चार नोक। मवेशी रोकने के लिए आम पसंद।")],
          [b("2-point", "2-पॉइंट"), b("Two sharp ends. Lighter, so the coil runs longer.", "दो नोक। हल्का, इसलिए कॉइल ज़्यादा चलती है।")],
          [b("Barb every 75 mm (3 in)", "हर 75 mm (3 इंच) पर काँटा"), b("Close barbs, more weight per metre.", "पास-पास काँटे, प्रति मीटर वज़न ज़्यादा।")],
          [b("Barb every 100 mm (4 in)", "हर 100 mm (4 इंच) पर काँटा"), b("In between.", "दोनों के बीच का।")],
          [b("Barb every 150 mm (6 in)", "हर 150 mm (6 इंच) पर काँटा"), b("About a sixth lighter than 75 mm in 12 x 14, so a 25 kg coil goes further.", "12 x 14 में 75 mm से लगभग छठा हिस्सा हल्का, इसलिए 25 किलो की कॉइल ज़्यादा चलती है।")],
        ] },
      { caption: b("Tata Wiron barbed wire: the maker's sizes", "टाटा वायरॉन कांटेदार तार: कंपनी के साइज़"),
        head: [b("Line x barb wire", "मुख्य x काँटे का तार"), b("Coatings", "कोटिंग")],
        rows: [
          ["2.5 x 2.5 mm", b("GI, or Aayush (a clear coat over the zinc, with a blue tinge)", "जीआई, या आयुष (ज़िंक के ऊपर पारदर्शी कोट, हल्की नीली झलक)")],
          ["2.5 x 2.0 mm", b("GI or Aayush", "जीआई या आयुष")],
          ["2.0 x 2.0 mm", b("GI or Aayush", "जीआई या आयुष")],
        ] },
    ],
    note: b("Metres are estimates for double-strand wire with a barb every 75 mm: from IS 278:2009 weights for 12 gauge line wire, and from makers' figures for 13 and 14 gauge. A strict 12 SWG is 2.64 mm, but the trade sells 2.5 mm as 12 gauge, so ask for the mm. Weigh and measure the coil you buy.", "मीटर हर 75 mm पर काँटे वाले डबल स्ट्रैंड तार का अनुमान है: 12 गेज का IS 278:2009 के वज़न से, 13 और 14 गेज का बनाने वालों के आँकड़ों से। असली 12 SWG 2.64 mm होता है, पर बाज़ार में 2.5 mm को 12 गेज कहते हैं, इसलिए mm पूछिए। जो कॉइल लें, उसे तौलिए और नापिए।"),
    ask: [
      { k: "gauge", options: ["12 x 12", "13 x 13"], tata: ["2.5 x 2.5 mm", "2.5 x 2.0 mm", "2.0 x 2.0 mm"] },
      { k: "spacing", options: ["75 mm", "100 mm", "150 mm"] },
    ],
    faqs: [
      { q: b("Which barbed wire is best for farm fencing?", "खेत की फेंस के लिए कौन-सा कांटेदार तार सही है?"),
        a: b("Double strand, 4-point, 12 x 14 gauge with a barb every 75 to 100 mm suits most farm boundaries. Take 12 x 12 where cattle lean on the fence, and 14 x 14 for a light line or the top of a wall.", "ज़्यादातर खेतों के लिए डबल स्ट्रैंड, 4-पॉइंट, 12 x 14 गेज, हर 75 से 100 mm पर काँटे वाला तार ठीक है। जहाँ मवेशी फेंस पर ज़ोर लगाते हों वहाँ 12 x 12 लीजिए, और हल्की लाइन या दीवार के ऊपर 14 x 14।") },
      { q: b("What is the difference between 12 x 14 and 14 x 14 barbed wire?", "12 x 14 और 14 x 14 कांटेदार तार में क्या फ़र्क है?"),
        a: b("Only the line wire changes: about 2.5 mm in 12 x 14, about 2 mm in 14 x 14. The thicker line wire is stronger and heavier, so a 25 kg coil runs about 180 to 230 m against 270 to 290 m. Per kilo the 14 x 14 looks better value, per year on a cattle fence the 12 x 14 usually is.", "फ़र्क सिर्फ़ मुख्य तार का है: 12 x 14 में लगभग 2.5 mm, 14 x 14 में लगभग 2 mm। मोटा तार मज़बूत और भारी है, इसलिए 25 किलो की कॉइल लगभग 180 से 230 मीटर चलती है, जबकि 14 x 14 की 270 से 290 मीटर। किलो के हिसाब से 14 x 14 सस्ता दिखता है, पर मवेशी वाली फेंस पर सालों के हिसाब से 12 x 14 आम तौर पर सस्ता पड़ता है।") },
      { q: b("How do I compare two barbed wire coils?", "दो कांटेदार तार की कॉइल की तुलना कैसे करें?"),
        a: b("Ask both sellers for the coil weight in kg, the line and barb wire in mm, the barb spacing and the zinc coating in grams per sq m. Then divide the price by the metres, not by the coil. A coil that costs less but is lighter or thinner is not cheaper.", "दोनों से कॉइल का वज़न किलो में, मुख्य और काँटे का तार mm में, काँटों की दूरी और ज़िंक की मात्रा ग्राम प्रति वर्ग मीटर में पूछिए। फिर कीमत को कॉइल से नहीं, मीटर से भाग दीजिए। कम दाम की कॉइल हल्की या पतली हो तो वह सस्ती नहीं है।") },
      { q: b("CM, Border or Tata Wiron: which barbed wire should I take?", "सीएम, बॉर्डर या टाटा वायरॉन: कौन-सा कांटेदार तार लें?"),
        a: b("CM and Border are made by us, and we can talk through the gauge, points and coil weight with you. Tata Wiron is made by Tata in the sizes on its own list, and we sell it as an authorised dealer; choose it when a tender or your engineer asks for the brand, or when you want its Aayush coating. Compare all three on mm and metres.", "सीएम और बॉर्डर हम बनाते हैं, और गेज, पॉइंट और कॉइल का वज़न आपके साथ तय कर सकते हैं। टाटा वायरॉन टाटा अपनी सूची के साइज़ में बनाता है, और हम उसके अधिकृत डीलर हैं; टेंडर या इंजीनियर ब्रांड माँगे, या आयुष कोटिंग चाहिए, तब वह लीजिए। तीनों की तुलना mm और मीटर पर कीजिए।") },
    ],
  },
  "chain-link-fencing": {
    lead: b("Choose in this order: height for who must not cross, opening for what must not pass through, wire for how much force it must take. The three together decide the weight, and the weight decides the price.", "इस क्रम में चुनिए: ऊँचाई उसके लिए जिसे पार नहीं करना चाहिए, खाना उसके लिए जो बीच से नहीं निकलना चाहिए, और तार उस ज़ोर के लिए जो फेंस पर पड़ेगा। तीनों से वज़न बनता है, और वज़न से दाम।"),
    tables: [
      { caption: b("Which chain link for which job", "किस काम के लिए कौन-सी चेन लिंक"),
        head: [b("Job", "काम"), b("Height", "ऊँचाई"), b("Opening", "खाना"), b("Wire", "तार")],
        rows: [
          [b("Farm boundary", "खेत की बाउंड्री"), b("4–5 ft", "4–5 फीट"), b("3\" or 4\"", "3\" या 4\""), "2.5 mm"],
          [b("House or plot", "घर या प्लॉट"), b("5–6 ft", "5–6 फीट"), "2\"", "2.5–3 mm"],
          [b("Factory, godown", "फैक्ट्री, गोदाम"), b("6–8 ft", "6–8 फीट"), "2\"", "3–4 mm"],
          [b("Sports court", "खेल का मैदान"), b("8–10 ft", "8–10 फीट"), b("1.5\" or 2\"", "1.5\" या 2\""), "2.5–3 mm"],
          [b("Goats, dogs", "बकरी, कुत्ते"), b("4–5 ft", "4–5 फीट"), "2\"", "2.5 mm"],
          [b("Poultry, small animals", "मुर्गी, छोटे जानवर"), b("4–6 ft", "4–6 फीट"), "1\"", "1.5–2 mm"],
        ] },
      { caption: b("Heights, and what one 15 m roll covers", "ऊँचाई, और 15 मीटर का एक रोल कितना ढकता है"),
        head: [b("Height", "ऊँचाई"), b("Metres", "मीटर"), b("15 m roll covers", "15 मीटर का रोल")],
        rows: [
          [b("3 ft", "3 फीट"), "0.9 m", b("148 sq ft", "148 वर्ग फीट")],
          [b("4 ft", "4 फीट"), "1.2 m", b("197 sq ft", "197 वर्ग फीट")],
          [b("5 ft", "5 फीट"), "1.5 m", b("246 sq ft", "246 वर्ग फीट")],
          [b("6 ft", "6 फीट"), "1.8 m", b("295 sq ft", "295 वर्ग फीट")],
          [b("7 ft", "7 फीट"), "2.1 m", b("344 sq ft", "344 वर्ग फीट")],
          [b("8 ft", "8 फीट"), "2.4 m", b("394 sq ft", "394 वर्ग फीट")],
          [b("10 ft", "10 फीट"), "3.0 m", b("492 sq ft", "492 वर्ग फीट")],
        ] },
      { caption: b("Openings, and the wire made in each", "खाने, और हर खाने में बनने वाला तार"),
        head: [b("Opening", "खाना"), b("mm", "mm"), b("Wire made (mm)", "तार (mm)")],
        rows: [
          ["1\"", "25", "1.5, 2, 2.5, 3"],
          ["1.5\"", "40", "2, 2.5, 3, 4"],
          ["2\"", "50", "2, 2.5, 3, 4"],
          ["2.5\"", "63", "3, 4"],
          ["3\"", "75", "2.5, 3, 4"],
          ["4\"", "100", "2.5, 3, 4"],
        ] },
      { caption: b("Wire thickness and gauge", "तार की मोटाई और गेज"),
        head: [b("Wire (mm)", "तार (mm)"), b("Gauge (SWG)", "गेज (SWG)"), b("Sold as", "किस नाम से")],
        rows: [
          ["1.6", "16", b("16 gauge", "16 गेज")],
          ["2.0", "14", b("14 gauge", "14 गेज")],
          ["2.5", b("between 12 and 13", "12 और 13 के बीच"), b("Often called 12 gauge", "अक्सर 12 गेज कहते हैं")],
          ["2.64", "12", b("12 gauge", "12 गेज")],
          ["3.0", b("between 10 and 11", "10 और 11 के बीच"), b("Often called 10 gauge", "अक्सर 10 गेज कहते हैं")],
          ["4.0", b("about 8", "लगभग 8"), b("8 gauge", "8 गेज")],
        ] },
      { caption: b("Tata Wiron chain link: the maker's sizes", "टाटा वायरॉन चेन लिंक: कंपनी के साइज़"),
        head: [b("Wire", "तार"), b("Opening", "खाना"), b("Height", "ऊँचाई")],
        rows: [
          ["2.5 mm", b("2\", 3\" and 4\"", "2\", 3\" और 4\""), b("4, 5, 6 ft", "4, 5, 6 फीट")],
          ["2.64 mm", b("2\" and 3\"", "2\" और 3\""), b("4, 5, 6 ft", "4, 5, 6 फीट")],
          ["3.0 mm", b("2\", 3\" and 4\"", "2\", 3\" और 4\""), b("4, 5, 6 ft", "4, 5, 6 फीट")],
        ] },
    ],
    note: b("The Indian Standard IS 2721 pairs 75 mm and larger openings with wire of 3.15 mm or more; 2.5 mm in those openings is a common lighter trade size. Ask for the wire in mm, since gauge names differ between shops. 30 m rolls can also be asked for.", "भारतीय मानक IS 2721 में 75 mm और बड़े खानों के साथ 3.15 mm या मोटा तार है; इन खानों में 2.5 mm बाज़ार का हल्का साइज़ है। तार mm में पूछिए, क्योंकि गेज के नाम हर दुकान पर अलग होते हैं। 30 मीटर का रोल भी पूछ सकते हैं।"),
    ask: [
      { k: "opening", options: ["1.5\"", "2.5\""] },
      { k: "height", options: ["7 ft"] },
      { k: "bundle", options: ["30 m"] },
    ],
    faqs: [
      { q: b("What is the difference between fence height and mesh opening?", "फेंस की ऊँचाई और जाली के खाने में क्या फ़र्क है?"),
        a: b("Height is how tall the roll stands on the post: 4, 5 or 6 ft. Opening is the size of each diamond, measured straight between two parallel wires: 2 inch, for example. A 5 ft fence can have a 2 inch or a 4 inch opening, and the two do not weigh or cost the same.", "ऊँचाई यानी खंभे पर रोल कितना ऊँचा खड़ा है: 4, 5 या 6 फीट। खाना यानी हर डायमंड का साइज़, दो समानांतर तारों के बीच सीधा नापा हुआ: जैसे 2 इंच। 5 फीट की फेंस में 2 इंच का खाना भी हो सकता है और 4 इंच का भी, और दोनों का वज़न और दाम अलग है।") },
      { q: b("Is a smaller opening the same as a thicker wire?", "क्या छोटा खाना और मोटा तार एक ही बात है?"),
        a: b("No. A smaller opening puts more wire in every square foot and stops smaller things. A thicker wire makes each strand stronger. Both add weight, so 2 inch in 2.5 mm and 4 inch in 4 mm can weigh much the same and do very different jobs.", "नहीं। छोटे खाने में हर वर्ग फीट में ज़्यादा तार होता है और छोटी चीज़ें भी रुकती हैं। मोटे तार से हर लड़ मज़बूत होती है। दोनों से वज़न बढ़ता है, इसलिए 2.5 mm में 2 इंच और 4 mm में 4 इंच का वज़न पास-पास हो सकता है, पर काम बिलकुल अलग।") },
      { q: b("Rate per kg or per sq ft: how do I compare chain link?", "प्रति किलो या प्रति वर्ग फीट: चेन लिंक का रेट कैसे मिलाएँ?"),
        a: b("Multiply the rate per kg by the weight of the roll, then divide by the square feet it covers. A 5 ft x 15 m roll covers about 246 sq ft. If one seller quotes per sq ft, ask for the wire in mm and the roll weight, because thin wire makes a square foot look cheap.", "प्रति किलो रेट को रोल के वज़न से गुणा कीजिए, फिर उसके वर्ग फीट से भाग दीजिए। 5 फीट x 15 मीटर का रोल लगभग 246 वर्ग फीट ढकता है। कोई प्रति वर्ग फीट रेट दे तो तार की मोटाई mm में और रोल का वज़न पूछिए, क्योंकि पतले तार में वर्ग फीट सस्ता दिखता है।") },
    ],
  },
  "rbt-wire": {
    lead: b("Say the form first, because the same name is used for both. Straight tape is measured in metres of wire. A coil is measured by its diameter and by how many metres of wall it covers when opened.", "पहले रूप बताइए, क्योंकि दोनों का नाम एक ही है। सीधा टेप तार के मीटर से नापा जाता है। कॉइल उसके व्यास से, और इस बात से कि खुलने पर कितने मीटर दीवार ढकती है।"),
    tables: [
      { caption: b("Forms of RBT", "आरबीटी के रूप"),
        head: [b("Form", "रूप"), b("Usual size", "आम साइज़"), b("Usual job", "आम काम")],
        rows: [
          [b("Straight roll", "सीधा रोल"), b("100 m, on 2.5 mm core wire", "100 मीटर, 2.5 mm के कोर तार पर"), b("Two to four lines on angle arms", "एंगल की भुजाओं पर दो से चार लाइन")],
          [b("Coil, 450 mm", "कॉइल, 450 mm"), b("Opens to about 6–8 m", "खुलने पर लगभग 6–8 मीटर"), b("Top of a wall or gate", "दीवार या गेट के ऊपर")],
          [b("Coil, 600 mm", "कॉइल, 600 mm"), b("Opens to about 6–9 m", "खुलने पर लगभग 6–9 मीटर"), b("Yards, godowns, solar plants", "यार्ड, गोदाम, सोलर प्लांट")],
        ] },
      { caption: b("Blade types you may be offered", "ब्लेड की किस्में"),
        head: [b("Blade", "ब्लेड"), b("Length and use", "लंबाई और काम")],
        rows: [
          [b("Short blade", "छोटा ब्लेड"), b("About 22 mm long. The common one.", "लगभग 22 mm लंबा। सबसे आम।")],
          [b("Long blade", "लंबा ब्लेड"), b("About 60 mm. For higher security.", "लगभग 60 mm। ज़्यादा सुरक्षा के लिए।")],
        ] },
    ],
    note: b("Never pull a coil past its opened length: the loops go flat and leave gaps.", "कॉइल को उसकी लंबाई से ज़्यादा मत खींचिए: छल्ले चपटे हो जाते हैं और बीच में जगह छूट जाती है।"),
    ask: [
      { k: "form", options: ["Straight roll", "Coil"] },
      { k: "coilDiameter", options: ["450 mm", "600 mm"] },
      { k: "bundle", options: ["100 m"] },
      { k: "type", options: ["Short blade", "Long blade"] },
    ],
  },
  "jhatka-dori": {
    lead: b("Count the metal strands before you count the metres. For a line that must carry a pulse, the usual rope has 6 plastic strands and 3 stainless steel strands.", "मीटर से पहले धातु के तार गिनिए। जिस लाइन में झटका चलाना है, उसकी आम डोरी में प्लास्टिक की 6 लड़ और स्टेनलेस स्टील के 3 तार होते हैं।"),
    tables: [
      { caption: b("Dori types and rolls", "डोरी की किस्में और रोल"),
        head: [b("Type", "किस्म"), b("Usual make-up", "आम बनावट"), b("Use", "काम")],
        rows: [
          [b("With steel strands", "स्टील के तार वाली"), b("6 plastic + 3 steel strands, about 3 mm thick, rolls of about 600 m", "6 प्लास्टिक + 3 स्टील के तार, लगभग 3 mm मोटी, लगभग 600 मीटर के रोल"), b("Live line on a jhatka machine", "झटका मशीन की चालू लाइन")],
          [b("Plain plastic", "सादी प्लास्टिक"), b("No metal, sold by weight or roll", "धातु नहीं, वज़न या रोल से"), b("Marking, tying, a visible line", "निशान, बँधाई, दिखने वाली लाइन")],
        ] },
      { caption: b("How much dori for a square plot", "चौकोर खेत के लिए कितनी डोरी"),
        head: [b("Plot", "खेत"), b("2 lines", "2 लाइन"), b("3 lines", "3 लाइन"), b("4 lines", "4 लाइन")],
        rows: [
          [b("1 acre", "1 एकड़"), b("508 m", "508 मीटर"), b("762 m", "762 मीटर"), b("1016 m", "1016 मीटर")],
          [b("2 acres", "2 एकड़"), b("720 m", "720 मीटर"), b("1080 m", "1080 मीटर"), b("1440 m", "1440 मीटर")],
          [b("5 acres", "5 एकड़"), b("1138 m", "1138 मीटर"), b("1707 m", "1707 मीटर"), b("2276 m", "2276 मीटर")],
        ] },
    ],
    note: b("Add about 5% for knots and corners. A long, narrow field needs more than a square one of the same area. A jhatka line must run from a proper fence energiser with its own earthing, never from the mains, and people must be warned with boards.", "गाँठ और कोनों के लिए लगभग 5% और जोड़िए। लंबे-पतले खेत में उतने ही बड़े चौकोर खेत से ज़्यादा डोरी लगती है। झटका लाइन सिर्फ़ सही झटका मशीन और उसकी अपनी अर्थिंग से चलाइए, घर की बिजली से कभी नहीं, और चेतावनी के बोर्ड लगाइए।"),
    ask: [
      { k: "type", options: ["With steel strands", "Plain plastic"] },
      { k: "diameter", options: ["3 mm"] },
      { k: "bundle", options: ["600 m"] },
      { k: "colour", options: ["Red", "Green"] },
    ],
  },
  "fencing-insulators": {
    lead: b("Two answers are enough for a quote: what your posts are made of, and how many wires the fence has. Height is the third, for wet or weedy boundaries.", "कोटेशन के लिए दो बातें काफ़ी हैं: खंभे किस चीज़ के हैं, और फेंस में कितने तार हैं। गीली या घास वाली बाउंड्री में तीसरी बात है ऊँचाई।"),
    tables: [
      { caption: b("Which insulator goes where", "कौन-सा इंसुलेटर कहाँ"),
        head: [b("Type", "किस्म"), b("Usual sizes", "आम साइज़"), b("Where", "कहाँ")],
        rows: [
          [b("Line insulator", "लाइन इंसुलेटर"), b("2 inch, 2.5 inch, 3 inch, 4 inch", "2 इंच, 2.5 इंच, 3 इंच, 4 इंच"), b("Every post on a straight run", "सीधी लाइन के हर खंभे पर")],
          [b("Corner insulator", "कॉर्नर इंसुलेटर"), b("2 inch, 3 inch", "2 इंच, 3 इंच"), b("Turns, ends and gates", "मोड़, सिरे और गेट पर")],
        ] },
      { caption: b("Line insulators for one square acre (254 m of boundary)", "एक चौकोर एकड़ के लिए लाइन इंसुलेटर (254 मीटर बाउंड्री)"),
        head: [b("Post every", "खंभा हर"), b("Posts", "खंभे"), b("3 wires", "3 तार"), b("4 wires", "4 तार"), b("5 wires", "5 तार")],
        rows: [
          [b("3 m", "3 मीटर"), "85", "255", "340", "425"],
          [b("5 m", "5 मीटर"), "51", "153", "204", "255"],
          [b("6 m", "6 मीटर"), "43", "129", "172", "215"],
        ] },
    ],
    note: b("Line insulators only: corner insulators are extra. Plastic for outdoor use should be UV-stabilised; ask for that. White and black work alike. Packs of 50 pieces or 100 pieces are common.", "सिर्फ़ लाइन इंसुलेटर: कॉर्नर वाले अलग। बाहर के काम के लिए धूप सहने वाला (UV) प्लास्टिक माँगिए। सफ़ेद और काला दोनों एक जैसा काम करते हैं। 50 या 100 पीस के पैक आम हैं।"),
    ask: [
      { k: "type", options: ["Line insulator", "Corner insulator"] },
      { k: "size", options: ["2 inch", "2.5 inch", "3 inch", "4 inch"] },
      { k: "pack", options: ["50 pieces", "100 pieces"] },
      { k: "colour", options: ["White", "Black"] },
    ],
  },
  "concrete-fencing-poles": {
    lead: b("Start from the height of fence you want to see above the ground, add 2 ft, and that is the pole. A 6 ft pole gives a 4 ft fence.", "ज़मीन के ऊपर जितनी ऊँची फेंस चाहिए, उसमें 2 फीट जोड़िए, वही पोल की लंबाई है। 6 फीट के पोल से 4 फीट की फेंस बनती है।"),
    tables: [
      { caption: b("Pole length and fence height", "पोल की लंबाई और फेंस की ऊँचाई"),
        head: [b("Pole", "पोल"), b("Above ground", "ज़मीन के ऊपर"), b("Weight, about", "वज़न, लगभग"), b("Usual job", "आम काम")],
        rows: [
          [b("6 ft", "6 फीट"), b("4 ft", "4 फीट"), b("45 kg", "45 किलो"), b("Farm, barbed wire", "खेत, कांटेदार तार")],
          [b("7 ft", "7 फीट"), b("5 ft", "5 फीट"), b("53 kg", "53 किलो"), b("Farm, 5 ft chain link", "खेत, 5 फीट चेन लिंक")],
          [b("8 ft", "8 फीट"), b("6 ft", "6 फीट"), b("60 kg", "60 किलो"), b("Plot, 6 ft chain link", "प्लॉट, 6 फीट चेन लिंक")],
          [b("9 ft", "9 फीट"), b("7 ft", "7 फीट"), b("68 kg", "68 किलो"), b("Godown, yard", "गोदाम, यार्ड")],
          [b("10 ft", "10 फीट"), b("7.5 ft", "7.5 फीट"), b("76 kg", "76 किलो"), b("Security line, set in concrete", "सुरक्षा लाइन, कंक्रीट में जमाकर")],
        ] },
      { caption: b("How many poles for a square plot", "चौकोर खेत में कितने पोल"),
        head: [b("Plot", "खेत"), b("Every 8 ft", "हर 8 फीट"), b("Every 10 ft", "हर 10 फीट"), b("Every 12 ft", "हर 12 फीट")],
        rows: [
          [b("1 acre", "1 एकड़"), "105", "84", "70"],
          [b("2 acres", "2 एकड़"), "148", "119", "99"],
          [b("5 acres", "5 एकड़"), "234", "187", "156"],
        ] },
      { caption: b("Sections", "मोटाई"),
        head: [b("Section", "मोटाई"), b("Where it is used", "कहाँ लगता है")],
        rows: [
          ["4 x 4 in", b("The usual farm and plot post", "खेत और प्लॉट का आम पोल")],
          ["4 x 3 in", b("Lighter line post, also for a jhatka fence", "हल्का लाइन पोल, झटका फेंस के लिए भी")],
          ["5 x 5 in", b("Corner, gate and strainer posts", "कोने, गेट और खिंचाव वाले पोल")],
        ] },
    ],
    note: b("Weights are worked out for a solid 4 x 4 inch pole; tapered or thinner poles weigh less. Add braced posts at corners and gates.", "वज़न 4 x 4 इंच के ठोस पोल का हिसाब है; ऊपर से पतले या कम मोटाई के पोल हल्के होते हैं। कोनों और गेट पर सहारे वाले पोल अलग जोड़िए।"),
    ask: [
      { k: "length", options: ["6 ft", "7 ft", "8 ft", "9 ft", "10 ft"] },
      { k: "size", options: ["4 x 4 in", "4 x 3 in", "5 x 5 in"] },
      { k: "use", options: ["Barbed wire", "Chain link", "Jhatka fence"] },
    ],
  },
  "jhatka-machine-fencing-wire": {
    lead: b("1.5 mm is the size most farm fences use. Thinner wire goes further per kilo but breaks sooner when an animal runs into it.", "ज़्यादातर खेतों की फेंस में 1.5 mm लगता है। पतला तार एक किलो में ज़्यादा चलता है, पर जानवर के टकराने पर जल्दी टूटता है।"),
    tables: [
      { caption: b("Wire size and metres", "तार का साइज़ और मीटर"),
        head: [b("Wire", "तार"), b("1 kg, about", "1 किलो, लगभग"), b("10 kg, about", "10 किलो, लगभग"), b("Usual job", "आम काम")],
        rows: [
          ["1 mm", b("162 m", "162 मीटर"), b("1,620 m", "1,620 मीटर"), b("Light, short lines", "हल्की, छोटी लाइन")],
          ["1.5 mm", b("72 m", "72 मीटर"), b("720 m", "720 मीटर"), b("Usual farm fence", "खेत की आम फेंस")],
          ["2 mm", b("40 m", "40 मीटर"), b("405 m", "405 मीटर"), b("Long runs, cattle", "लंबी लाइन, मवेशी")],
          ["2.5 mm", b("26 m", "26 मीटर"), b("260 m", "260 मीटर"), b("Strong permanent line", "मज़बूत पक्की लाइन")],
        ] },
    ],
    note: b("Metres are worked out from the wire diameter. Packs of 5 kg, 10 kg and 20 kg are common in the trade.", "मीटर तार के व्यास से निकाले हैं। बाज़ार में 5, 10 और 20 किलो के पैक आम हैं।"),
    ask: [
      { k: "wire", options: ["1 mm", "1.5 mm", "2 mm", "2.5 mm"] },
      { k: "coil", options: ["5 kg", "10 kg", "20 kg"] },
    ],
    faqs: [
      { q: b("Is clutch wire the same as jhatka wire?", "क्या क्लच वायर और झटका तार एक ही हैं?"),
        a: b("In farm fencing many sellers say clutch wire when they mean jhatka wire. The clutch wire on our own list is thin cable wire for vehicles and machines. For a fence, ask for jhatka wire and give the size in mm.", "खेत की फेंसिंग में कई दुकानदार झटका तार को ही क्लच वायर कह देते हैं। हमारी सूची का क्लच वायर गाड़ी और मशीन की केबल का पतला तार है। फेंस के लिए झटका तार माँगिए और mm में साइज़ बताइए।") },
    ],
  },
  "gi-wire": {
    lead: b("Two GI wires of the same gauge can carry very different amounts of zinc, and the zinc decides how long the wire lasts outdoors. Ask for the coating as light, medium or heavy, or in grams per square metre.", "एक ही गेज के दो जीआई तारों पर ज़िंक की मात्रा बहुत अलग हो सकती है, और बाहर तार कितना चलेगा यह ज़िंक से तय होता है। कोटिंग हल्की, मध्यम या भारी, या ग्राम प्रति वर्ग मीटर में पूछिए।"),
    tables: [
      { caption: b("Least zinc for each coating (grams per sq m)", "हर कोटिंग में कम से कम ज़िंक (ग्राम प्रति वर्ग मीटर)"),
        head: [b("Gauge (mm)", "गेज (mm)"), b("Light coating", "हल्की कोटिंग"), b("Medium coating", "मध्यम कोटिंग"), b("Heavy coating", "भारी कोटिंग")],
        rows: [
          ["8 SWG (4.06)", "130", "150", "290"],
          ["10 SWG (3.25)", "110", "135", "270"],
          ["12 SWG (2.64)", "90", "120", "260"],
          ["14 SWG (2.03)", "70", "105", "240"],
          ["16 SWG (1.63)", "60", "95", "230"],
          ["18 SWG (1.22)", "40", "90", "180"],
        ] },
    ],
    note: b("From IS 4826:1979 for soft wire; the standard has since been revised, so take these as a guide. Light coating suits indoor and short jobs, heavy coating suits fences.", "IS 4826:1979 से, नरम तार के लिए; मानक बाद में बदला है, इसलिए इसे अंदाज़े के लिए मानिए। हल्की कोटिंग अंदर के और थोड़े समय के काम के लिए, भारी कोटिंग फेंस के लिए।"),
    ask: [
      { k: "finish", options: ["Light coating", "Medium coating", "Heavy coating"] },
    ],
  },
  "binding-wire": {
    lead: b("18 gauge is the site standard for tying sariya. Take 16 for heavy bars and 20 for light tying and packing.", "सरिया बाँधने के लिए साइट पर 18 गेज चलता है। मोटे सरिये के लिए 16 और हल्की बँधाई या पैकिंग के लिए 20 लीजिए।"),
    tables: [
      { caption: b("Binding wire gauges", "बाइंडिंग तार के गेज"),
        head: [b("Gauge", "गेज"), b("mm", "mm"), b("1 kg, about", "1 किलो, लगभग"), b("Usual job", "आम काम")],
        rows: [
          ["16 SWG", "1.63", b("61 m", "61 मीटर"), b("Thick bars, shuttering", "मोटा सरिया, सेंट्रिंग")],
          ["18 SWG", "1.22", b("109 m", "109 मीटर"), b("Slab and column steel", "स्लैब और कॉलम का सरिया")],
          ["20 SWG", "0.91", b("196 m", "196 मीटर"), b("Light tying, packing", "हल्की बँधाई, पैकिंग")],
        ] },
      { caption: b("Tata Wiron binding wire: the maker's sizes", "टाटा वायरॉन बाइंडिंग तार: कंपनी के साइज़"),
        head: [b("Wire", "तार"), b("Nearest gauge", "नज़दीकी गेज"), b("1 kg, about", "1 किलो, लगभग")],
        rows: [
          ["1.22 mm", "18 SWG", b("109 m", "109 मीटर")],
          ["0.91 mm", "20 SWG", b("196 m", "196 मीटर")],
          ["0.89 mm", "20 SWG", b("205 m", "205 मीटर")],
          ["0.71 mm", "22 SWG", b("321 m", "321 मीटर")],
          ["0.61 mm", "23 SWG", b("435 m", "435 मीटर")],
        ] },
    ],
    note: b("Lengths are worked out from the wire size. Tata packs its binding wire as 30 kg, in six 5 kg bundles with a steel strap embossed TATA WIRON.", "लंबाई तार की मोटाई से निकाली गई है। टाटा अपना बाइंडिंग तार 30 किलो के पैक में देता है, 5 किलो के छह बंडल, जिनकी स्टील की पट्टी पर TATA WIRON उभरा होता है।"),
    ask: [
      { k: "gauge", options: ["20 SWG"] },
      { k: "pack", options: [], tata: ["5 kg bundle", "30 kg pack"] },
    ],
    faqs: [
      { q: b("Do you sell Tata binding wire?", "क्या टाटा का बाइंडिंग तार मिलता है?"),
        a: b("Yes. We sell Tata Wiron binding wire as well as the regular black annealed wire. Tell us the size in mm or the gauge, and the kilos, and we give you both rates.", "जी हाँ। हम टाटा वायरॉन बाइंडिंग तार भी बेचते हैं और सादा काला एनील्ड तार भी। mm या गेज में साइज़ और कितने किलो चाहिए, बताइए, हम दोनों के रेट बता देंगे।") },
      { q: b("How do I know Tata Wiron binding wire is genuine?", "असली टाटा वायरॉन बाइंडिंग तार कैसे पहचानें?"),
        a: b("Look at the steel strap around the bundle: TATA WIRON is embossed on it. Ask for the brand to be written on your bill.", "बंडल पर बँधी स्टील की पट्टी देखिए: उस पर TATA WIRON उभरा होता है। बिल पर ब्रांड लिखवाइए।") },
    ],
  },
  "gi-weldmesh": {
    lead: b("Pick the opening by what must not pass, then the wire by the load. Rolls suit fences and cages; panels suit guards and anything that must stay flat.", "खाना इस हिसाब से चुनिए कि क्या नहीं निकलना चाहिए, फिर तार ज़ोर के हिसाब से। रोल फेंस और पिंजरे के लिए, पैनल गार्ड और उस काम के लिए जहाँ जाली सीधी रहनी चाहिए।"),
    tables: [
      { caption: b("Weldmesh by job", "काम के हिसाब से वेल्डमेश"),
        head: [b("Opening", "खाना"), b("Inches", "इंच"), b("Wire (mm)", "तार (mm)"), b("Usual job", "आम काम")],
        rows: [
          ["12 x 12 mm", "1/2\"", "1.6–2", b("Cages, vents, rat proofing", "पिंजरे, वेंट, चूहों से बचाव")],
          ["25 x 25 mm", "1\"", "2, 2.5, 3", b("Bird cages, window guards", "पक्षी के पिंजरे, खिड़की के गार्ड")],
          ["25 x 50 mm", "1\" x 2\"", "2, 2.5, 3", b("Animal pens, partitions", "जानवरों के बाड़े, पार्टिशन")],
          ["40 x 40 mm", "1.5\"", "2.5, 3", b("Onion storage walls", "प्याज़ गोदाम की दीवार")],
          ["50 x 50 mm", "2\"", "2, 2.5, 3, 4", b("Fences, garden, partitions", "फेंस, बगीचा, पार्टिशन")],
          ["75 x 75 mm", "3\"", "2.5, 3, 4", b("Boundary fence, stock pens", "बाउंड्री फेंस, पशु बाड़े")],
          ["100 x 100 mm", "4\"", "2.5–4", b("Fish and biofloc tanks, trellis", "मछली और बायोफ्लॉक टैंक, बेल का सहारा")],
          ["150 x 150 mm", "6\"", "3–6", b("Large light panels", "बड़े हल्के पैनल")],
        ] },
      { caption: b("Roll and panel sizes", "रोल और पैनल के साइज़"),
        head: [b("Supplied as", "किस रूप में"), b("Height or width", "ऊँचाई या चौड़ाई"), b("Length", "लंबाई")],
        rows: [
          [b("Roll", "रोल"), b("3 ft, 4 ft, 5 ft, 6 ft, 8 ft", "3, 4, 5, 6, 8 फीट"), b("15 m (50 ft) or 30 m", "15 मीटर (50 फीट) या 30 मीटर")],
          [b("Panel", "पैनल"), b("4 ft", "4 फीट"), b("8 ft", "8 फीट")],
        ] },
    ],
    note: b("Not every wire is made in every opening and height. Ask for the opening and the wire in mm: 12 gauge is written as anything from 2.5 to 2.7 mm.", "हर तार हर खाने और ऊँचाई में नहीं बनता। खाना और तार दोनों mm में पूछिए: 12 गेज को 2.5 से 2.7 mm तक कुछ भी लिखा जाता है।"),
    ask: [
      { k: "opening", options: ["12 x 12 mm", "25 x 50 mm", "40 x 40 mm"] },
      { k: "wire", options: ["2 mm", "4 mm"] },
      { k: "height", options: ["3 ft", "4 ft", "5 ft", "6 ft", "8 ft"] },
      { k: "bundle", options: ["15 m", "30 m"] },
    ],
    faqs: [
      { q: b("Which weldmesh is used for onion storage?", "प्याज़ के गोदाम में कौन-सी वेल्डमेश लगती है?"),
        a: b("GI weldmesh with an opening of about 1 to 1.5 inch and wire of about 2.5 mm is commonly offered for onion storage walls. The opening must be smaller than your smallest onion. There is no fixed standard size, so send your structure's height and length.", "प्याज़ गोदाम की दीवार के लिए आम तौर पर लगभग 1 से 1.5 इंच खाने और लगभग 2.5 mm तार की जीआई वेल्डमेश दी जाती है। खाना आपके सबसे छोटे प्याज़ से छोटा होना चाहिए। कोई एक तय साइज़ नहीं है, इसलिए ढाँचे की ऊँचाई और लंबाई भेजिए।") },
      { q: b("Is mesh galvanised before or after welding better?", "वेल्डिंग से पहले गैल्वनाइज़ जाली अच्छी या बाद में?"),
        a: b("After welding is better outdoors, because the zinc also covers the welded joints. Mesh made from already galvanised wire costs less and is fine in dry, covered places. Ask which one you are being quoted.", "बाहर के लिए वेल्डिंग के बाद गैल्वनाइज़ हुई जाली अच्छी है, क्योंकि ज़िंक जोड़ों पर भी चढ़ता है। पहले से गैल्वनाइज़ तार की जाली सस्ती है और सूखी, ढकी जगह के लिए ठीक है। पूछिए कि कोटेशन किसका है।") },
    ],
  },
  "ms-weldmesh": {
    lead: b("Pick the opening by what must not pass, then the wire by the load. Rolls suit fences and cages; panels suit guards and anything that must stay flat.", "खाना इस हिसाब से चुनिए कि क्या नहीं निकलना चाहिए, फिर तार ज़ोर के हिसाब से। रोल फेंस और पिंजरे के लिए, पैनल गार्ड और उस काम के लिए जहाँ जाली सीधी रहनी चाहिए।"),
    tables: [
      { caption: b("Weldmesh by job", "काम के हिसाब से वेल्डमेश"),
        head: [b("Opening", "खाना"), b("Inches", "इंच"), b("Wire (mm)", "तार (mm)"), b("Usual job", "आम काम")],
        rows: [
          ["25 x 25 mm", "1\"", "2, 2.5, 3", b("Machine guards, shelves", "मशीन गार्ड, शेल्फ़")],
          ["25 x 50 mm", "1\" x 2\"", "2, 2.5, 3", b("Animal pens, partitions", "जानवरों के बाड़े, पार्टिशन")],
          ["40 x 40 mm", "1.5\"", "2.5, 3", b("Racks, partitions", "रैक, पार्टिशन")],
          ["50 x 50 mm", "2\"", "2, 2.5, 3, 4", b("Fences, garden, partitions", "फेंस, बगीचा, पार्टिशन")],
          ["75 x 75 mm", "3\"", "2.5, 3, 4", b("Boundary fence, stock pens", "बाउंड्री फेंस, पशु बाड़े")],
          ["100 x 100 mm", "4\"", "3–6", b("Slab and floor concrete", "स्लैब और फ़र्श का कंक्रीट")],
          ["150 x 150 mm", "6\"", "3–6", b("Slab and road concrete", "स्लैब और सड़क का कंक्रीट")],
        ] },
      { caption: b("Roll and panel sizes", "रोल और पैनल के साइज़"),
        head: [b("Supplied as", "किस रूप में"), b("Height or width", "ऊँचाई या चौड़ाई"), b("Length", "लंबाई")],
        rows: [
          [b("Roll", "रोल"), b("3 ft, 4 ft, 5 ft, 6 ft, 8 ft", "3, 4, 5, 6, 8 फीट"), b("15 m (50 ft) or 30 m", "15 मीटर (50 फीट) या 30 मीटर")],
          [b("Panel", "पैनल"), b("4 ft", "4 फीट"), b("8 ft", "8 फीट")],
        ] },
    ],
    note: b("Not every wire is made in every opening and height. Ask for the opening and the wire in mm: 12 gauge is written as anything from 2.5 to 2.7 mm.", "हर तार हर खाने और ऊँचाई में नहीं बनता। खाना और तार दोनों mm में पूछिए: 12 गेज को 2.5 से 2.7 mm तक कुछ भी लिखा जाता है।"),
    ask: [
      { k: "opening", options: ["25 x 50 mm", "40 x 40 mm"] },
      { k: "wire", options: ["2 mm", "4 mm", "5 mm", "6 mm"] },
      { k: "height", options: ["3 ft", "4 ft", "5 ft", "6 ft", "8 ft"] },
      { k: "bundle", options: ["15 m", "30 m"] },
    ],
    faqs: [
      { q: b("Weldmesh or chain link for a fence?", "फेंस के लिए वेल्डमेश या चेन लिंक?"),
        a: b("Chain link bends with the ground, costs less and suits long farm lines. Weldmesh is stiff, stays flat and is harder to push open, so it suits yards, cages and short boundaries on level ground.", "चेन लिंक ज़मीन के साथ मुड़ जाती है, सस्ती है और खेत की लंबी लाइन के लिए ठीक है। वेल्डमेश कड़ी होती है, सीधी रहती है और उसे खोलना मुश्किल है, इसलिए यार्ड, पिंजरे और समतल ज़मीन की छोटी बाउंड्री के लिए ठीक है।") },
    ],
  },
  "pvc-coated-weldmesh": {
    lead: b("The green coat sits over the wire, so ask for both figures: the steel inside and the size over the plastic. The steel carries the load.", "हरा कोट तार के ऊपर होता है, इसलिए दोनों नाप पूछिए: अंदर का स्टील और प्लास्टिक समेत मोटाई। ज़ोर स्टील ही उठाता है।"),
    tables: [
      { caption: b("Openings and heights", "खाने और ऊँचाई"),
        head: [b("Opening", "खाना"), b("Height", "ऊँचाई"), b("Usual job", "आम काम")],
        rows: [
          ["12 x 12 mm", b("3 ft, 4 ft", "3, 4 फीट"), b("Balcony, small pets", "बालकनी, छोटे पालतू")],
          ["25 x 25 mm", b("3 ft, 4 ft, 5 ft", "3, 4, 5 फीट"), b("Garden, terrace, cages", "बगीचा, छत, पिंजरे")],
          ["50 x 50 mm", b("4 ft, 5 ft, 6 ft", "4, 5, 6 फीट"), b("Garden and park fence", "बगीचे और पार्क की फेंस")],
        ] },
    ],
    note: b("Rolls are usually 15 m. Cut ends lose the coat, so seal them with paint.", "रोल आम तौर पर 15 मीटर का होता है। कटे सिरों से कोट हट जाता है, इसलिए वहाँ पेंट लगाइए।"),
    ask: [
      { k: "opening", options: ["12 x 12 mm", "25 x 25 mm", "50 x 50 mm"] },
      { k: "height", options: ["3 ft", "4 ft", "5 ft", "6 ft"] },
    ],
  },
  "chicken-net": {
    lead: b("The smallest bird or animal sets the opening. Chicks need half or three-quarter inch; grown hens are held by 1 inch.", "सबसे छोटे पक्षी या जानवर से खाना तय होता है। चूज़ों के लिए आधा या पौन इंच चाहिए; बड़ी मुर्गी 1 इंच से रुक जाती है।"),
    tables: [
      { caption: b("Hexagonal mesh by opening", "खाने के हिसाब से मुर्गा जाली"),
        head: [b("Opening", "खाना"), b("mm", "mm"), b("Wire (mm)", "तार (mm)"), b("Usual job", "आम काम")],
        rows: [
          ["1/2\"", "13", "0.6–0.9", b("Chicks, quail, plaster joints", "चूज़े, बटेर, प्लास्टर के जोड़")],
          ["3/4\"", "19", "0.6–1.1", b("Growing birds, plaster", "बढ़ते पक्षी, प्लास्टर")],
          ["1\"", "25", "0.7–0.9", b("Hens, plants", "मुर्गी, पौधे")],
          ["1.5\"", "38", "0.9–1.25", b("Ducks, light pens", "बत्तख, हल्के बाड़े")],
          ["2\"", "50", "0.9–1.6", b("Tree guards, garden", "पेड़ की सुरक्षा, बगीचा")],
        ] },
      { caption: b("Roll sizes", "रोल के साइज़"),
        head: [b("Width", "चौड़ाई"), b("Length", "लंबाई")],
        rows: [
          [b("3 ft, 4 ft, 5 ft, 6 ft", "3, 4, 5, 6 फीट"), b("15 m, 30 m or 45 m, by the maker", "15, 30 या 45 मीटर, बनाने वाले के हिसाब से")],
        ] },
    ],
    note: b("Wire ranges follow IS 3150 and trade sizes. A thicker wire costs more per roll and lasts longer outdoors.", "तार की मोटाई IS 3150 और बाज़ार के साइज़ से है। मोटा तार प्रति रोल महँगा है और बाहर ज़्यादा चलता है।"),
    ask: [
      { k: "opening", options: ["1/2\"", "3/4\"", "1\"", "1.5\"", "2\""] },
      { k: "width", options: ["3 ft", "4 ft", "5 ft", "6 ft"] },
      { k: "bundle", options: ["15 m", "30 m", "45 m"] },
    ],
    faqs: [
      { q: b("Chicken mesh or weldmesh for a poultry shed?", "मुर्गी के शेड में मुर्गा जाली या वेल्डमेश?"),
        a: b("Chicken mesh keeps birds in and costs less. Dogs and wild cats can tear or push through it, so use 1 inch GI weldmesh on the lower 2 to 3 ft and chicken mesh above.", "मुर्गा जाली पक्षियों को अंदर रखती है और सस्ती है। कुत्ते और जंगली बिल्ली इसे फाड़ या धकेल सकते हैं, इसलिए नीचे के 2 से 3 फीट में 1 इंच जीआई वेल्डमेश और ऊपर मुर्गा जाली लगाइए।") },
    ],
  },
  "square-mesh": {
    lead: b("Plastic mesh is ordered by opening, height and weight in GSM (grams per square metre). A higher GSM is stiffer.", "प्लास्टिक जाली खाने, ऊँचाई और GSM (ग्राम प्रति वर्ग मीटर) से ली जाती है। ज़्यादा GSM यानी ज़्यादा कड़ी जाली।"),
    tables: [
      { caption: b("Square plastic mesh by opening", "खाने के हिसाब से चौकोर प्लास्टिक जाली"),
        head: [b("Opening", "खाना"), b("Usual job", "आम काम")],
        rows: [
          ["5 x 5 mm", b("Screens, seed trays", "छनाई, बीज की ट्रे")],
          ["10 x 10 mm", b("Balcony, drains, coolers", "बालकनी, नाली, कूलर")],
          ["12 x 12 mm", b("Bird guard, garden", "पक्षी से बचाव, बगीचा")],
          ["25 x 25 mm", b("Garden and poultry fence", "बगीचे और मुर्गी की फेंस")],
          ["50 x 50 mm", b("Climbing plants, light boundary", "बेल, हल्की बाउंड्री")],
        ] },
    ],
    note: b("Heights of 3 ft, 4 ft and 5 ft in 25 m rolls are usual, and 300 to 400 GSM for fence grades.", "3, 4 और 5 फीट ऊँचाई, 25 मीटर के रोल आम हैं, और फेंस वाली जाली 300 से 400 GSM की।"),
    ask: [
      { k: "opening", options: ["5 x 5 mm", "10 x 10 mm", "12 x 12 mm", "25 x 25 mm", "50 x 50 mm"] },
      { k: "height", options: ["3 ft", "4 ft", "5 ft"] },
    ],
    faqs: [
      { q: b("Square or hexagonal plastic mesh?", "चौकोर प्लास्टिक जाली या हेक्सागोनल?"),
        a: b("Square mesh is stiffer and has small openings, so it suits balconies, screens and drains. Hexagonal mesh is lighter and stretches a little, so it suits poultry and long garden runs.", "चौकोर जाली कड़ी होती है और खाने छोटे होते हैं, इसलिए बालकनी, छनाई और नाली के लिए ठीक है। हेक्सागोनल जाली हल्की है और थोड़ी खिंचती है, इसलिए मुर्गी और बगीचे की लंबी लाइन के लिए ठीक है।") },
    ],
  },
  "crimp-wiremesh": {
    lead: b("Crimped mesh is chosen by the clear opening, because it is mostly used to sort or hold material. Match the opening to the size that must stay on top.", "क्रिम्प जाली खुले खाने से चुनी जाती है, क्योंकि यह ज़्यादातर माल छानने या रोकने में लगती है। खाना उस साइज़ का लीजिए जिसे ऊपर रोकना है।"),
    tables: [
      { caption: b("Openings and wire", "खाने और तार"),
        head: [b("Opening", "खाना"), b("Wire (mm)", "तार (mm)"), b("Usual job", "आम काम")],
        rows: [
          ["10 x 10 mm", "2 mm", b("Fine gravel, grain", "बारीक गिट्टी, अनाज")],
          ["12 x 12 mm", "2, 3 mm", b("Gravel, sand reject", "गिट्टी, रेत का रोड़ा")],
          ["25 x 25 mm", "2.5, 3", b("Stone, machine guards", "पत्थर, मशीन गार्ड")],
          ["50 x 50 mm", b("3 and thicker", "3 और मोटा"), b("Large stone, partitions", "बड़ा पत्थर, पार्टिशन")],
        ] },
    ],
    note: b("Vibrating screens wear quickly: say so when you ask, so a thicker or harder wire can be quoted.", "हिलने वाली स्क्रीन जल्दी घिसती है: पूछते समय बताइए, ताकि मोटे या सख़्त तार का रेट मिले।"),
    ask: [
      { k: "opening", options: ["10 x 10 mm", "12 x 12 mm"] },
      { k: "wire", options: ["2 mm"] },
    ],
  },
  "gi-perforated-sheet": {
    lead: b("Give five figures in this order and the sheet can be quoted without a drawing: metal, thickness, hole shape and size, centre-to-centre distance, sheet size.", "पाँच बातें इसी क्रम में दीजिए, फिर बिना ड्रॉइंग के रेट मिल जाता है: धातु, मोटाई, छेद का आकार और साइज़, छेद से छेद की दूरी, शीट का साइज़।"),
    tables: [
      { caption: b("Hole sizes and where they are used", "छेद के साइज़ और उनके काम"),
        head: [b("Hole", "छेद"), b("Usual job", "आम काम")],
        rows: [
          ["1 mm", b("Fine sieving, filters", "बारीक छनाई, फ़िल्टर")],
          ["2 mm", b("Grain cleaning, speaker covers", "अनाज की सफ़ाई, स्पीकर कवर")],
          ["3 mm", b("Grain and seed grading", "अनाज और बीज की छँटाई")],
          ["4 mm", b("Grading, vents", "छँटाई, वेंट")],
          ["5 mm", b("Panels, guards, shelves", "पैनल, गार्ड, शेल्फ़")],
          ["6 mm", b("Machine guards, railings", "मशीन गार्ड, रेलिंग")],
          ["8 mm", b("Drain covers, screens", "नाली के ढक्कन, स्क्रीन")],
          ["10 mm", b("Drain covers, facades", "नाली के ढक्कन, दीवार की सजावट")],
        ] },
      { caption: b("Sheet sizes to ask for", "शीट के साइज़"),
        head: [b("Sheet", "शीट"), b("mm", "mm")],
        rows: [
          ["8 x 4 ft", "1220 x 2440"],
          ["8 x 3 ft", "915 x 2440"],
          [b("Metric sheet", "मीट्रिक शीट"), "1250 x 2500 mm"],
        ] },
    ],
    note: b("As a rule the hole should not be smaller than the thickness of the sheet. For a thresher, mill or chaff cutter bring the old sheet or a sample: hole sizes differ by machine and crop.", "आम नियम: छेद शीट की मोटाई से छोटा नहीं होना चाहिए। थ्रेशर, चक्की या चारा मशीन के लिए पुरानी जाली या सैंपल लाइए: छेद मशीन और फ़सल के हिसाब से बदलते हैं।"),
    ask: [
      { k: "hole", options: ["1 mm", "4 mm", "8 mm", "10 mm"] },
      { k: "size", options: ["8 x 4 ft", "8 x 3 ft", "1250 x 2500 mm"] },
    ],
    faqs: [
      { q: b("GI or MS perforated sheet?", "जीआई परफोरेटेड शीट लें या एमएस?"),
        a: b("GI has a zinc coat and suits damp or outdoor places, though the punched edges are bare and should be painted. MS costs less, welds easily and needs paint. Where food is touched or washed daily, ask about stainless steel.", "जीआई पर ज़िंक की परत होती है और यह नमी या बाहर के लिए ठीक है, पर छेद के किनारे खुले रहते हैं, उन पर पेंट कीजिए। एमएस सस्ती है, आसानी से वेल्ड होती है और पेंट माँगती है। जहाँ खाना छुए या रोज़ धुलाई हो, वहाँ स्टेनलेस स्टील पूछिए।") },
    ],
  },
  "ms-perforated-sheet": {
    lead: b("Give five figures in this order and the sheet can be quoted without a drawing: metal, thickness, hole shape and size, centre-to-centre distance, sheet size.", "पाँच बातें इसी क्रम में दीजिए, फिर बिना ड्रॉइंग के रेट मिल जाता है: धातु, मोटाई, छेद का आकार और साइज़, छेद से छेद की दूरी, शीट का साइज़।"),
    tables: [
      { caption: b("Hole sizes and where they are used", "छेद के साइज़ और उनके काम"),
        head: [b("Hole", "छेद"), b("Usual job", "आम काम")],
        rows: [
          ["1 mm", b("Fine sieving, filters", "बारीक छनाई, फ़िल्टर")],
          ["2 mm", b("Grain cleaning, speaker covers", "अनाज की सफ़ाई, स्पीकर कवर")],
          ["3 mm", b("Grain and seed grading", "अनाज और बीज की छँटाई")],
          ["4 mm", b("Grading, vents", "छँटाई, वेंट")],
          ["5 mm", b("Panels, guards, shelves", "पैनल, गार्ड, शेल्फ़")],
          ["6 mm", b("Machine guards, railings", "मशीन गार्ड, रेलिंग")],
          ["8 mm", b("Drain covers, screens", "नाली के ढक्कन, स्क्रीन")],
          ["10 mm", b("Drain covers, facades", "नाली के ढक्कन, दीवार की सजावट")],
        ] },
      { caption: b("Sheet sizes to ask for", "शीट के साइज़"),
        head: [b("Sheet", "शीट"), b("mm", "mm")],
        rows: [
          ["8 x 4 ft", "1220 x 2440"],
          ["8 x 3 ft", "915 x 2440"],
          [b("Metric sheet", "मीट्रिक शीट"), "1250 x 2500 mm"],
        ] },
    ],
    note: b("As a rule the hole should not be smaller than the thickness of the sheet. For a thresher, mill or chaff cutter bring the old sheet or a sample: hole sizes differ by machine and crop.", "आम नियम: छेद शीट की मोटाई से छोटा नहीं होना चाहिए। थ्रेशर, चक्की या चारा मशीन के लिए पुरानी जाली या सैंपल लाइए: छेद मशीन और फ़सल के हिसाब से बदलते हैं।"),
    ask: [
      { k: "hole", options: ["1 mm", "4 mm", "8 mm", "10 mm"] },
      { k: "size", options: ["8 x 4 ft", "8 x 3 ft", "1250 x 2500 mm"] },
    ],
  },
  "tmt-bars": {
    lead: b("Decide the grade with your engineer first, then the diameter, then the brand. Two brands in the same grade and diameter meet the same Indian Standard, IS 1786.", "पहले इंजीनियर से ग्रेड तय कीजिए, फिर साइज़, फिर ब्रांड। एक ही ग्रेड और साइज़ के दो ब्रांड एक ही भारतीय मानक IS 1786 पर बनते हैं।"),
    tables: [
      { caption: b("TMT grades", "सरिये के ग्रेड"),
        head: [b("Grade", "ग्रेड"), b("Strength (N/sq mm)", "मज़बूती (N/वर्ग mm)"), b("Stretch, at least", "खिंचाव, कम से कम"), b("Meaning", "मतलब")],
        rows: [
          ["Fe 500", "500", "12%", b("General building work", "आम निर्माण")],
          ["Fe 500D", "500", "16%", b("Same strength, bends and stretches more", "मज़बूती वही, मुड़ता और खिंचता ज़्यादा है")],
          ["Fe 550", "550", "10%", b("Stronger, less stretch", "ज़्यादा मज़बूत, खिंचाव कम")],
          ["Fe 550D", "550", "14.5%", b("Stronger, with more stretch than Fe 550", "ज़्यादा मज़बूत, और Fe 550 से ज़्यादा खिंचाव")],
        ] },
      { caption: b("TMT brands you can ask us for", "ये ब्रांड आप हमसे पूछ सकते हैं"),
        head: [b("Brand", "ब्रांड"), b("Maker", "बनाने वाला"), b("Grades the maker lists", "कंपनी के बताए ग्रेड")],
        rows: [
          [b("Tata Tiscon", "टाटा टिस्कॉन"), b("Tata Steel", "टाटा स्टील"), "Fe 550, Fe 550D, CRS"],
          [b("Moira", "मोयरा"), b("Jaideep Ispat & Alloys, Pithampur", "जयदीप इस्पात एंड अलॉयज़, पीथमपुर"), "Fe 500, Fe 500D, Fe 550, Fe 550D (CRS)"],
          [b("JSW Neosteel", "जेएसडब्ल्यू नियोस्टील"), b("JSW Steel", "जेएसडब्ल्यू स्टील"), "Fe 500D, Fe 550D, CRS"],
          [b("Jindal Panther", "जिंदल पैंथर"), b("Jindal Steel", "जिंदल स्टील"), "Fe 500D, Fe 550D, Fe 600, CRS"],
          [b("SAIL", "सेल"), b("Steel Authority of India", "स्टील अथॉरिटी ऑफ इंडिया"), b("Ask for the grade", "ग्रेड पूछिए")],
          [b("Kamdhenu Nxt", "कामधेनु नेक्स्ट"), b("Kamdhenu Limited", "कामधेनु लिमिटेड"), "Fe 500, Fe 500D, Fe 550, Fe 550D"],
          [b("Goel TMT", "गोयल टीएमटी"), b("Goel Group", "गोयल ग्रुप"), "Fe 550D, Fe 600, CRS"],
        ] },
    ],
    note: b("The brand available changes with the day and the diameter, so ask before you plan around one. Naming a brand here does not mean we are its appointed dealer. Bars per bundle differ by maker (one gives 8 bars of 12 mm, another 5), so order by weight or by number of bars. CRS means corrosion resistant steel.", "कौन-सा ब्रांड मिलेगा, यह दिन और साइज़ से बदलता है, इसलिए पहले पूछ लीजिए। यहाँ ब्रांड का नाम लिखने का मतलब यह नहीं कि हम उसके नियुक्त डीलर हैं। एक बंडल में कितने सरिये, यह हर कंपनी में अलग है (12 mm के कहीं 8, कहीं 5), इसलिए वज़न या सरियों की गिनती से ऑर्डर कीजिए। CRS यानी ज़ंग कम पकड़ने वाला स्टील।"),
    ask: [
      { k: "make", options: ["Tata Tiscon", "Moira", "JSW Neosteel", "Jindal Panther", "SAIL", "Kamdhenu Nxt", "Goel TMT", "Any brand"] },
      { k: "grade", options: ["Fe 550D"] },
    ],
    faqs: [
      { q: b("What is the difference between Fe 500D and Fe 550D?", "Fe 500D और Fe 550D में क्या फ़र्क है?"),
        a: b("Fe 550D is about 10% stronger. Fe 500D stretches a little more before it breaks. Both are ductile grades under IS 1786. Your engineer's drawing names one of them; do not swap grades without asking.", "Fe 550D लगभग 10% ज़्यादा मज़बूत है। Fe 500D टूटने से पहले थोड़ा ज़्यादा खिंचता है। IS 1786 में दोनों लचीले ग्रेड हैं। इंजीनियर की ड्रॉइंग में एक ग्रेड लिखा होता है; पूछे बिना ग्रेड मत बदलिए।") },
      { q: b("Is a sariya rod 12 metres or 40 feet?", "सरिये की छड़ 12 मीटर की होती है या 40 फीट की?"),
        a: b("Mills make 12 m rods, which is 39.4 ft; many people simply say 40 ft. A true 40 ft is 12.19 m and weighs about 1.6% more. When you compare weights, check which length the chart uses.", "कारखाने 12 मीटर की छड़ बनाते हैं, यानी 39.4 फीट; बोलचाल में लोग 40 फीट कह देते हैं। पूरे 40 फीट 12.19 मीटर होते हैं और वज़न लगभग 1.6% ज़्यादा होता है। वज़न मिलाते समय देखिए कि चार्ट किस लंबाई का है।") },
    ],
  },
  "mosquito-net": {
    lead: b("The count tells you how fine the mesh is: 18 x 16 means 18 and 16 threads in an inch, the usual mosquito size. The width should cover your widest shutter without a joint.", "काउंट से पता चलता है कि जाली कितनी बारीक है: 18 x 16 यानी एक इंच में 18 और 16 धागे, मच्छर रोकने का आम साइज़। चौड़ाई इतनी लीजिए कि सबसे चौड़ा पल्ला बिना जोड़ के ढक जाए।"),
    tables: [
      { caption: b("Mosquito mesh by material", "मटेरियल के हिसाब से मच्छर जाली"),
        head: [b("Material", "मटेरियल"), b("Usual count", "आम काउंट"), b("Good for", "किसके लिए")],
        rows: [
          [b("Fibreglass", "फाइबरग्लास"), "18 x 16", b("Sliding and roll-up shutters", "स्लाइडिंग और लिपटने वाले पल्ले")],
          [b("Aluminium", "एल्युमिनियम"), "14 x 14", b("Fixed frames, light weight", "फिक्स फ़्रेम, हल्का वज़न")],
          [b("Stainless steel", "स्टेनलेस स्टील"), "18 x 16", b("Where rats, pets or children push it", "जहाँ चूहे, पालतू या बच्चे ज़ोर लगाएँ")],
        ] },
    ],
    note: b("Rolls are usually 30 m (100 ft) long in widths of 2 ft, 3 ft, 4 ft, 5 ft and 6 ft. Any width can be cut to length.", "रोल आम तौर पर 30 मीटर (100 फीट) लंबे, 2, 3, 4, 5 और 6 फीट चौड़ाई में होते हैं। किसी भी चौड़ाई में लंबाई काटकर मिलती है।"),
    ask: [
      { k: "width", options: ["2 ft", "5 ft", "6 ft"] },
    ],
  },
  "fiber-mesh": {
    lead: b("Fibreglass mesh is sold by weight in GSM (grams per square metre) and by opening. For plaster, ask for alkali-resistant mesh, since cement eats plain glass.", "फाइबरग्लास जाली GSM (ग्राम प्रति वर्ग मीटर) और खाने से बिकती है। प्लास्टर के लिए क्षार सहने वाली (alkali-resistant) जाली माँगिए, क्योंकि सीमेंट सादे काँच को गला देता है।"),
    tables: [
      { caption: b("Which weight for which job", "किस काम के लिए कितना GSM"),
        head: [b("Weight", "वज़न"), b("Opening", "खाना"), b("Usual job", "आम काम")],
        rows: [
          ["45 GSM", "2.5 x 2.5 mm", b("Waterproofing coats", "वॉटरप्रूफिंग की परत")],
          ["80 GSM", "5 x 5 mm", b("Putty and thin plaster", "पुट्टी और पतला प्लास्टर")],
          ["120 GSM", "5 x 5 mm", b("Wall plaster, block joints", "दीवार का प्लास्टर, ब्लॉक के जोड़")],
          ["145 GSM", "5 x 5 mm", b("Outside plaster", "बाहर का प्लास्टर")],
          ["160 GSM", "10 x 10 mm", b("Thick plaster, large walls", "मोटा प्लास्टर, बड़ी दीवारें")],
        ] },
    ],
    note: b("Full-width rolls are usually 1 m x 50 m.", "पूरी चौड़ाई के रोल आम तौर पर 1 x 50 मीटर के होते हैं।"),
    ask: [
      { k: "grade", options: ["45 GSM", "80 GSM", "120 GSM", "145 GSM", "160 GSM"] },
    ],
  },
  "pigeon-nets": {
    lead: b("The opening must be smaller than the bird. 50 mm stops pigeons; smaller birds need 25 mm.", "खाना पक्षी से छोटा होना चाहिए। 50 mm से कबूतर रुकते हैं; छोटे पक्षियों के लिए 25 mm चाहिए।"),
    tables: [
      { caption: b("Net opening by bird", "पक्षी के हिसाब से खाना"),
        head: [b("Opening", "खाना"), b("Stops", "किसे रोकता है")],
        rows: [
          ["25 x 25 mm", b("Sparrows, mynas and larger", "गौरैया, मैना और उनसे बड़े")],
          ["40 x 40 mm", b("Pigeons, with less to grip", "कबूतर, पकड़ने की जगह कम")],
          ["50 x 50 mm", b("Pigeons; the usual balcony net", "कबूतर; बालकनी की आम जाली")],
        ] },
    ],
    ask: [
      { k: "opening", options: ["25 x 25 mm", "40 x 40 mm", "50 x 50 mm"] },
    ],
  },
  "sr-crowbar": {
    lead: b("Choose the length for the reach and the thickness for the force. A longer bar gives more push; a thicker one bends less.", "लंबाई पहुँच के लिए चुनिए और मोटाई ज़ोर के लिए। लंबी सब्बल से ज़ोर ज़्यादा लगता है; मोटी सब्बल कम मुड़ती है।"),
    tables: [
      { caption: b("Crowbar (sabbal) sizes", "सब्बल के साइज़"),
        head: [b("Length", "लंबाई"), b("Usual thickness", "आम मोटाई"), b("Usual job", "आम काम")],
        rows: [
          [b("3 ft", "3 फीट"), "20–22 mm", b("Digging small holes, garden", "छोटे गड्ढे, बगीचा")],
          [b("4 ft", "4 फीट"), "22–25 mm", b("Post holes, breaking plaster", "खंभों के गड्ढे, प्लास्टर तोड़ना")],
          [b("5 ft", "5 फीट"), "25 mm", b("Digging, moving stone", "खुदाई, पत्थर हटाना")],
          [b("5.5 ft", "5.5 फीट"), "32 mm", b("Heavy prying, rock", "भारी काम, चट्टान")],
        ] },
      { caption: b("Tata Agrico crowbars: weight by length and thickness", "टाटा एग्रिको सब्बल: लंबाई और मोटाई से वज़न"),
        head: [b("Thickness", "मोटाई"), b("33 inch", "33 इंच"), b("4 ft", "4 फीट"), b("5.5 ft", "5.5 फीट")],
        rows: [
          ["22 mm", b("2.55 kg", "2.55 किलो"), b("3.7 kg", "3.7 किलो"), b("5.1 kg", "5.1 किलो")],
          ["25 mm", b("3.35 kg", "3.35 किलो"), b("4.9 kg", "4.9 किलो"), b("6.7 kg", "6.7 किलो")],
          ["29 mm", b("4.25 kg", "4.25 किलो"), b("6.2 kg", "6.2 किलो"), b("8.5 kg", "8.5 किलो")],
          ["32 mm", b("5.22 kg", "5.22 किलो"), b("7.6 kg", "7.6 किलो"), b("10.5 kg", "10.5 किलो")],
        ] },
    ],
    note: b("The Tata weights are from the maker's list. Weights for the same length differ between makers, so ask for the weight with the rate.", "टाटा के वज़न कंपनी की सूची से हैं। एक ही लंबाई का वज़न हर कंपनी में अलग होता है, इसलिए रेट के साथ वज़न भी पूछिए।"),
    ask: [
      { k: "length", options: ["33 in", "3 ft", "4 ft", "5 ft", "5.5 ft"] },
      { k: "thickness", options: ["22 mm", "25 mm", "29 mm", "32 mm"] },
    ],
  },
  "sr-pickaxe-geti": {
    lead: b("A heavier geti goes deeper with each blow, a lighter one can be swung longer. Pick by the soil and by who will use it all day.", "भारी गेती हर वार में गहरी जाती है, हल्की ज़्यादा देर चलती है। मिट्टी और दिन भर चलाने वाले को देखकर चुनिए।"),
    tables: [
      { caption: b("Pickaxe (geti) head weights", "गेती का वज़न"),
        head: [b("Head", "फल"), b("Usual job", "आम काम")],
        rows: [
          ["1.7 kg", b("Soft soil, long hours", "नरम मिट्टी, लंबा काम")],
          ["2.2 kg", b("Hard or stony soil", "सख़्त या पथरीली मिट्टी")],
        ] },
      { caption: b("Tata Agrico pickaxe heads: the maker's weights", "टाटा एग्रिको गेंती: कंपनी के वज़न"),
        head: [b("Head", "फल"), b("Ends it comes with", "सिरे कैसे मिलते हैं")],
        rows: [
          [b("1.4 kg", "1.4 किलो"), b("Double point", "दोनों सिरे नुकीले")],
          [b("1.6 kg", "1.6 किलो"), b("Chisel and point", "एक सिरा चपटा, एक नुकीला")],
          [b("1.8 kg", "1.8 किलो"), b("Chisel and point, or double point", "एक सिरा चपटा, या दोनों नुकीले")],
          [b("2.2 kg", "2.2 किलो"), b("Chisel and point, or double point", "एक सिरा चपटा, या दोनों नुकीले")],
          [b("2.5 kg", "2.5 किलो"), b("Chisel and point, or double point", "एक सिरा चपटा, या दोनों नुकीले")],
          [b("3 kg", "3 किलो"), b("Chisel and point", "एक सिरा चपटा, एक नुकीला")],
          [b("4 kg", "4 किलो"), b("Chisel and point", "एक सिरा चपटा, एक नुकीला")],
        ] },
    ],
    note: b("Weights are of the head without the handle. A chisel end cuts roots and lifts soil; a point breaks stone and old concrete.", "वज़न बिना हैंडल के फल का है। चपटा सिरा जड़ काटता और मिट्टी उठाता है; नुकीला सिरा पत्थर और पुराना कंक्रीट तोड़ता है।"),
    ask: [
      { k: "weight", options: ["1.4 kg", "1.6 kg", "1.7 kg", "1.8 kg", "2.2 kg", "2.5 kg", "3 kg", "4 kg"] },
      { k: "type", options: ["Chisel and point", "Double point"] },
    ],
  },
  "sr-hoe-faurdha": {
    lead: b("Pick the blade by weight. A light blade is quicker for weeding and soft soil, a heavy one bites deeper in hard ground.", "फाल वज़न से चुनिए। हल्का फाल निराई और नरम मिट्टी में तेज़ चलता है, भारी फाल सख़्त ज़मीन में गहरा जाता है।"),
    tables: [
      { caption: b("Tata Agrico hoe (faurdha) blades: the maker's weights", "टाटा एग्रिको फावड़े का फाल: कंपनी के वज़न"),
        head: [b("Blade", "फाल"), b("Tata patterns", "टाटा के पैटर्न"), b("Usual job", "आम काम")],
        rows: [
          [b("1 kg", "1 किलो"), b("Agrilite, Potato", "अग्रीलाइट, पोटैटो"), b("Weeding, vegetable beds", "निराई, सब्ज़ी की क्यारी")],
          [b("1.05 kg", "1.05 किलो"), b("Agri 3", "अग्री 3"), b("Garden, soft soil", "बगीचा, नरम मिट्टी")],
          [b("1.2 kg", "1.2 किलो"), b("Bombay 7", "बॉम्बे 7"), b("Garden, field channels", "बगीचा, खेत की नाली")],
          [b("1.25 kg", "1.25 किलो"), b("Lanka, small West India", "लंका, छोटा वेस्ट इंडिया"), b("Garden, field channels", "बगीचा, खेत की नाली")],
          [b("1.4 kg", "1.4 किलो"), b("Agri 4, Bombay 8, TP 5 Gold, TP 11", "अग्री 4, बॉम्बे 8, टीपी 5 गोल्ड, टीपी 11"), b("General farm work", "खेत का आम काम")],
          [b("1.6 kg", "1.6 किलो"), b("Agri 5, Nepal Agri, West India, small East India, TP 6", "अग्री 5, नेपाल अग्री, वेस्ट इंडिया, छोटा ईस्ट इंडिया, टीपी 6"), b("Hard soil, site work", "सख़्त मिट्टी, साइट का काम")],
          [b("1.8 kg", "1.8 किलो"), b("Agri 6, Bombay 12, East India, Kundali", "अग्री 6, बॉम्बे 12, ईस्ट इंडिया, कुंडली"), b("Heavy digging, mixing", "भारी खुदाई, मसाला मिलाना")],
        ] },
      { caption: b("Tata Agrico PVC handles for the hoe", "फावड़े के लिए टाटा एग्रिको के पीवीसी दस्ते"),
        head: [b("Length", "लंबाई"), b("Weight", "वज़न")],
        rows: [
          [b("29 inch", "29 इंच"), b("0.58 kg", "0.58 किलो")],
          [b("30.5 inch", "30.5 इंच"), b("0.76 kg", "0.76 किलो")],
          [b("35 inch", "35 इंच"), b("0.95 kg", "0.95 किलो")],
        ] },
    ],
    note: b("Weights are of the blade without the handle, from Tata's list. For SR blades, ask us for the weight with the rate.", "वज़न बिना दस्ते के फाल का है, टाटा की सूची से। एसआर के फाल का वज़न रेट के साथ पूछ लीजिए।"),
    ask: [
      { k: "weight", options: ["1 kg", "1.05 kg", "1.2 kg", "1.25 kg", "1.4 kg", "1.6 kg", "1.8 kg"] },
    ],
    faqs: [
      { q: b("How do I know a Tata faurdha is genuine?", "असली टाटा फावड़ा कैसे पहचानें?"),
        a: b("TATA is pressed into the steel of the blade, not painted on. New blades also carry a Tata Agrico Original Product sticker, and some have a code you can scan to check. Ask for the brand and weight on your bill.", "फाल के स्टील पर TATA उभरा होता है, पेंट से लिखा नहीं। नए फाल पर टाटा एग्रिको का ओरिजिनल प्रोडक्ट स्टिकर भी होता है, और कुछ पर स्कैन करके जाँचने का कोड। बिल पर ब्रांड और वज़न लिखवाइए।") },
    ],
  },
  "sr-sledge-hammer": {
    lead: b("Pick the head by weight. Light heads suit stakes, chisels and long hours; heavy heads break concrete in fewer blows.", "हेड वज़न से चुनिए। हल्का हेड खूँटे, छेनी और लंबे काम के लिए; भारी हेड कम वार में कंक्रीट तोड़ता है।"),
    tables: [
      { caption: b("Tata Agrico double face hammer heads", "टाटा एग्रिको के दोनों तरफ़ चपटे हेड"),
        head: [b("Number", "नंबर"), b("Weight", "वज़न"), b("Usual job", "आम काम")],
        rows: [
          ["2", b("0.91 kg", "0.91 किलो"), b("Chisels, small stakes", "छेनी, छोटे खूँटे")],
          ["3", b("1.36 kg", "1.36 किलो"), b("Chisels, small stakes", "छेनी, छोटे खूँटे")],
          ["4", b("1.81 kg", "1.81 किलो"), b("Stakes, brickwork", "खूँटे, ईंट की दीवार")],
          ["5", b("2.27 kg", "2.27 किलो"), b("Stakes, brickwork", "खूँटे, ईंट की दीवार")],
          ["6", b("2.72 kg", "2.72 किलो"), b("Stakes, brickwork", "खूँटे, ईंट की दीवार")],
          ["8", b("3.63 kg", "3.63 किलो"), b("Stakes, brickwork", "खूँटे, ईंट की दीवार")],
          ["10", b("4.54 kg", "4.54 किलो"), b("Fence posts, concrete", "फेंस के खंभे, कंक्रीट")],
          ["12", b("5.44 kg", "5.44 किलो"), b("Fence posts, concrete", "फेंस के खंभे, कंक्रीट")],
          ["14", b("6.35 kg", "6.35 किलो"), b("Fence posts, concrete", "फेंस के खंभे, कंक्रीट")],
          ["16", b("7.26 kg", "7.26 किलो"), b("Thick concrete, rock", "मोटा कंक्रीट, चट्टान")],
          ["18", b("8.17 kg", "8.17 किलो"), b("Thick concrete, rock", "मोटा कंक्रीट, चट्टान")],
          ["20", b("9.08 kg", "9.08 किलो"), b("Thick concrete, rock", "मोटा कंक्रीट, चट्टान")],
        ] },
      { caption: b("Tata Agrico straight pein hammer heads", "टाटा एग्रिको के एक तरफ़ धार वाले हेड"),
        head: [b("Number", "नंबर"), b("Weight", "वज़न")],
        rows: [
          ["1.5", b("0.68 kg", "0.68 किलो")],
          ["2", b("0.91 kg", "0.91 किलो")],
          ["8", b("3.63 kg", "3.63 किलो")],
          ["10", b("4.54 kg", "4.54 किलो")],
          ["12", b("5.44 kg", "5.44 किलो")],
          ["14", b("6.35 kg", "6.35 किलो")],
          ["16", b("7.26 kg", "7.26 किलो")],
          ["18", b("8.17 kg", "8.17 किलो")],
          ["20", b("9.08 kg", "9.08 किलो")],
        ] },
    ],
    note: b("Weights are of the head without the handle, from Tata's list. SR heads use their own marks: 5M, 10M and 15M.", "वज़न बिना हत्थे के हेड का है, टाटा की सूची से। एसआर के हेड पर अपने निशान होते हैं: 5M, 10M और 15M।"),
    ask: [
      { k: "weight", options: ["0.91 kg", "1.36 kg", "1.81 kg", "2.72 kg", "3.63 kg", "4.54 kg", "5.44 kg", "7.26 kg", "9.08 kg"] },
      { k: "type", options: ["Double face", "Straight pein"] },
    ],
    faqs: [
      { q: b("What does the number on a Tata hammer mean?", "टाटा के हथौड़े पर लिखे नंबर का क्या मतलब है?"),
        a: b("It is the head weight in pounds. A number 10 head is 10 pounds, which is 4.54 kg.", "यह हेड का वज़न पाउंड में है। 10 नंबर का हेड 10 पाउंड यानी 4.54 किलो का होता है।") },
    ],
  },
  "shovel-d-handle": {
    lead: b("A square mouth lifts sand, gravel and mix off a flat floor. A round mouth pushes into a heap or loose soil more easily.", "चौकोर मुँह समतल फ़र्श से रेत, गिट्टी और मसाला उठाता है। गोल मुँह ढेर या ढीली मिट्टी में आसानी से घुसता है।"),
    tables: [
      { caption: b("Tata Agrico shovels: the maker's sizes and weights", "टाटा एग्रिको बेलचे: कंपनी के साइज़ और वज़न"),
        head: [b("Shovel", "बेलचा"), b("Steel handle", "स्टील का हैंडल"), b("Wooden handle", "लकड़ी का हैंडल")],
        rows: [
          [b("Square mouth, no. 4", "चौकोर मुँह, 4 नंबर"), b("2.55 kg", "2.55 किलो"), b("2.65 kg", "2.65 किलो")],
          [b("Square mouth, no. 6", "चौकोर मुँह, 6 नंबर"), b("2.75 kg", "2.75 किलो"), b("2.85 kg", "2.85 किलो")],
          [b("Round mouth, no. 2", "गोल मुँह, 2 नंबर"), b("2 kg", "2 किलो"), b("2.1 kg", "2.1 किलो")],
          [b("Round mouth, no. 4", "गोल मुँह, 4 नंबर"), b("2.35 kg", "2.35 किलो"), b("2.45 kg", "2.45 किलो")],
        ] },
    ],
    note: b("Weights are of the whole shovel with its handle, from Tata's list.", "वज़न हैंडल सहित पूरे बेलचे का है, टाटा की सूची से।"),
    ask: [
      { k: "shape", options: ["Square mouth", "Round mouth"] },
      { k: "type", options: ["Steel handle", "Wooden handle"] },
    ],
  },
  "cutting-discs-grinding-wheels": {
    lead: b("Match three things to your grinder: the diameter, the hole and the speed. A thinner disc cuts faster and leaves less burr; a thicker one lasts longer.", "तीन चीज़ें ग्राइंडर से मिलाइए: व्यास, छेद और स्पीड। पतली डिस्क जल्दी काटती है और किनारा साफ़ रहता है; मोटी डिस्क ज़्यादा चलती है।"),
    tables: [
      { caption: b("Yuri cutting discs, as printed on the disc", "यूरी कटिंग डिस्क, जैसा डिस्क पर छपा है"),
        head: [b("Disc", "डिस्क"), b("Across", "व्यास"), b("Thick", "मोटाई"), b("Hole", "छेद")],
        rows: [
          [b("Yuri Green Line, WA 60", "यूरी ग्रीन लाइन, WA 60"), "107 mm", "1 mm", "16 mm"],
          [b("Yuri Red Race, metal and SS", "यूरी रेड रेस, लोहा और एसएस"), "107 mm", "1.2 mm", "16 mm"],
        ] },
      { caption: b("Which hole goes with which disc", "किस डिस्क में कौन-सा छेद"),
        head: [b("Disc", "डिस्क"), b("Hole", "छेद"), b("Grinder", "ग्राइंडर")],
        rows: [
          ["100–107 mm", "16 mm", b("4 inch", "4 इंच")],
          ["115 mm", "22 mm", b("4.5 inch", "4.5 इंच")],
          ["125 mm", "22 mm", b("5 inch", "5 इंच")],
          ["150 mm", "22 mm", b("6 inch", "6 इंच")],
          ["180 mm", "22 mm", b("7 inch", "7 इंच")],
        ] },
    ],
    note: b("Both Yuri discs are printed for a top speed of 15,200 rpm. The Green Line comes in a tin of 100. Never run a disc faster than the speed printed on it.", "दोनों यूरी डिस्क पर ज़्यादा से ज़्यादा 15,200 rpm छपा है। ग्रीन लाइन 100 पीस के डिब्बे में आती है। डिस्क को उस पर छपी स्पीड से तेज़ कभी मत चलाइए।"),
    ask: [
      { k: "make", options: ["Yuri", "Any brand"] },
      { k: "thickness", options: ["1 mm", "1.2 mm"] },
    ],
    faqs: [
      { q: b("Why does my 4 inch disc say 107 mm?", "मेरी 4 इंच की डिस्क पर 107 mm क्यों लिखा है?"),
        a: b("Discs for a 4 inch grinder are made at 100, 105 or 107 mm. They share the same 16 mm hole. The extra few millimetres give a slightly deeper cut, so check that the disc turns freely inside the guard.", "4 इंच के ग्राइंडर की डिस्क 100, 105 या 107 mm की बनती है। सबका छेद 16 mm का होता है। कुछ mm ज़्यादा होने से कट थोड़ा गहरा जाता है, इसलिए देख लीजिए कि डिस्क गार्ड के अंदर खुली घूमती है।") },
    ],
  },
};
