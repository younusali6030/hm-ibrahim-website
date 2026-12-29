/**
 * Copy and photo credits for the /indore story page.
 * Facts here come from the owner (who we have supplied) and from site.ts / the about page.
 * Landmark captions only describe the landmark. No customer is named anywhere on the site (owner, 23 Dec 2026): say the kind of customer.
 * Photos are from Wikimedia Commons under CC BY-SA. Credits render at the very end of the page.
 */

export type IndorePhoto = {
  id: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Short name used in the credits list */
  subject: string;
  author: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
};

export const indorePhotos: Record<"rajwadaNight" | "rajwadaDay" | "chhatri" | "choral", IndorePhoto> = {
  rajwadaNight: {
    id: "rajwada-night",
    src: "/indore/rajwada-night.webp",
    width: 1920,
    height: 1434,
    alt: "Rajwada, the old Holkar palace in the heart of Indore, lit up at night with auto-rickshaws in front",
    subject: "Rajwada at night",
    author: "Surendra 1999",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Indore_Rajwada_at_night.jpg",
  },
  rajwadaDay: {
    id: "rajwada-day",
    src: "/indore/rajwada-day.webp",
    width: 1920,
    height: 1322,
    alt: "Rajwada palace in daylight with the busy old-city square in front of it, Indore",
    subject: "Rajwada by day",
    author: "Bernard Gagnon",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Rajwada_Palace,_Indore.jpg",
  },
  chhatri: {
    id: "krishnapura-chhatri",
    src: "/indore/krishnapura-chhatri.webp",
    width: 1920,
    height: 1280,
    alt: "The Krishnapura Chhatris, Holkar-era memorial domes on the Khan river bank in old Indore",
    subject: "Krishnapura Chhatris",
    author: "DipankarSn",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:The_Krishnapura_Chhatris_Indore_1.jpg",
  },
  choral: {
    id: "choral-dam",
    src: "/indore/choral-dam.webp",
    width: 1920,
    height: 1277,
    alt: "Choral dam near Mhow, Indore, at dusk, with lamp posts along the lakeside walk and hills across the water",
    subject: "Choral dam, Mhow",
    author: "Kirandeep Atwal",
    license: "CC BY-SA 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:A_view_at_dusk_Choral_Dam,_Mhow,_Indore_Madhya_Pradesh_India_2014.jpg",
  },
};

export type SuppliedRow = { name: string; kind: string; line: string; nameHi: string; kindHi: string; lineHi: string };

/** Who buys from us, by kind of customer, never by name. Nothing about contract size or value. */
export const supplied: SuppliedRow[] = [
  {
    name: "Schools and campuses",
    kind: "Institutions",
    line: "Fencing, mesh and hardware for campus work, big or small.",
    nameHi: "स्कूल और कैंपस",
    kindHi: "संस्थान",
    lineHi: "कैंपस के छोटे-बड़े काम के लिए फेंसिंग, जाली और हार्डवेयर।",
  },
  {
    name: "Shops, hotels, restaurants",
    kind: "Food and retail",
    line: "Iron, wire and hardware for new work and repairs.",
    nameHi: "दुकानें, होटल, रेस्टोरेंट",
    kindHi: "खान-पान और रिटेल",
    lineHi: "नए काम और मरम्मत के लिए लोहा, तार और हार्डवेयर।",
  },
  {
    name: "Factories in Pithampur",
    kind: "Industry",
    line: "Industrial units in and around Pithampur buy wire, mesh, sheets and sections from our counter.",
    nameHi: "पीथमपुर की फैक्ट्रियाँ",
    kindHi: "उद्योग",
    lineHi: "पीथमपुर और आसपास की औद्योगिक इकाइयाँ हमारे काउंटर से तार, जाली, शीट और सेक्शन ले जाती हैं।",
  },
  {
    name: "Farmers across MP",
    kind: "Farms",
    line: "Farmers from all over Madhya Pradesh come to us for barbed wire, chain link and fencing.",
    nameHi: "पूरे मध्य प्रदेश के किसान",
    kindHi: "खेती",
    lineHi: "पूरे मध्य प्रदेश के किसान काँटेदार तार, चेन लिंक और फेंसिंग के लिए हमारे पास आते हैं।",
  },
  {
    name: "Contractors, builders, fabricators",
    kind: "The trade",
    line: "The people who actually build the city. They are who we know best.",
    nameHi: "ठेकेदार, बिल्डर, फैब्रिकेटर",
    kindHi: "व्यापार",
    lineHi: "जो लोग सच में शहर को बनाते हैं। हम इन्हें सबसे अच्छी तरह जानते हैं।",
  },
];

export const aims = [
  {
    t: "Stock first",
    tHi: "पहले माल",
    d: "Keep the range on the shelf so a job in Indore never waits on us.",
    dHi: "रेंज हमेशा शेल्फ पर रखना, ताकि इंदौर का कोई काम हमारी वजह से न रुके।",
  },
  {
    t: "One straight rate",
    tHi: "एक सीधा रेट",
    d: "The same honest answer for a school and for a small shop.",
    dHi: "स्कूल हो या छोटी दुकान, सबको एक जैसा सीधा जवाब।",
  },
  {
    t: "Back the builders",
    tHi: "बनाने वालों का साथ",
    d: "Keep supporting the contractors, factories and farmers who are building Indore and Madhya Pradesh.",
    dHi: "इंदौर और मध्य प्रदेश को बनाने वाले ठेकेदारों, फैक्ट्रियों और किसानों का साथ देते रहना।",
  },
];

