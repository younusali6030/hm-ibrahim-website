/**
 * Copy of /wholesale (TASK-048): the page for shops, dealers, contractors, workshops and farms that buy in quantity.
 *
 * It owns "wholesale supplier" for the whole range. "<product> wholesale Indore" stays with that product's /indore page,
 * "Siyaganj wholesale market" and "how to save on a bulk order" with their guides (docs/seo/keyword-map.md).
 *
 * Nothing here states a minimum order, a discount, a delivery time or credit terms: the owner has confirmed none
 * (tests/wholesale.test.mjs).
 */
type Bi = { en: string; hi: string };
const b = (en: string, hi: string): Bi => ({ en, hi });

export const wholesale = {
  title: b("Wholesale Wire, Mesh, Fencing & Steel Supplier, Indore", "थोक में तार, जाली, फेंसिंग और सरिया: इंदौर सप्लायर"),
  description: b(
    "Wholesale wire, jali, fencing and steel for shops, dealers, contractors, workshops and farms. Send one list, get one quotation. Siyaganj, Indore, since 1939.",
    "दुकानदार, डीलर, ठेकेदार, वर्कशॉप और किसानों के लिए थोक में तार, जाली, फेंसिंग और स्टील। एक लिस्ट भेजिए, एक कोटेशन पाइए। सियागंज, इंदौर, 1939 से।",
  ),
  h1: b("Wholesale wire, mesh, fencing and steel", "थोक में तार, जाली, फेंसिंग और स्टील"),
  lede: b(
    "For shops that resell, contractors with a site to finish, workshops, and farms with a long boundary. We make barbed wire and chain link fencing under our CM and Border names, are an authorised Tata Wiron dealer, and supply the rest of the range from Siyaganj, Indore.",
    "उन दुकानों के लिए जो आगे बेचती हैं, उन ठेकेदारों के लिए जिनकी साइट चल रही है, वर्कशॉप के लिए, और लंबी बाउंड्री वाले खेतों के लिए। हम सीएम और बॉर्डर नाम से कांटेदार तार और चेन लिंक जाली बनाते हैं, टाटा वायरॉन के अधिकृत डीलर हैं, और बाकी सारा माल सियागंज, इंदौर से सप्लाई करते हैं।",
  ),
  buyersHeading: b("What each kind of buyer usually asks for", "कौन-सा खरीदार आम तौर पर क्या माँगता है"),
  buyersLead: b(
    "Find your line, then send the details in the last column. With them we can price the whole list in one go.",
    "अपनी लाइन देखिए और आख़िरी खाने की जानकारी भेजिए। उससे पूरी लिस्ट का रेट एक बार में निकल आता है।",
  ),
  buyers: [
    {
      who: b("Hardware shops and dealers", "हार्डवेयर दुकान और डीलर"),
      what: b("Barbed wire coils, chain link rolls, GI wire, binding wire, nails, mosquito and chicken mesh", "कांटेदार तार की कॉइल, चेन लिंक के रोल, जीआई तार, बाइंडिंग तार, कील, मच्छर और मुर्गा जाली"),
      send: b("Brand, gauge, coil or roll weight, and how many of each", "ब्रांड, गेज, कॉइल या रोल का वज़न, और हर एक की गिनती"),
    },
    {
      who: b("Farm and agri suppliers", "खेती के सामान की दुकान"),
      what: b("Jhatka wire, insulators, barbed wire, concrete poles, poultry mesh", "झटका तार, इंसुलेटर, कांटेदार तार, सीमेंट पोल, मुर्गी जाली"),
      send: b("Wire size, coil length, insulator type and pack count", "तार का साइज़, कॉइल की लंबाई, इंसुलेटर की किस्म और पैक की गिनती"),
    },
    {
      who: b("Contractors and builders", "ठेकेदार और बिल्डर"),
      what: b("TMT bars, binding wire, cover blocks, weldmesh, angles, safety net", "टीएमटी सरिया, बाइंडिंग तार, कवर ब्लॉक, वेल्डमेश, एंगल, सेफ्टी नेट"),
      send: b("Bar brand, grade and tonnes by diameter, and the site town", "सरिये का ब्रांड, ग्रेड, हर साइज़ के टन, और साइट का शहर"),
    },
    {
      who: b("Fencing contractors", "फेंसिंग ठेकेदार"),
      what: b("Chain link, barbed wire, RBT and concertina, posts, tying wire", "चेन लिंक, कांटेदार तार, आरबीटी और कंसर्टिना, खंभे, बाँधने का तार"),
      send: b("Running length, height, mesh opening, wire thickness, post spacing", "कुल लंबाई, ऊँचाई, खाना, तार की मोटाई, खंभों की दूरी"),
    },
    {
      who: b("Fabricators and workshops", "फैब्रिकेटर और वर्कशॉप"),
      what: b("Angles, flats, channels, pipes, perforated sheet, expanded metal, welding rods, cutting discs", "एंगल, पट्टी, चैनल, पाइप, परफोरेटेड शीट, एक्सपैंडेड मेटल, वेल्डिंग रॉड, कटिंग डिस्क"),
      send: b("Section, thickness, length, and the cut list if you have one", "सेक्शन, मोटाई, लंबाई, और कटिंग लिस्ट हो तो वह भी"),
    },
    {
      who: b("Factories and godowns", "फैक्ट्री और गोदाम"),
      what: b("Machine-guard mesh, perforated sheet, wire rope and clamps, perimeter fencing", "मशीन गार्ड की जाली, परफोरेटेड शीट, वायर रोप और क्लैंप, बाउंड्री फेंसिंग"),
      send: b("Drawing or sample photo, material, opening, and quantity", "ड्रॉइंग या सैंपल की फ़ोटो, मटेरियल, खाना, और मात्रा"),
    },
  ],
  rangeHeading: b("Lines most often bought in quantity", "थोक में सबसे ज़्यादा जाने वाला माल"),
  /** Tiles, in this order. */
  range: ["barbed-wire", "chain-link-fencing", "gi-wire", "binding-wire", "tmt-bars", "gi-weldmesh", "chicken-net", "fasteners-nails"],
  stepsHeading: b("How a wholesale quotation works", "थोक का कोटेशन कैसे बनता है"),
  steps: [
    b("Add each item to the quotation list, or type the whole list on WhatsApp. A photo of a handwritten list is fine.", "हर आइटम कोटेशन लिस्ट में जोड़िए, या पूरी लिस्ट व्हाट्सएप पर लिख दीजिए। हाथ से लिखी लिस्ट की फ़ोटो भी चलेगी।"),
    b("We check the size, the brand and what is in stock, and tell you if something has to be arranged.", "हम साइज़, ब्रांड और स्टॉक देखते हैं, और कुछ मँगवाना पड़े तो बता देते हैं।"),
    b("You get the rate for the full list. Iron and wire rates move with the market, so ask how long the rate holds.", "पूरी लिस्ट का रेट मिलता है। लोहे और तार का भाव बाज़ार के साथ चलता है, इसलिए पूछ लीजिए कि रेट कब तक का है।"),
    b("Collect from Siyaganj, or we agree the delivery with your quotation.", "माल सियागंज से उठाइए, या डिलीवरी कोटेशन के साथ तय कर लीजिए।"),
  ],
  compareHeading: b("Compare two wholesale quotes fairly", "दो थोक कोटेशन की सही तुलना"),
  compare: [
    b("Ask both for the same unit. A roll or a coil can weigh less than it looks; the rate per kilo tells you more.", "दोनों से एक ही इकाई में रेट लीजिए। रोल या कॉइल दिखने से हल्की हो सकती है; प्रति किलो का रेट ज़्यादा साफ़ बताता है।"),
    b("Match the wire: a thinner gauge at a lower rate per roll is not the cheaper fence.", "तार मिलाइए: कम रेट का रोल पतले गेज का हो तो फेंस सस्ती नहीं पड़ती।"),
    b("Ask what is inside the rate: GST, loading and delivery.", "पूछिए कि रेट में क्या शामिल है: GST, लोडिंग और डिलीवरी।"),
  ],
  linksHeading: b("Buying one product in bulk", "एक ही माल थोक में चाहिए"),
  links: [
    ["/indore/barbed-wire", b("Barbed wire from the maker, Indore", "कांटेदार तार, सीधे बनाने वाले से, इंदौर")],
    ["/indore/chain-link-fencing-jaali", b("Chain link jali from the maker, Indore", "चेन लिंक जाली, सीधे बनाने वाले से, इंदौर")],
    ["/brands/tata", b("Tata Wiron range", "टाटा वायरॉन की रेंज")],
    ["/indore/tmt-bars", b("TMT bars (sariya) in Indore", "इंदौर में टीएमटी सरिया")],
    ["/indore/rate-list", b("Approximate rates, item by item", "हर आइटम के अनुमानित रेट")],
    ["/calculators", b("Work out metres and kilos first", "पहले मीटर और किलो का हिसाब लगाइए")],
    ["/blog/how-bulk-buyers-save-cost-loha-mandi-indore", b("How bulk buyers save at Loha Mandi", "लोहा मंडी में थोक खरीदार कैसे बचाते हैं")],
  ] as [string, Bi][],
  faqs: [
    {
      q: b("Is there a minimum quantity for the wholesale rate?", "क्या थोक रेट के लिए कोई न्यूनतम मात्रा है?"),
      a: b(
        "It depends on the item, so we do not print one figure. Send the size and the quantity, and we tell you the rate for that quantity.",
        "यह आइटम पर निर्भर है, इसलिए हम एक ही आँकड़ा नहीं लिखते। साइज़ और मात्रा भेजिए, हम उसी मात्रा का रेट बताते हैं।",
      ),
    },
    {
      q: b("Which fencing do you make yourselves?", "कौन-सी फेंसिंग आप खुद बनाते हैं?"),
      a: b(
        "Barbed wire and chain link fencing, under the CM and Border names. Tata Wiron wire and fencing is made by Tata, and we sell it as an authorised dealer. GI wire, weldmesh, nails, TMT bars and steel sections are supplied, not made, by us.",
        "कांटेदार तार और चेन लिंक जाली, सीएम और बॉर्डर नाम से। टाटा वायरॉन का तार और फेंसिंग टाटा बनाता है, और हम उसे अधिकृत डीलर के तौर पर बेचते हैं। जीआई तार, वेल्डमेश, कील, टीएमटी सरिया और स्टील सेक्शन हम सप्लाई करते हैं, बनाते नहीं।",
      ),
    },
    {
      q: b("Can I mix fencing, steel and hardware in one order?", "क्या एक ऑर्डर में फेंसिंग, सरिया और हार्डवेयर साथ ले सकते हैं?"),
      a: b("Yes. Put everything in one list and you get one quotation for all of it.", "जी हाँ। सब कुछ एक लिस्ट में लिख दीजिए, पूरे माल का एक कोटेशन मिलेगा।"),
    },
    {
      q: b("Do you supply shops and sites outside Indore?", "क्या इंदौर के बाहर की दुकानों और साइट पर माल भेजते हैं?"),
      a: b(
        "Orders accepted across India; delivery arrangements confirmed with each quotation. Send the delivery town with your list.",
        "पूरे भारत से ऑर्डर स्वीकार किए जाते हैं; डिलीवरी की व्यवस्था हर कोटेशन के साथ तय की जाती है। लिस्ट के साथ डिलीवरी का शहर बताइए।",
      ),
    },
    {
      q: b("Do you give a GST bill?", "क्या GST बिल मिलता है?"),
      a: b("Yes. Say so when you ask for the rate, and send your GSTIN with the order.", "जी हाँ। रेट पूछते समय बता दीजिए, और ऑर्डर के साथ अपना GSTIN भेज दीजिए।"),
    },
  ],
};
