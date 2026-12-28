import type { Bi } from "../lib/sizeTables.ts";
import type { BrandId } from "./brands";
import type { MarketSizes } from "./marketSizes.ts";

/**
 * What each brand page adds to the product pages: the sizes under that name, and the questions buyers ask about the name.
 * Tata Wiron sizes are the maker's own list (Tata Steel Aashiyana, read December 2026). CM and Border are made by the shop.
 * Never write exclusivity, a territory, an award or a certificate here, and never stretch the Tata Wiron dealership to
 * other Tata products: docs/geo/fact-ledger.md.
 */
export type BrandGuide = { heading: Bi; sizes: MarketSizes; faqs: { q: Bi; a: Bi }[]; links: { href: string; label: Bi }[] };

const b = (en: string, hi: string): Bi => ({ en, hi });

export const brandGuides: Record<BrandId, BrandGuide> = {
  tata: {
    heading: b("Tata Wiron sizes, from the maker's list", "टाटा वायरॉन के साइज़, कंपनी की सूची से"),
    sizes: {
      lead: b(
        "These are the sizes Tata makes. Not every size is in the shop every day, so send yours and we confirm it before you travel.",
        "ये वे साइज़ हैं जो टाटा बनाता है। हर साइज़ रोज़ दुकान में नहीं होता, इसलिए अपना साइज़ भेजिए, आने से पहले हम पक्का कर देंगे।"
      ),
      tables: [
        {
          caption: b("Tata Wiron range", "टाटा वायरॉन की रेंज"),
          head: [b("Product", "उत्पाद"), b("Maker's sizes", "कंपनी के साइज़")],
          rows: [
            [b("Barbed wire", "कांटेदार तार"), b("2.5 x 2.5, 2.5 x 2.0 and 2.0 x 2.0 mm (line x barb wire)", "2.5 x 2.5, 2.5 x 2.0 और 2.0 x 2.0 mm (मुख्य x काँटे का तार)")],
            [b("Chain link", "चेन लिंक"), b("2.5, 2.64 and 3.0 mm wire; 2, 3 and 4 inch openings; 4, 5 and 6 ft high", "2.5, 2.64 और 3.0 mm तार; 2, 3 और 4 इंच के खाने; 4, 5 और 6 फीट ऊँचाई")],
            [b("GI farming wire", "खेती का जीआई तार"), "2.0, 2.64, 3.0, 4.0 mm"],
            [b("Binding wire", "बाइंडिंग तार"), b("0.61, 0.71, 0.89, 0.91 and 1.22 mm; 30 kg pack of six 5 kg bundles", "0.61, 0.71, 0.89, 0.91 और 1.22 mm; 5 किलो के छह बंडल का 30 किलो का पैक")],
            [b("Knotted farm fence (ask us)", "गाँठ वाली खेत की फेंस (हमसे पूछिए)"), b("4, 5 and 6 ft high; 8 ft in Aayush", "4, 5 और 6 फीट ऊँचाई; आयुष में 8 फीट")],
          ],
        },
        {
          caption: b("Tata Agrico hand tools", "टाटा एग्रिको के हाथ के औज़ार"),
          head: [b("Tool", "औज़ार"), b("Maker's sizes", "कंपनी के साइज़")],
          rows: [
            [b("Faurdha (hoe) blade", "फावड़े का फाल"), b("1, 1.05, 1.2, 1.25, 1.4, 1.6 and 1.8 kg", "1, 1.05, 1.2, 1.25, 1.4, 1.6 और 1.8 किलो")],
            [b("Pickaxe (geti) head", "गेंती का हेड"), b("1.4, 1.6, 1.8, 2.2, 2.5, 3 and 4 kg", "1.4, 1.6, 1.8, 2.2, 2.5, 3 और 4 किलो")],
            [b("Hammer (ghan) head", "घन का हेड"), b("Double face, 0.45 to 9.08 kg", "दोनों तरफ़ चपटा, 0.45 से 9.08 किलो")],
            [b("Crowbar (sabbal)", "सब्बल"), b("22, 25, 29 and 32 mm; 33 inch, 4 ft and 5.5 ft", "22, 25, 29 और 32 mm; 33 इंच, 4 फीट और 5.5 फीट")],
            [b("Shovel (belcha)", "बेलचा"), b("Square mouth no. 4 and 6, round mouth no. 2 and 4", "चौकोर मुँह 4 और 6 नंबर, गोल मुँह 2 और 4 नंबर")],
          ],
        },
        {
          caption: b("Regular GI or Aayush", "सादा जीआई या आयुष"),
          head: [b("Type", "किस्म"), b("Coating", "कोटिंग"), b("How to tell", "कैसे पहचानें")],
          rows: [
            [b("GI", "जीआई"), b("Zinc", "ज़िंक"), b("Plain silver-grey", "सादा चाँदी जैसा रंग")],
            [b("Aayush", "आयुष"), b("Zinc with Tata's patented clear coat, Tashiel-1000", "ज़िंक और उसके ऊपर टाटा का पेटेंटेड पारदर्शी कोट, Tashiel-1000"), b("Light blue tinge", "हल्की नीली झलक")],
          ],
        },
      ],
      note: b(
        "Tata says Aayush lasts twice as long as its regular GI wire. That is the maker's claim, not our test. Genuine Tata Wiron binding wire has a steel strap embossed TATA WIRON. Ask for the brand and size to be written on your bill.",
        "टाटा का कहना है कि आयुष उसके सादे जीआई तार से दोगुना चलता है। यह कंपनी का दावा है, हमारी जाँच नहीं। असली टाटा वायरॉन बाइंडिंग तार की स्टील की पट्टी पर TATA WIRON उभरा होता है। बिल पर ब्रांड और साइज़ लिखवाइए।"
      ),
    },
    faqs: [
      {
        q: b("Is HM Ibrahim & Co. an authorised Tata Wiron dealer in Indore?", "क्या एचएम इब्राहिम एंड कंपनी इंदौर में टाटा वायरॉन की अधिकृत डीलर है?"),
        a: b(
          "Yes. We are an authorised Tata Wiron dealer at Siyaganj, Indore, and the Tata Wiron board above our shop names us as an authorised seller. We sell retail and wholesale.",
          "जी हाँ। हम सियागंज, इंदौर में टाटा वायरॉन के अधिकृत डीलर हैं, और दुकान के ऊपर लगे टाटा वायरॉन के बोर्ड पर अधिकृत विक्रेता के रूप में हमारा नाम है। हम रिटेल और थोक दोनों बेचते हैं।"
        ),
      },
      {
        q: b("What is the difference between Tata Wiron GI and Tata Wiron Aayush?", "टाटा वायरॉन जीआई और टाटा वायरॉन आयुष में क्या फ़र्क है?"),
        a: b(
          "Both are galvanised steel wire. Aayush has a second, clear coat over the zinc, which gives it a light blue tinge and is meant to slow rust. It suits fences that stay out for many years. Regular GI costs less and suits general use.",
          "दोनों गैल्वनाइज़्ड स्टील के तार हैं। आयुष में ज़िंक के ऊपर एक और पारदर्शी कोट होता है, जिससे हल्की नीली झलक आती है और ज़ंग धीमा लगता है। यह कई साल खुले में रहने वाली फेंस के लिए ठीक है। सादा जीआई सस्ता है और आम काम के लिए ठीक है।"
        ),
      },
      {
        q: b("Do you sell Tata tools such as faurdha, geti and shovel?", "क्या टाटा के औज़ार, जैसे फावड़ा, गेंती और बेलचा, मिलते हैं?"),
        a: b(
          "Yes. We sell Tata Agrico faurdha blades, geti, ghan, sabbal and shovels, one piece or many. They are a separate Tata line, and our dealership is for Tata Wiron wire and fencing. Tell us the tool and the weight for the rate.",
          "जी हाँ। हम टाटा एग्रिको के फावड़े के फाल, गेंती, घन, सब्बल और बेलचे बेचते हैं, एक पीस भी और ज़्यादा भी। यह टाटा की अलग लाइन है, और हमारी डीलरशिप टाटा वायरॉन के तार और फेंसिंग की है। रेट के लिए औज़ार और वज़न बताइए।"
        ),
      },
      {
        q: b("Is Tata Wiron the same as Tata Tiscon?", "क्या टाटा वायरॉन और टाटा टिस्कॉन एक ही हैं?"),
        a: b(
          "No. Both come from Tata Steel, but Wiron is wire and fencing and Tiscon is TMT sariya. Our dealership is for Tata Wiron. You can ask us for Tata Tiscon bars, and we tell you if we can arrange them.",
          "नहीं। दोनों टाटा स्टील के हैं, पर वायरॉन तार और फेंसिंग है और टिस्कॉन टीएमटी सरिया। हमारी डीलरशिप टाटा वायरॉन की है। टाटा टिस्कॉन सरिया भी हमसे पूछ सकते हैं, मिल सकेगा या नहीं, हम बता देंगे।"
        ),
      },
      {
        q: b("Can a contractor or shopkeeper buy Tata Wiron in bulk?", "क्या ठेकेदार या दुकानदार टाटा वायरॉन थोक में ले सकते हैं?"),
        a: b(
          "Yes. Send the product, the size in mm, the number of bundles and the delivery town. We reply with the rate and how soon it can be supplied.",
          "जी हाँ। उत्पाद, mm में साइज़, बंडल की गिनती और डिलीवरी का शहर भेजिए। हम रेट और कितने समय में मिलेगा, यह बता देंगे।"
        ),
      },
    ],
    links: [
      { href: "/products/barbed-wire", label: b("Barbed wire sizes and coils", "कांटेदार तार के साइज़ और कॉइल") },
      { href: "/products/chain-link-fencing", label: b("Chain link sizes and rolls", "चेन लिंक के साइज़ और रोल") },
      { href: "/products/gi-wire", label: b("GI wire gauges", "जीआई तार के गेज") },
      { href: "/products/binding-wire", label: b("Binding wire sizes", "बाइंडिंग तार के साइज़") },
      { href: "/products/sr-hoe-faurdha", label: b("Faurdha blade weights", "फावड़े के फाल के वज़न") },
      { href: "/products/sr-pickaxe-geti", label: b("Geti (pickaxe) weights", "गेंती के वज़न") },
      { href: "/products/sr-sledge-hammer", label: b("Ghan (sledge hammer) weights", "घन के वज़न") },
      { href: "/products/sr-crowbar", label: b("Sabbal (crowbar) sizes", "सब्बल के साइज़") },
      { href: "/wholesale", label: b("Wholesale supply", "थोक सप्लाई") },
    ],
  },
  cm: {
    heading: b("CM by farm job", "खेत के काम के हिसाब से सीएम"),
    sizes: {
      lead: b(
        "CM is our own brand, so you choose the make-up and we quote exactly that. Start from the job in the first column.",
        "सीएम हमारा अपना ब्रांड है, इसलिए बनावट आप चुनते हैं और रेट उसी का देते हैं। पहले कॉलम में अपना काम देखिए।"
      ),
      tables: [
        {
          caption: b("What to ask for in CM", "सीएम में क्या माँगें"),
          head: [b("Job", "काम"), b("CM product", "सीएम का माल"), b("Good starting size", "शुरुआती साइज़")],
          rows: [
            [b("Field boundary, cattle", "खेत की बाउंड्री, मवेशी"), b("Barbed wire", "कांटेदार तार"), b("12 x 14 gauge, double strand, 4-point", "12 x 14 गेज, डबल स्ट्रैंड, 4-पॉइंट")],
            [b("Orchard or vegetable plot", "बगीचा या सब्ज़ी का प्लॉट"), b("Chain link", "चेन लिंक"), b("5 ft high, 3 inch opening, 2.5 mm wire", "5 फीट ऊँची, 3 इंच खाना, 2.5 mm तार")],
            [b("Goat or cattle yard", "बकरी या मवेशी का बाड़ा"), b("Chain link", "चेन लिंक"), b("4 to 5 ft high, 2 inch opening, 2.5 to 3 mm wire", "4 से 5 फीट ऊँची, 2 इंच खाना, 2.5 से 3 mm तार")],
            [b("Light line on old posts", "पुराने खंभों पर हल्की लाइन"), b("Barbed wire", "कांटेदार तार"), b("14 x 14 gauge, double strand", "14 x 14 गेज, डबल स्ट्रैंड")],
          ],
        },
      ],
      note: b("Starting points, not a rule: tell us your soil, posts and animals and we adjust them.", "ये शुरुआती सुझाव हैं, नियम नहीं: मिट्टी, खंभे और जानवर बताइए, हम साइज़ उसी हिसाब से बदल देंगे।"),
    },
    faqs: [
      {
        q: b("Who makes CM barbed wire and chain link?", "सीएम कांटेदार तार और चेन लिंक कौन बनाता है?"),
        a: b("We do. CM stands for Chote Mullaji, the name our shop has gone by in Siyaganj, Indore. CM barbed wire and CM chain link are made by us and sold from our own counter.", "हम ही बनाते हैं। सीएम यानी छोटे मुल्लाजी, जिस नाम से सियागंज, इंदौर में हमारी दुकान जानी जाती है। सीएम कांटेदार तार और चेन लिंक हम बनाते हैं और अपनी दुकान से बेचते हैं।"),
      },
      {
        q: b("Can I choose the gauge and coil weight in CM barbed wire?", "क्या सीएम कांटेदार तार में गेज और कॉइल का वज़न चुन सकते हैं?"),
        a: b("Yes. Tell us the gauge pair, single or double strand, 2 or 4 points, barb spacing and the coil weight, from 5 to 25 kg. We confirm what can be supplied and the rate for that exact wire.", "जी हाँ। गेज की जोड़ी, सिंगल या डबल स्ट्रैंड, 2 या 4 पॉइंट, काँटों की दूरी और 5 से 25 किलो तक कॉइल का वज़न बताइए। क्या मिल सकता है और उसी तार का रेट, हम पक्का कर देंगे।"),
      },
      {
        q: b("Is all your wire made by you?", "क्या आपका सारा तार आप ही बनाते हैं?"),
        a: b("No. We make barbed wire and chain link. GI wire, binding wire and the rest are bought from other makers and sold by us.", "नहीं। हम कांटेदार तार और चेन लिंक बनाते हैं। जीआई तार, बाइंडिंग तार और बाकी माल दूसरे बनाने वालों से लेकर बेचते हैं।"),
      },
    ],
    links: [
      { href: "/indore/barbed-wire", label: b("Barbed wire maker in Indore", "इंदौर में कांटेदार तार के निर्माता") },
      { href: "/products/chain-link-fencing", label: b("Chain link sizes and rolls", "चेन लिंक के साइज़ और रोल") },
      { href: "/products/concrete-fencing-poles", label: b("Concrete fencing poles", "सीमेंट के फेंसिंग पोल") },
    ],
  },
  border: {
    heading: b("Border by boundary", "बाउंड्री के हिसाब से बॉर्डर"),
    sizes: {
      lead: b(
        "Border is asked for where a fence must keep people out as well as animals. Height and wire thickness matter most there.",
        "बॉर्डर वहाँ माँगा जाता है जहाँ फेंस को जानवरों के साथ लोगों को भी रोकना हो। वहाँ सबसे ज़रूरी है ऊँचाई और तार की मोटाई।"
      ),
      tables: [
        {
          caption: b("What to ask for in Border", "बॉर्डर में क्या माँगें"),
          head: [b("Boundary", "बाउंड्री"), b("Chain link", "चेन लिंक"), b("On top", "ऊपर")],
          rows: [
            [b("Factory or godown", "फैक्ट्री या गोदाम"), b("6 to 8 ft, 2 inch, 3 to 4 mm", "6 से 8 फीट, 2 इंच, 3 से 4 mm"), b("3 lines of barbed wire on angle arms", "एंगल की भुजाओं पर कांटेदार तार की 3 लाइन")],
            [b("House plot", "मकान का प्लॉट"), b("5 to 6 ft, 2 inch, 2.5 to 3 mm", "5 से 6 फीट, 2 इंच, 2.5 से 3 mm"), b("1 or 2 lines of barbed wire", "कांटेदार तार की 1 या 2 लाइन")],
            [b("School or playground", "स्कूल या खेल का मैदान"), b("6 to 10 ft, 2 inch, 2.5 to 3 mm", "6 से 10 फीट, 2 इंच, 2.5 से 3 mm"), b("Nothing sharp", "कुछ भी नुकीला नहीं")],
            [b("Solar or tower site", "सोलर या टावर की जगह"), b("6 to 8 ft, 2 inch, 3 mm", "6 से 8 फीट, 2 इंच, 3 mm"), b("Barbed wire, or a razor coil", "कांटेदार तार, या रेज़र कॉइल")],
          ],
        },
      ],
      note: b("Starting points, not a rule. Your engineer's drawing comes first if there is one.", "ये शुरुआती सुझाव हैं, नियम नहीं। इंजीनियर की ड्रॉइंग हो तो पहले वही मानिए।"),
    },
    faqs: [
      {
        q: b("Who makes the Border brand?", "बॉर्डर ब्रांड कौन बनाता है?"),
        a: b("Border is our own brand. We make Border barbed wire and Border chain link and sell them from our shop in Siyaganj, Indore, retail and wholesale.", "बॉर्डर हमारा अपना ब्रांड है। बॉर्डर कांटेदार तार और बॉर्डर चेन लिंक हम बनाते हैं और सियागंज, इंदौर की अपनी दुकान से रिटेल और थोक में बेचते हैं।"),
      },
      {
        q: b("Border or CM: which one should I buy?", "बॉर्डर लें या सीएम?"),
        a: b("Both are made by us and both come in the common sizes. Compare them by the wire in mm, the opening and the roll or coil weight, and take whichever is available in the size your job needs.", "दोनों हम बनाते हैं और दोनों आम साइज़ में आते हैं। तार की mm में मोटाई, खाना और रोल या कॉइल का वज़न मिलाइए, और जो आपके काम के साइज़ में मिल जाए वही लीजिए।"),
      },
      {
        q: b("How much Border chain link do I need for my boundary?", "मेरी बाउंड्री के लिए कितनी बॉर्डर चेन लिंक चाहिए?"),
        a: b("Divide the boundary in metres by 15, the usual roll length, and round up. A 120 m boundary with a 3 m gate needs 117 m, so 8 rolls. Send the length and we check it for you.", "बाउंड्री के मीटर को 15 से भाग दीजिए, जो रोल की आम लंबाई है, और ऊपर की पूरी संख्या लीजिए। 3 मीटर के गेट वाली 120 मीटर की बाउंड्री में 117 मीटर चाहिए, यानी 8 रोल। लंबाई भेजिए, हम हिसाब मिला देंगे।"),
      },
    ],
    links: [
      { href: "/indore/barbed-wire", label: b("Barbed wire maker in Indore", "इंदौर में कांटेदार तार के निर्माता") },
      { href: "/indore/chain-link-fencing-jaali", label: b("Chain link jali in Indore", "इंदौर में चेन लिंक जाली") },
      { href: "/products/rbt-wire", label: b("RBT wire for wall tops", "दीवार के लिए आरबीटी तार") },
    ],
  },
};
