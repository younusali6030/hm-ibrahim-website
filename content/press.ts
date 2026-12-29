/**
 * /press and the company fact sheet PDF (TASK-051). Every fact is already on the site: site.ts, the About page and the brand
 * pages. Add nothing here that the owner has not confirmed: no award, customer name, turnover, staff count or factory detail.
 * After a change run: node --no-warnings scripts/resources/pdfs.mjs
 */
import { site } from "./site.ts";

type Bi = { en: string; hi: string };
const b = (en: string, hi: string): Bi => ({ en, hi });

export const factSheet = {
  checked: b("28 December 2026", "28 दिसंबर 2026"),
  about: b(
    "HM Ibrahim & Co is an iron, wire and mesh shop in Siyaganj, the old iron market of Indore, Madhya Pradesh. It has traded since 1939 and is run by the family's third generation. It makes barbed wire and chain link fencing under its own brands, CM and Border, and stocks and supplies the rest of its range.",
    "एचएम इब्राहिम एंड कंपनी इंदौर, मध्य प्रदेश के पुराने लोहा बाज़ार सियागंज में लोहे, तार और जाली की दुकान है। दुकान 1939 से है और अब परिवार की तीसरी पीढ़ी इसे चलाती है। यह अपने ब्रांड सीएम और बॉर्डर में कांटेदार तार और चेन लिंक फेंसिंग बनाती है। बाकी माल स्टॉक करके सप्लाई करती है।",
  ),
  facts: [
    { k: b("Name", "नाम"), v: b(site.name, "एचएम इब्राहिम एंड कंपनी") },
    { k: b("Registered name", "पंजीकृत नाम"), v: b(site.legalName, "एच मोहम्मद हुसैन एचएम इब्राहिम एंड कंपनी") },
    { k: b("Also known as", "इस नाम से भी जानी जाती है"), v: b("CM, or Chote Mullaji", "सीएम, यानी छोटे मुल्लाजी") },
    { k: b("Since", "कब से"), v: b("1939", "1939") },
    { k: b("Makes", "क्या बनाती है"), v: b("Barbed wire and chain link fencing, in its own brands CM and Border", "कांटेदार तार और चेन लिंक फेंसिंग, अपने ब्रांड सीएम और बॉर्डर में") },
    { k: b("Authorised dealer of", "किसकी अधिकृत डीलर"), v: b("Tata Wiron", "टाटा वायरॉन") },
    { k: b("Stocks and supplies", "क्या बेचती है"), v: b("Steel sections, sariya, pipes, wire, wire mesh, weldmesh, perforated sheet, fencing and construction hardware", "स्टील सेक्शन, सरिया, पाइप, तार, तार जाली, वेल्डमेश, छेद वाली शीट, फेंसिंग और निर्माण का हार्डवेयर") },
    { k: b("Sells to", "किसे बेचती है"), v: b("Retail and wholesale. Orders accepted across India; delivery arrangements confirmed with each quotation.", "रिटेल और थोक। पूरे भारत से ऑर्डर स्वीकार किए जाते हैं; डिलीवरी की व्यवस्था हर कोटेशन के साथ तय की जाती है।") },
    { k: b("Address", "पता"), v: b(site.fullAddress, "60, सियागंज मेन रोड, तिजोरी गली के सामने, सियागंज, इंदौर, मध्य प्रदेश 452007, भारत") },
    { k: b("Open", "समय"), v: b("Monday to Saturday, 10 am to 8 pm. Closed on Sunday.", "सोमवार से शनिवार, सुबह 10 से रात 8 बजे। रविवार बंद।") },
    { k: b("Phone", "फ़ोन"), v: b(`${site.phone} (Akbar Ali), ${site.phoneAlt} (Shoeb Ali)`, `${site.phone} (अकबर अली), ${site.phoneAlt} (शोएब अली)`) },
    { k: b("GSTIN", "GSTIN"), v: b(site.gstin, site.gstin) },
    { k: b("Website", "वेबसाइट"), v: b("www.hmibrahim.net", "www.hmibrahim.net/hi") },
  ],
  people: [
    { name: b("Late HM Ibrahim", "स्वर्गीय एच.एम. इब्राहिम"), line: b("founder", "संस्थापक") },
    { name: b("Late Abedeali Bhai Dewaswala, known as CM (1924 to 2025)", "स्वर्गीय आबेदअली भाई देवासवाला, जिन्हें सीएम कहते थे (1924 से 2025)"), line: b("built the firm's name across Indore and the region", "इंदौर और आसपास फ़र्म की साख बनाई") },
    { name: b("Akbar Ali", "अकबर अली"), line: b("led the firm next", "इसके बाद फ़र्म की कमान सँभाली") },
    { name: b("Shoeb Ali", "शोएब अली"), line: b("leads the firm now", "अब फ़र्म का नेतृत्व करते हैं") },
  ],
  wording: [
    b("We make barbed wire and chain link fencing only. We do not make GI wire, wire mesh or steel sections.", "हम सिर्फ़ कांटेदार तार और चेन लिंक फेंसिंग बनाते हैं। जीआई तार, तार जाली या स्टील सेक्शन हम नहीं बनाते।"),
    b("CM and Border are our own brands. Tata Wiron is not: we are its authorised dealer.", "सीएम और बॉर्डर हमारे अपने ब्रांड हैं। टाटा वायरॉन हमारा ब्रांड नहीं है: हम उसके अधिकृत डीलर हैं।"),
    b("We also sell other makers' goods, as a supplier. The dealership we hold is for Tata Wiron.", "हम दूसरी कंपनियों का माल भी सप्लायर के तौर पर बेचते हैं। डीलरशिप हमारे पास टाटा वायरॉन की है।"),
    b("The shop is on Siyaganj Main Road, Indore. Please do not list an address in another town.", "दुकान सियागंज मेन रोड, इंदौर पर है। कृपया किसी दूसरे शहर का पता मत लिखिए।"),
  ],
} as const;