export const indoreFaqs = [
  {
    question: "Where is HM Ibrahim & Co in Indore?",
    answer:
      "60, Siyaganj Main Road, opposite Tijori Gali, Siyaganj, Indore 452007, in the old iron and hardware market known as Loha Mandi. We are open Monday to Saturday, 10 AM to 8 PM.",
  },
  {
    question: "What do you sell, retail or wholesale?",
    answer:
      "Both. Iron and steel sections, TMT bars, pipes, GI and binding wire, wire mesh, chain link jali, barbed wire, perforated sheets and construction hardware. Tell us the product, size and quantity and we call back with the rate.",
  },
  {
    question: "Do you supply factories in Pithampur and farmers across Madhya Pradesh?",
    answer:
      "Yes. Industrial units in and around Pithampur buy wire, mesh, sheets and sections from us, and farmers from across Madhya Pradesh buy barbed wire, chain link and fencing wire in our CM and Border brands.",
  },
  {
    question: "Which areas do you deliver to?",
    answer:
      "Across Indore, from Siyaganj, Rajwada and Chhatribagh to Palasia, Vijay Nagar, Bhawarkuan, Rau and the Super Corridor, and to Mhow, Pithampur, Sanwer Road, Dewas and Ujjain. Orders accepted across India; delivery arrangements confirmed with each quotation.",
  },
  {
    question: "Do you have a shop in Pithampur, Dewas or Ujjain?",
    answer:
      "Our shop is in Siyaganj, Indore. Buyers from these towns come to the counter, or send the list with the delivery town and get one quotation. Delivery is agreed with that quotation.",
  },
];

/** Ordering from another town: what to send, how it reaches the buyer, and the page each kind of buyer needs. */
export const outsideIndore = {
  heading: { en: "Ordering from Pithampur, Dewas, Ujjain or further away", hi: "पीथमपुर, देवास, उज्जैन या और दूर से ऑर्डर" },
  lead: {
    en: "Our shop is in Siyaganj, Indore. You can come and pick the material, or send the list first and travel only when it is ready.",
    hi: "हमारी दुकान सियागंज, इंदौर में है। आप आकर माल चुन सकते हैं, या पहले लिस्ट भेजिए और माल तैयार होने पर ही आइए।",
  },
  steps: [
    { en: "Send the item, size and quantity with the name of your town. A photo of a handwritten list is fine.", hi: "आइटम, साइज़ और मात्रा के साथ अपने शहर का नाम भेजिए। हाथ से लिखी लिस्ट की फ़ोटो भी चलेगी।" },
    { en: "We check the stock and give one rate for the whole list. Ask for a GST bill if you need one.", hi: "हम स्टॉक देखकर पूरी लिस्ट का एक रेट देते हैं। GST बिल चाहिए तो बता दीजिए।" },
    { en: "Collect from the shop, or agree the delivery with the quotation. Ask for the freight separately, so you can compare rates fairly.", hi: "दुकान से उठाइए, या कोटेशन के साथ डिलीवरी तय कीजिए। भाड़ा अलग से पूछिए, ताकि रेट की तुलना सही हो।" },
    { en: "Collecting it yourself? Tell us the vehicle. Sariya and pipes are long; mesh and wire travel in rolls and coils.", hi: "खुद उठा रहे हैं? गाड़ी बता दीजिए। सरिया और पाइप लंबे होते हैं; जाली और तार रोल और कॉइल में जाते हैं।" },
  ],
  toolsHeading: { en: "Work out the list before you travel", hi: "निकलने से पहले लिस्ट बना लीजिए" },
  tools: [
    { href: "/blog/how-to-estimate-material-quantity-fencing", en: "Posts, jali and wire for your plot", hi: "आपके प्लॉट के खंभे, जाली और तार" },
    { href: "/calculators", en: "Weight of steel, mesh and wire", hi: "स्टील, जाली और तार का वज़न" },
    { href: "/resources", en: "A fence plan to print, and Excel sheets", hi: "प्रिंट करने का फेंस प्लान और Excel शीट" },
  ],
  linksHeading: { en: "What are you buying for?", hi: "किस काम के लिए चाहिए?" },
  links: [
    { href: "/indore/fencing", en: "A farm or plot boundary", hi: "खेत या प्लॉट की बाउंड्री" },
    { href: "/indore/wire-mesh", en: "A factory: guards, screens and mesh", hi: "फैक्ट्री: गार्ड, छलनी और जाली" },
    { href: "/indore/tmt-bars", en: "A building: sariya and binding wire", hi: "मकान: सरिया और बाइंडिंग तार" },
    { href: "/wholesale", en: "A shop: stock to resell", hi: "दुकान: आगे बेचने का माल" },
  ],
};
