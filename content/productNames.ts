import type { QtyUnit } from "../lib/askChoices";

/**
 * Every product's name in both languages and the units it is ordered in, small enough for the browser (the catalogue
 * and the full Hindi dictionary are not). The quotation list and its messages use it, so a list started in English can
 * be read and sent in Hindi. tests/enquiry.test.mjs compares each line with content/products.ts and the dictionary:
 * after adding or renaming a product, that test says which line to change.
 */
export const productNames: Record<string, readonly [en: string, hi: string, units: QtyUnit[]]> = {
  "ms-angles": ["MS Angles", "एमएस एंगल", ["kg", "tonne", "piece"]],
  "ms-flats": ["MS Flat Bars", "एमएस फ्लैट बार (पट्टी)", ["kg", "tonne", "piece"]],
  "bright-bars": ["Bright Bars", "ब्राइट बार", ["kg", "tonne", "piece"]],
  "tmt-bars": ["TMT Bars", "टीएमटी सरिया", ["kg", "tonne", "piece"]],
  "ms-round-bars": ["MS Round Bars / Rods", "एमएस गोल सरिया / रॉड", ["kg", "tonne", "piece"]],
  "ms-channels": ["MS Channels", "एमएस चैनल", ["kg", "tonne", "piece"]],
  "ms-i-beams-joists": ["MS I-Beams & Joists", "एमएस आई-बीम और जॉइस्ट", ["kg", "tonne", "piece"]],
  "gi-pipes": ["GI Pipes", "जीआई पाइप", ["metre", "kg", "tonne", "piece"]],
  "ms-pipes": ["MS Pipes", "एमएस पाइप", ["kg", "tonne", "piece"]],
  "ms-holepass": ["MS Holepass", "एमएस होलपास", ["piece"]],
  "frp-bars": ["FRP Bars", "एफआरपी बार", ["kg", "tonne", "piece"]],
  "fiber-mesh": ["Fibermesh", "फाइबर मेश", ["metre", "ft", "sq m", "piece"]],
  "chain-link-fencing": ["Chain Link Fencing", "चेन लिंक फेंसिंग (जाली)", ["kg", "roll", "metre", "ft", "sq m"]],
  "barbed-wire": ["Barbed Wire", "कांटेदार तार (कांटा तार)", ["kg", "coil"]],
  "ms-wiremesh": ["MS Wiremesh", "एमएस वायर मेश", ["roll", "metre", "ft", "sq m"]],
  "gi-wiremesh": ["GI Wiremesh", "जीआई वायर मेश", ["roll", "metre", "ft", "sq m"]],
  "aluminium-wiremesh": ["Aluminium Wiremesh", "एल्युमिनियम वायर मेश", ["roll", "metre", "ft", "sq m"]],
  "crimp-wiremesh": ["Crimp Wiremesh", "क्रिम्प वायर मेश", ["roll", "metre", "ft", "sq m"]],
  "expanded-metal-mesh": ["Expanded Metal Mesh", "एक्सपैंडेड मेटल मेश", ["roll", "metre", "ft", "sq m"]],
  "mosquito-net": ["Mosquito Net", "मच्छरदानी जाली (मॉस्किटो नेट)", ["roll", "metre", "ft", "sq m"]],
  "ss-fine-mesh": ["SS Fine Mesh", "एसएस फाइन मेश", ["roll", "metre", "ft", "sq m"]],
  "chicken-net": ["GI Chicken Mesh (Poultry Mesh)", "जीआई चिकन मेश (पोल्ट्री जाली)", ["roll", "metre", "ft", "sq m"]],
  "plastic-hexagonal-poultry-mesh": ["Plastic Hexa Mesh", "प्लास्टिक हेक्सा मेश", ["roll", "metre", "ft", "sq m"]],
  "square-mesh": ["Plastic Square Mesh", "प्लास्टिक स्क्वायर मेश", ["roll", "metre", "ft", "sq m"]],
  "gi-weldmesh": ["GI Weldmesh", "जीआई वेल्डमेश", ["roll", "metre", "ft", "sq m"]],
  "ms-weldmesh": ["MS Weldmesh", "एमएस वेल्डमेश", ["roll", "metre", "ft", "sq m"]],
  "pvc-coated-weldmesh": ["PVC Coated Weldmesh", "पीवीसी कोटेड वेल्डमेश", ["roll", "metre", "ft", "sq m"]],
  "gi-perforated-sheet": ["GI Perforated Sheet", "जीआई परफोरेटेड शीट", ["sheet", "kg"]],
  "ms-perforated-sheet": ["MS Perforated Sheet", "एमएस परफोरेटेड शीट", ["sheet", "kg"]],
  "gi-wire": ["GI Wire", "जीआई तार", ["kg", "coil"]],
  "binding-wire": ["Binding Wire", "बाइंडिंग तार (काला तार)", ["kg", "coil"]],
  "jhatka-machine-fencing-wire": ["Jhatka Wire", "झटका तार", ["kg", "coil"]],
  "clutch-wire": ["Clutch Wire", "क्लच तार", ["kg", "coil"]],
  "ms-wire-rope": ["MS Wire Rope", "एमएस वायर रोप", ["metre", "kg", "coil"]],
  "ss-wire-rope": ["SS Wire Rope", "एसएस वायर रोप", ["metre", "kg", "coil"]],
  "gi-wire-rope": ["GI Wire Rope", "जीआई वायर रोप", ["metre", "kg", "coil"]],
  "wire-rope-clamp": ["Wire Rope Clamp", "वायर रोप क्लैंप", ["piece"]],
  "concertina-wire": ["Concertina Wire", "कंसर्टिना तार", ["metre", "kg", "coil"]],
  "sr-crowbar": ["Crowbar", "सब्बल (क्रोबार)", ["piece"]],
  "sr-sledge-hammer": ["Sledge Hammer", "घन (स्लेज हैमर)", ["piece"]],
  "sr-hoe-faurdha": ["Shovel (Faurdha)", "फावड़ा (फौड़ा)", ["piece"]],
  "shovel-d-handle": ["Shovel with D Handle", "बेलचा (D हैंडल)", ["piece"]],
  "sr-pickaxe-geti": ["Pickaxe (Geti)", "गेंती", ["piece"]],
  "santing-shikanja": ["Shikanja", "शिकंजा", ["piece"]],
  "concrete-cover-block": ["Concrete Cover Blocks", "कंक्रीट कवर ब्लॉक", ["piece"]],
  "welding-rods": ["Welding Rods", "वेल्डिंग रॉड", ["kg", "piece"]],
  sponge: ["Construction Sponge", "कंस्ट्रक्शन स्पंज", ["piece"]],
  "cutting-discs-grinding-wheels": ["Cutting Disc & Grinding Wheels", "कटिंग डिस्क और ग्राइंडिंग व्हील", ["piece"]],
  "sr-hoe-faurdha-with-handle": ["Shovel (Faurdha) with Handle", "फौड़ा (दस्ते सहित)", ["piece"]],
  "fasteners-nails": ["Wire Nails (1\" to 6\")", "तार की कील (1\" से 6\")", ["kg", "packet"]],
  "roofing-nail": ["Roofing Nails (1.5\" to 6\")", "छत की कील (1.5\" से 6\")", ["kg", "packet"]],
  "pigeon-nets": ["Pigeon Net", "कबूतर जाली (पिजन नेट)", ["metre", "ft", "sq m", "piece"]],
  "pigeon-spikes": ["Pigeon Spikes / Bird Spikes", "कबूतर स्पाइक / बर्ड स्पाइक", ["metre", "ft", "sq m", "piece"]],
  "safety-net": ["Safety Net", "सेफ्टी नेट", ["metre", "ft", "sq m", "piece"]],
};

export const productName = (slug: string, lang: "en" | "hi"): string => productNames[slug]?.[lang === "hi" ? 1 : 0] ?? slug;
export const productUnits = (slug: string): QtyUnit[] => productNames[slug]?.[2] ?? ["kg", "piece"];