/** Files anyone writing about the shop may use. */
export const pressFiles: { href: string; name: Bi; what: Bi; w: number; h: number; photo?: boolean }[] = [
  { href: "/logo-dark.png", name: b("Shop logo", "दुकान का लोगो"), what: b("PNG", "PNG"), w: 1024, h: 1024 },
  { href: "/brands/cm-logo-clear.png", name: b("CM brand logo", "सीएम ब्रांड का लोगो"), what: b("PNG, clear background", "PNG, खाली बैकग्राउंड"), w: 562, h: 313 },
  { href: "/brands/border-logo-clear.png", name: b("Border brand logo", "बॉर्डर ब्रांड का लोगो"), what: b("PNG, clear background", "PNG, खाली बैकग्राउंड"), w: 633, h: 292 },
  { href: "/about/storefront-hero.jpg", name: b("The shop on Siyaganj Main Road", "सियागंज मेन रोड पर दुकान"), what: b("Photo, JPG", "फ़ोटो, JPG"), w: 1600, h: 1116, photo: true },
  { href: "/about/warehouse-stock-1.png", name: b("CM and Border coils in the warehouse", "गोदाम में सीएम और बॉर्डर के कॉइल"), what: b("Photo, PNG", "फ़ोटो, PNG"), w: 1280, h: 960, photo: true },
];

/** Original pages worth citing, with the way each was worked out. */
export const citable: { href: string; name: Bi; method: Bi }[] = [
  { href: "/blog/barbed-wire-fencing-cost-per-acre", name: b("Barbed wire for half an acre to 10 acres", "आधे से 10 एकड़ का कांटेदार तार"), method: b("Weights per metre from IS 278:2009, on a square plot.", "प्रति मीटर वज़न IS 278:2009 से, चौकोर प्लॉट पर।") },
  { href: "/blog/wire-gauge-chart-swg-bwg-mm-guide", name: b("SWG and BWG in mm, 1 to 24", "SWG और BWG mm में, 1 से 24"), method: b("Published gauge tables; weights by d² ÷ 162.", "छपी हुई गेज तालिकाएँ; वज़न d² ÷ 162 से।") },
  { href: "/blog/weldmesh-weight-chart-size-guide", name: b("Weldmesh weight chart", "वेल्डमेश के वज़न का चार्ट"), method: b("Steel at 7,850 kg per cubic metre, by clear opening.", "स्टील 7,850 किलो प्रति घन मीटर, खुले खाने से।") },
  { href: "/blog/perforated-sheet-hole-patterns-open-area-guide", name: b("Open area of perforated sheet", "छेद वाली शीट का खुला हिस्सा"), method: b("From the geometry of the hole pattern.", "छेद के पैटर्न की ज्यामिति से।") },
  { href: "/calculators#formula-heading", name: b("Every formula we use", "हमारे सारे फ़ॉर्मूले"), method: b("Each with its source.", "हर एक के साथ उसका स्रोत।") },
];
