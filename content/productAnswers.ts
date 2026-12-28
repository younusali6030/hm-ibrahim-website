/**
 * The plain answer on each product page: what the shop stocks, in which sizes, and what buyers type when they ask the
 * price. getProductAnswer() and the rate question in content/productSeoContent.ts put the sentence together and add
 * the rate from content/prices.json, so no price is ever written here.
 *
 *   stock  finishes "HM Ibrahim & Co in Siyaganj, Indore ..." and "... एच एम इब्राहिम एंड कंपनी में ..."
 *   ask    the price question in a buyer's words. "in Indore" only where no /indore page owns that term
 *          (docs/seo/keyword-map.md); tests/sizeTables.test.mjs checks it.
 *   more   one more fact, for products without a size table.
 *
 * Every size here is in content/products.ts; the same test checks that too.
 */
type Bi = { en: string; hi: string };
export type ProductAnswer = { stock: Bi; ask: Bi; more?: Bi };

const a = (stock: Bi, ask: Bi, more?: Bi): ProductAnswer => ({ stock, ask, ...(more ? { more } : {}) });
const b = (en: string, hi: string): Bi => ({ en, hi });

export const productAnswers: Record<string, ProductAnswer> = {
  // Structural
  "ms-angles": a(
    b(
      "stocks MS angle from 20 x 20 to 100 x 100 mm, 3 to 10 mm thick, in 6 m and 12 m lengths",
      "एमएस एंगल 20 x 20 से 100 x 100 mm तक, 3 से 10 mm मोटाई और 6 या 12 मीटर लंबाई में मिलता है",
    ),
    b("What is the rate of MS angle per kg?", "एमएस एंगल का रेट प्रति किलो क्या है?"),
  ),
  "ms-flats": a(
    b("stocks MS flat (patti) from 12 x 3 to 150 x 12 mm, in 6 m and 12 m lengths", "एमएस फ्लैट पट्टी 12 x 3 से 150 x 12 mm तक, 6 या 12 मीटर लंबाई में मिलती है"),
    b("What is the rate of MS flat per kg?", "एमएस फ्लैट पट्टी का रेट प्रति किलो क्या है?"),
  ),
  "bright-bars": a(
    b("stocks round bright bar from 8 to 40 mm, in 6 m lengths", "गोल ब्राइट बार 8 से 40 mm व्यास में, 6 मीटर लंबाई में मिलती है"),
    b("What is the rate of bright bar per kg?", "ब्राइट बार का रेट प्रति किलो क्या है?"),
  ),
  "tmt-bars": a(
    b(
      "stocks TMT bar (sariya) in 6, 8, 10, 12, 16, 20, 25 and 32 mm, commonly Fe 500 and Fe 550, in 12 m rods",
      "टीएमटी सरिया 6, 8, 10, 12, 16, 20, 25 और 32 mm में, आम तौर पर Fe 500 और Fe 550 ग्रेड में, 12 मीटर की छड़ में मिलता है",
    ),
    b("What is the rate of TMT bar per kg?", "टीएमटी सरिया का रेट प्रति किलो क्या है?"),
  ),
  "ms-round-bars": a(
    b("stocks plain MS round bar from 6 to 50 mm, in 6 m and 12 m lengths", "सादा एमएस गोल सरिया 6 से 50 mm व्यास में, 6 या 12 मीटर लंबाई में मिलता है"),
    b("What is the rate of MS round bar per kg?", "एमएस गोल सरिया का रेट प्रति किलो क्या है?"),
  ),
  "ms-channels": a(
    b(
      "stocks MS channel (ISMC) in 75, 100, 125, 150, 200, 250 and 300 mm depth, in 6 m and 12 m lengths",
      "एमएस चैनल (ISMC) 75, 100, 125, 150, 200, 250 और 300 mm ऊँचाई में, 6 या 12 मीटर लंबाई में मिलता है",
    ),
    b("What is the rate of MS channel per kg?", "एमएस चैनल का रेट प्रति किलो क्या है?"),
  ),
  "ms-i-beams-joists": a(
    b(
      "stocks MS I-beams and joists (ISMB and ISJB) from 75 to 300 mm depth, in 6 m and 12 m lengths",
      "एमएस आई-बीम और जॉइस्ट (ISMB और ISJB) 75 से 300 mm ऊँचाई में, 6 या 12 मीटर लंबाई में मिलते हैं",
    ),
    b("What is the rate of MS beam per kg?", "एमएस बीम का रेट प्रति किलो क्या है?"),
  ),
  "gi-pipes": a(
    b(
      "stocks GI pipe from 15 to 150 mm bore (1/2 to 6 inch) in light, medium and heavy class, in 6 m lengths",
      "जीआई पाइप 15 से 150 mm बोर (1/2 से 6 इंच) तक, लाइट, मीडियम और हेवी क्लास में, 6 मीटर लंबाई में मिलता है",
    ),
    b("What is the rate of GI pipe per metre?", "जीआई पाइप का रेट प्रति मीटर क्या है?"),
  ),
  "ms-pipes": a(
    b(
      "stocks round MS pipe from 15 to 300 mm bore, in 6 m lengths, and square and rectangular tube",
      "गोल एमएस पाइप 15 से 300 mm बोर तक, 6 मीटर लंबाई में, और चौकोर व आयताकार ट्यूब मिलते हैं",
    ),
    b("What is the rate of MS pipe per kg?", "एमएस पाइप का रेट प्रति किलो क्या है?"),
  ),
  "ms-holepass": a(
    b(
      "stocks holepass, a zinc-coated MS L-bracket with one large hole for a pipe or cable and small holes for the screws",
      "होलपास मिलता है, यानी जिंक चढ़ा एमएस का एल-ब्रैकेट, जिसमें पाइप या केबल के लिए एक बड़ा छेद और पेंच के लिए छोटे छेद होते हैं",
    ),
    b("What is the price of holepass in Indore?", "इंदौर में होलपास की कीमत क्या है?"),
    b("Bring the pipe, or measure its outside diameter, so the hole matches.", "पाइप साथ लाइए या उसका बाहरी व्यास नापकर बताइए, ताकि छेद सही बैठे।"),
  ),
  "frp-bars": a(
    b("stocks FRP rods in 4 ft, 5 ft and 6 ft lengths and in diameters from 6 to 20 mm", "एफआरपी रॉड 4, 5 और 6 फीट लंबाई में और 6 से 20 mm व्यास में मिलती है"),
    b("What is the rate of FRP rod in Indore?", "इंदौर में एफआरपी रॉड का रेट क्या है?"),
  ),
  "fiber-mesh": a(
    b(
      "stocks fibreglass mesh for plaster joints and patches, in 4, 6 and 8 inch and 1 m widths",
      "प्लास्टर के जोड़ और पैच के लिए फाइबर मेश 4, 6 और 8 इंच और 1 मीटर चौड़ाई में मिलती है",
    ),
    b("What is the price of fibre mesh for plaster in Indore?", "इंदौर में प्लास्टर की फाइबर मेश का रेट क्या है?"),
    b(
      "The narrow widths bridge the joint between brick and concrete; the 1 m width covers a whole patch.",
      "पतली पट्टी ईंट और कंक्रीट के जोड़ पर लगती है; 1 मीटर वाली पूरे हिस्से को ढक देती है।",
    ),
  ),

  // Fencing
  "chain-link-fencing": a(
    b(
      "makes chain link fencing under its CM and Border names and is an authorised Tata Wiron dealer, with rolls in 1 to 4 inch mesh, 1.5 to 4 mm wire and 3 to 10 ft height",
      "सीएम और बॉर्डर नाम से खुद बनाई हुई और अधिकृत डीलर के तौर पर टाटा वायरॉन की चेन लिंक जाली 1 से 4 इंच के खाने, 1.5 से 4 mm तार और 3 से 10 फीट ऊँचाई में मिलती है",
    ),
    b("What is the rate of chain link fencing per kg?", "चेन लिंक जाली का रेट प्रति किलो क्या है?"),
  ),
  "barbed-wire": a(
    b(
      "makes barbed wire under its CM and Border names and is an authorised Tata Wiron dealer, with wire in 12 x 14 and 14 x 14 gauge and in coils of 5, 10, 20 and 25 kg",
      "सीएम और बॉर्डर नाम से खुद बनाया हुआ और अधिकृत डीलर के तौर पर टाटा वायरॉन का कांटेदार तार 12 x 14 और 14 x 14 गेज में, 5, 10, 20 और 25 किलो की कॉइल में मिलता है",
    ),
    b("What is the rate of barbed wire?", "कांटेदार तार का रेट क्या है?"),
  ),

  // Wire mesh
  "ms-wiremesh": a(
    b(
      "makes MS wiremesh in square openings from 15 to 150 mm, in 1.2 x 15 m rolls and 1.2 x 2.4 m panels",
      "खुद बनाई हुई एमएस वायर मेश 15 से 150 mm के चौकोर खानों में, 1.2 x 15 मीटर के रोल और 1.2 x 2.4 मीटर के पैनल में मिलती है",
    ),
    b("What is the rate of MS wiremesh?", "एमएस वायर मेश का रेट क्या है?"),
  ),
  "gi-wiremesh": a(
    b(
      "makes GI wiremesh in square openings from 15 to 100 mm, in rolls 1.2 m wide and 15 m long",
      "खुद बनाई हुई जीआई वायर मेश 15 से 100 mm के चौकोर खानों में, 1.2 मीटर चौड़े और 15 मीटर लंबे रोल में मिलती है",
    ),
    b("What is the rate of GI wiremesh?", "जीआई वायर मेश का रेट क्या है?"),
  ),
  "aluminium-wiremesh": a(
    b("sells aluminium jali in 18 x 16 mesh, cut to size from rolls 3 ft and 4 ft wide", "18 x 16 मेश की एल्युमिनियम जाली 3 और 4 फीट चौड़े रोल से नाप में काटकर मिलती है"),
    b("What is the rate of aluminium jali in Indore?", "इंदौर में एल्युमिनियम जाली का रेट क्या है?"),
  ),
  "crimp-wiremesh": a(
    b(
      "stocks crimped wire mesh in square openings from 15 to 150 mm, cut to size from rolls 1.2 m wide and 15 m long",
      "क्रिम्प वायर मेश 15 से 150 mm के चौकोर खानों में, 1.2 मीटर चौड़े और 15 मीटर लंबे रोल से नाप में काटकर मिलती है",
    ),
    b("What is the rate of crimped wire mesh?", "क्रिम्प वायर मेश का रेट क्या है?"),
  ),
  "expanded-metal-mesh": a(
    b(
      "stocks expanded metal with a 10 x 20 or 20 x 40 mm diamond and a 0.5, 1.0 or 1.5 mm strand, in 1.2 x 2.4 m sheets; the 0.5 mm also comes in 1 x 10 m rolls",
      "एक्सपैंडेड मेटल जाली 10 x 20 या 20 x 40 mm डायमंड और 0.5, 1.0 या 1.5 mm स्ट्रैंड में, 1.2 x 2.4 मीटर की शीट में मिलती है; 0.5 mm वाली 1 x 10 मीटर के रोल में भी आती है",
    ),
    b("What is the price of expanded metal mesh in Indore?", "इंदौर में एक्सपैंडेड मेटल जाली की कीमत क्या है?"),
    b("One sheet is 2.88 sq m, about 31 sq ft.", "एक शीट 2.88 वर्ग मीटर यानी लगभग 31 वर्ग फीट की होती है।"),
  ),
  "mosquito-net": a(
    b(
      "sells machhar jali in fibreglass, aluminium, GI and stainless steel, cut to your window from rolls 3 ft and 4 ft wide",
      "फाइबरग्लास, एल्युमिनियम, जीआई और स्टेनलेस स्टील की मच्छर जाली 3 और 4 फीट चौड़े रोल से आपकी खिड़की के नाप में काटकर मिलती है",
    ),
    b("What is the rate of mosquito net per sq ft?", "मच्छर जाली का रेट प्रति वर्ग फीट क्या है?"),
  ),
  "ss-fine-mesh": a(
    b(
      "stocks SS 304 fine mesh in 20, 40 and 60 mesh, cut to size from rolls 1 m wide",
      "एसएस 304 की बारीक जाली 20, 40 और 60 मेश में, 1 मीटर चौड़े रोल से नाप में काटकर मिलती है",
    ),
    b("What is the rate of SS mesh?", "एसएस जाली का रेट क्या है?"),
  ),
  "chicken-net": a(
    b(
      "stocks murga jali, a hexagonal GI net with 25 mm holes and 0.7 mm wire, in rolls 1 m wide and 30 m long, cut by the metre",
      "मुर्गा जाली, यानी 25 mm खाने और 0.7 mm तार की षट्कोणीय जीआई जाली, 1 मीटर चौड़े और 30 मीटर लंबे रोल में और मीटर से काटकर मिलती है",
    ),
    b("What is the rate of chicken mesh (murga jali) in Indore?", "इंदौर में मुर्गा जाली का रेट क्या है?"),
  ),
  "plastic-hexagonal-poultry-mesh": a(
    b(
      "stocks plastic hexa mesh with 25 mm holes in rolls 1.2 m high and 25 m long, in blue, white, green, black and orange",
      "25 mm खाने की प्लास्टिक हेक्सा मेश 1.2 मीटर ऊँचे और 25 मीटर लंबे रोल में, नीले, सफ़ेद, हरे, काले और नारंगी रंग में मिलती है",
    ),
    b("What is the price of plastic hexa mesh in Indore?", "इंदौर में प्लास्टिक हेक्सा मेश का रेट क्या है?"),
  ),
  "square-mesh": a(
    b(
      "stocks plastic square mesh with 10 x 10 mm holes in rolls 1 m high and 25 m long, in blue, white, green, black and orange",
      "10 x 10 mm छेद की प्लास्टिक स्क्वायर मेश 1 मीटर ऊँचे और 25 मीटर लंबे रोल में, नीले, सफ़ेद, हरे, काले और नारंगी रंग में मिलती है",
    ),
    b("What is the price of plastic square mesh in Indore?", "इंदौर में प्लास्टिक स्क्वायर मेश की कीमत क्या है?"),
    b("One roll covers 25 sq m, about 270 sq ft.", "एक रोल 25 वर्ग मीटर यानी लगभग 270 वर्ग फीट ढकता है।"),
  ),

  // Welded mesh
  "gi-weldmesh": a(
    b(
      "stocks GI weldmesh in square openings from 15 to 150 mm, in 1.5 x 15 m rolls and 1.2 x 2.4 m panels",
      "जीआई वेल्डमेश 15 से 150 mm के चौकोर खानों में, 1.5 x 15 मीटर के रोल और 1.2 x 2.4 मीटर के पैनल में मिलती है",
    ),
    b("What is the rate of GI weldmesh?", "जीआई वेल्डमेश का रेट क्या है?"),
  ),
  "ms-weldmesh": a(
    b(
      "stocks uncoated MS weldmesh in square openings from 15 to 150 mm, in rolls 1.5 m wide and panels of 1.2 x 2.4 m, for slabs, partitions and machine guards",
      "स्लैब, पार्टीशन और मशीन गार्ड के लिए बिना कोटिंग की एमएस वेल्डमेश 15 से 150 mm के चौकोर खानों में, 1.5 मीटर चौड़े रोल और 1.2 x 2.4 मीटर के पैनल में मिलती है",
    ),
    b("What is the rate of MS weldmesh?", "एमएस वेल्डमेश का रेट क्या है?"),
  ),
  "pvc-coated-weldmesh": a(
    b(
      "stocks green PVC-coated weldmesh with a 25 x 25 mm opening, in rolls 3 ft high and 15 m long",
      "हरी पीवीसी कोटेड वेल्डमेश 25 x 25 mm खाने में, 3 फीट ऊँचे और 15 मीटर लंबे रोल में मिलती है",
    ),
    b("What is the rate of PVC-coated weldmesh?", "पीवीसी कोटेड वेल्डमेश का रेट क्या है?"),
  ),

  // Perforated sheet
  "gi-perforated-sheet": a(
    b(
      "stocks GI perforated sheet (chaddar jali) from 0.5 to 3 mm thick in 4 x 8 ft sheets, with round, square, slot and hexagonal holes",
      "जीआई परफोरेटेड शीट (चादर जाली) 0.5 से 3 mm मोटाई और 4 x 8 फीट की शीट में, गोल, चौकोर, स्लॉट और षट्कोणीय छेदों में मिलती है",
    ),
    b("What is the rate of GI perforated sheet per kg?", "जीआई परफोरेटेड शीट का रेट प्रति किलो क्या है?"),
  ),
  "ms-perforated-sheet": a(
    b(
      "stocks MS perforated sheet (chaddar jali) from 0.5 to 3 mm thick in 4 x 8 ft sheets, with round, square and slot holes",
      "एमएस परफोरेटेड शीट (चादर जाली) 0.5 से 3 mm मोटाई और 4 x 8 फीट की शीट में, गोल, चौकोर और स्लॉट छेदों में मिलती है",
    ),
    b("What is the rate of MS perforated sheet per kg?", "एमएस परफोरेटेड शीट का रेट प्रति किलो क्या है?"),
  ),

  // Wires
  "gi-wire": a(
    b(
      "stocks GI wire from 8 to 18 SWG (4.06 to 1.22 mm) in 5, 10 and 25 kg packs, and Tata Wiron farming wire in 4.0 mm",
      "जीआई तार 8 से 18 SWG (4.06 से 1.22 mm) में, 5, 10 और 25 किलो के पैक में, और टाटा वायरॉन का 4.0 mm फार्मिंग तार मिलता है",
    ),
    b("What is the rate of GI wire per kg?", "जीआई तार का रेट प्रति किलो क्या है?"),
  ),
  "binding-wire": a(
    b("stocks black annealed binding wire (kala taar) in 16 and 18 SWG, in coils of up to 50 kg, and sells Tata Wiron binding wire", "काला बाइंडिंग तार 16 और 18 SWG में, 50 किलो तक की कॉइल में, और टाटा वायरॉन बाइंडिंग तार मिलता है"),
    b("What is the rate of binding wire (kala taar) in Indore?", "इंदौर में बाइंडिंग तार (काला तार) का रेट क्या है?"),
  ),
  "jhatka-machine-fencing-wire": a(
    b("stocks 1.5 mm GI jhatka wire in 100 m coils", "1.5 mm का जीआई झटका तार 100 मीटर की कॉइल में मिलता है"),
    b("What is the price of jhatka machine wire?", "झटका मशीन के तार की कीमत क्या है?"),
  ),
  "clutch-wire": a(
    b("stocks thin steel wire for clutch and control cables, in spools and coils", "क्लच और कंट्रोल केबल का पतला स्टील तार स्पूल और कॉइल में मिलता है"),
    b("What is the rate of clutch wire in Indore?", "इंदौर में क्लच तार का रेट क्या है?"),
    b("Bring a short piece of the old cable so the thickness can be matched.", "पुरानी केबल का छोटा टुकड़ा लाइए, ताकि मोटाई मिलाई जा सके।"),
  ),
  "ms-wire-rope": a(
    b("stocks MS wire rope from 2 mm to over 20 mm, cut to your length or in 500 m reels", "एमएस वायर रोप 2 mm से 20 mm से ऊपर तक, आपकी लंबाई में काटकर या 500 मीटर की रील में मिलता है"),
    b("What is the rate of MS wire rope?", "एमएस वायर रोप का रेट क्या है?"),
  ),
  "gi-wire-rope": a(
    b(
      "stocks galvanised wire rope from 2 mm to over 20 mm for outdoor use, cut to your length or in 500 m reels",
      "बाहर के काम के लिए जीआई वायर रोप 2 mm से 20 mm से ऊपर तक, आपकी लंबाई में काटकर या 500 मीटर की रील में मिलता है",
    ),
    b("What is the rate of GI wire rope?", "जीआई वायर रोप का रेट क्या है?"),
  ),
  "ss-wire-rope": a(
    b(
      "stocks stainless steel wire rope from 2 mm to over 20 mm, cut to your length or in 305 m reels",
      "स्टेनलेस स्टील वायर रोप 2 mm से 20 mm से ऊपर तक, आपकी लंबाई में काटकर या 305 मीटर की रील में मिलता है",
    ),
    b("What is the rate of SS wire rope?", "एसएस वायर रोप का रेट क्या है?"),
  ),
  "wire-rope-clamp": a(
    b("stocks galvanised U-bolt clamps for wire rope, sized by the rope they hold", "वायर रोप के गैल्वनाइज़्ड यू-बोल्ट क्लैंप रोप के व्यास के हिसाब से अलग-अलग साइज़ में मिलते हैं"),
    b("What is the price of a wire rope clamp?", "वायर रोप क्लैंप की कीमत क्या है?"),
  ),
  "rbt-wire": a(
    b("supplies RBT wire (razor tape) as a straight roll or a coil", "आरबीटी तार (रेज़र ब्लेड वाला तार) सीधे रोल या कॉइल में मिलता है"),
    b("What is the price of RBT wire?", "आरबीटी तार की कीमत क्या है?"),
    b("Say which form you need: sellers use the name RBT for both.", "कौन-सा रूप चाहिए, यह बताइए: बाज़ार में दोनों को आरबीटी कहते हैं।"),
  ),
  "jhatka-dori": a(
    b("supplies jhatka dori, the light twisted rope used on jhatka farm fences, in coils and rolls", "झटका डोरी, यानी खेत की झटका फेंस में लगने वाली हल्की बटी हुई रस्सी, कॉइल और रोल में मिलती है"),
    b("What is the price of jhatka dori?", "झटका डोरी की कीमत क्या है?"),
    b("For a live line, ask for the dori with steel strands inside.", "करंट वाली लाइन के लिए अंदर स्टील के तार वाली डोरी माँगिए।"),
  ),
  "fencing-insulators": a(
    b("supplies plastic insulators for jhatka fencing, for line posts and for corners", "झटका फेंसिंग के प्लास्टिक इंसुलेटर मिलते हैं, सीधी लाइन के खंभों और कोनों दोनों के लिए"),
    b("What is the price of a jhatka fencing insulator?", "झटका फेंसिंग इंसुलेटर की कीमत क्या है?"),
  ),
  "concrete-fencing-poles": a(
    b("supplies cement concrete fencing poles for barbed wire, chain link and farm boundaries", "कांटेदार तार, चेन लिंक और खेत की बाउंड्री के लिए सीमेंट के फेंसिंग पोल मिलते हैं"),
    b("What is the price of a cement fencing pole?", "सीमेंट के फेंसिंग पोल की कीमत क्या है?"),
  ),
  "concertina-wire": a(
    b("stocks concertina wire in 450 mm and 600 mm coils, single and double", "कंसर्टिना तार 450 mm और 600 mm की कॉइल में, सिंगल और डबल मिलता है"),
    b("What is the price of concertina wire per metre?", "कंसर्टिना तार की कीमत प्रति मीटर क्या है?"),
  ),

  // Tools and consumables
  "sr-crowbar": a(
    b("sells SR and Tata crowbars, called sabbal (सब्बल) in the market", "एसआर और टाटा का सब्बल (क्रोबार) मिलता है"),
    b("What is the price of a sabbal (crowbar)?", "सब्बल की कीमत क्या है?"),
    b(
      "It is the bar to ask for when a slab, a kerb stone or shuttering has to be lifted or broken loose.",
      "स्लैब, किनारे का पत्थर या सेंट्रिंग उठानी या उखाड़नी हो तो यही छड़ माँगिए।",
    ),
  ),
  "sr-sledge-hammer": a(
    b("sells sledge hammer heads, called ghan (घन) in the market: SR marked 5M, 10M and 15M, and Tata by weight", "घन (स्लेज हैमर) के हेड मिलते हैं: एसआर 5M, 10M और 15M निशान में, और टाटा वज़न से"),
    b("What is the price of a ghan (sledge hammer)?", "घन की कीमत क्या है?"),
    b("5M, 10M and 15M are SR's own marks; the weight in kilos is read off the label when you ask.", "5M, 10M और 15M एसआर के अपने निशान हैं; किलो में वज़न पूछने पर लेबल से पढ़कर बताते हैं।"),
  ),
  "sr-hoe-faurdha": a(
    b("sells SR and Tata faurdha (phawda) blades, without the handle", "एसआर और टाटा के फावड़े (फौड़े) का फाल बिना दस्ते के मिलता है"),
    b("What is the price of a faurdha (phawda) blade?", "फावड़े के फाल की कीमत क्या है?"),
    b("It suits a buyer who already has a good handle, or a crew that wears out blades faster than handles.", "जिनके पास अच्छा दस्ता पहले से है, या जिनके यहाँ फाल दस्ते से जल्दी घिसता है, उनके लिए यही ठीक है।"),
  ),
  "sr-hoe-faurdha-with-handle": a(
    b("stocks the SR faurdha (phawda) with a carbon steel blade and the handle already fitted", "एसआर ब्रांड का फावड़ा (फौड़ा) कार्बन स्टील के फाल और लगे हुए दस्ते के साथ मिलता है"),
    b("What is the price of a faurdha (phawda) with handle?", "दस्ते वाले फावड़े की कीमत क्या है?"),
    b("It goes straight from the counter to the field or the site.", "इसे दुकान से सीधे खेत या साइट पर ले जा सकते हैं।"),
  ),
  "shovel-d-handle": a(
    b("stocks the square-mouth shovel with a D handle, in Tata (black) and SR (blue)", "D हैंडल वाला चौकोर मुँह का बेलचा टाटा (काला) और एसआर (नीला) में मिलता है"),
    b("What is the price of a D handle shovel?", "D हैंडल वाले बेलचे की कीमत क्या है?"),
    b("The blade is in line with the shaft, so it lifts and throws sand, gravel and mix.", "इसका फाल डंडे की सीध में होता है, इसलिए यह रेत, गिट्टी और मसाला उठाने और डालने के काम आता है।"),
  ),
  "sr-pickaxe-geti": a(
    b("sells SR and Tata pickaxe heads, called geti or gaiti (गेंती) in the market", "एसआर और टाटा की गेंती (पिकैक्स) का हेड मिलता है"),
    b("What is the price of a geti (pickaxe)?", "गेंती की कीमत क्या है?"),
    b("The point breaks ground that a faurdha only scrapes: murram, old plaster floors and trench beds.", "जो ज़मीन फावड़े से सिर्फ़ खुरचती है, उसे इसकी नोक तोड़ देती है: मुरम, पुराना फ़र्श और नाली की तली।"),
  ),
  "santing-shikanja": a(
    b("stocks the shuttering clamp called shikanja, in 600 mm and 900 mm lengths", "सेंट्रिंग का शिकंजा 600 mm और 900 mm लंबाई में मिलता है"),
    b("What is the price of a shikanja (shuttering clamp)?", "शिकंजे की कीमत क्या है?"),
    b("Measure across the shuttering first: the clamp has to be longer than the column or beam with its plates.", "पहले सेंट्रिंग की चौड़ाई नापिए: शिकंजा प्लेट सहित कॉलम या बीम से लंबा होना चाहिए।"),
  ),
  "concrete-cover-block": a(
    b("stocks concrete cover blocks in 20, 25, 30, 40 and 50 mm", "कंक्रीट कवर ब्लॉक 20, 25, 30, 40 और 50 mm में मिलते हैं"),
    b("What is the price of cover blocks in Indore?", "इंदौर में कवर ब्लॉक की कीमत क्या है?"),
  ),
  "welding-rods": a(
    b("stocks E6013 and E7018 welding rods in 2.5, 3.15 and 4.0 mm, in 1 kg and 5 kg boxes", "E6013 और E7018 वेल्डिंग रॉड 2.5, 3.15 और 4.0 mm में, 1 और 5 किलो के डिब्बों में मिलती है"),
    b("What is the price of welding rods in Indore?", "इंदौर में वेल्डिंग रॉड की कीमत क्या है?"),
  ),
  sponge: a(
    b("stocks construction sponge in small, medium and large, from soft to firm", "कंस्ट्रक्शन स्पंज छोटे, मझोले और बड़े साइज़ में, नरम से सख़्त तक मिलता है"),
    b("What is the price of construction sponge in Indore?", "इंदौर में कंस्ट्रक्शन स्पंज की कीमत क्या है?"),
    b("Soft is for wiping tile and grout, firm is for finishing plaster.", "नरम स्पंज टाइल और ग्राउट पोंछने के लिए है, सख़्त स्पंज प्लास्टर की फिनिश के लिए।"),
  ),
  "cutting-discs-grinding-wheels": a(
    b("stocks cutting discs and grinding wheels from 100 to 180 mm (4 to 7 inch), including Yuri cutting discs", "कटिंग डिस्क और ग्राइंडिंग व्हील 100 से 180 mm (4 से 7 इंच) तक मिलते हैं, यूरी की कटिंग डिस्क भी"),
    b("What is the price of a cutting disc in Indore?", "इंदौर में कटिंग डिस्क की कीमत क्या है?"),
  ),
  "fasteners-nails": a(
    b("stocks wire nails (keel) from 1 to 6 inch, sold by weight", "तार की कील 1 से 6 इंच लंबाई में, वज़न के हिसाब से मिलती है"),
    b("What is the price of nails per kg in Indore?", "इंदौर में कील की कीमत प्रति किलो क्या है?"),
  ),
  "roofing-nail": a(
    b("stocks roofing nails with a wide flat head from 1.5 to 6 inch, plain and galvanised", "चौड़े चपटे माथे वाली छत की कील 1.5 से 6 इंच लंबाई में, सादी और गैल्वनाइज़्ड मिलती है"),
    b("What is the price of roofing nails in Indore?", "इंदौर में छत की कील की कीमत क्या है?"),
    b(
      "For the length, add the height of the sheet's ridge, the washer and at least 25 mm into the batten.",
      "लंबाई के लिए चादर की नाली की ऊँचाई, वॉशर और लकड़ी के अंदर कम से कम 25 mm जोड़िए।",
    ),
  ),

  // Nets
  "pigeon-nets": a(
    b("sells pigeon net (kabutar jali) with a 50 x 50 mm mesh, 3 to 20 ft wide, cut to the length you need", "50 x 50 mm खाने की कबूतर जाली 3 से 20 फीट चौड़ाई में, आपकी लंबाई में काटकर मिलती है"),
    b("What is the rate of pigeon net?", "कबूतर जाली का रेट क्या है?"),
  ),
  "pigeon-spikes": a(
    b(
      "stocks plastic and stainless steel pigeon spikes in 30 cm strips, 10 strips (3 m) to a pack",
      "प्लास्टिक और स्टेनलेस स्टील के कबूतर स्पाइक 30 cm की पट्टियों में, 10 पट्टियों (3 मीटर) के पैक में मिलते हैं",
    ),
    b("What is the price of pigeon spikes?", "कबूतर स्पाइक की कीमत क्या है?"),
  ),
  "safety-net": a(
    b(
      "stocks 5 x 10 m construction nets with a 50 x 50 mm mesh, to hold falling debris",
      "साइट पर गिरता मलबा रोकने के लिए 5 x 10 मीटर का नेट, 50 x 50 mm खाने में मिलता है",
    ),
    b("What is the price of a construction safety net in Indore?", "इंदौर में कंस्ट्रक्शन सेफ्टी नेट का रेट क्या है?"),
  ),
};
