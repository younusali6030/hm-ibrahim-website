import type { SpecKey } from "../lib/enquiry";

/**
 * What a customer can be asked about each product before the message is written. The main sizes come from the product's
 * own `sizes` list (lib/askChoices.ts); this file says what those sizes measure and what else is worth choosing.
 *
 * Only offer what content/products.ts says the shop keeps: tests/enquiry.test.mjs compares every option with the
 * product's own record. To add an option, add it to the product first.
 */
export type SpecChoice = {
  k: SpecKey;
  options: string[];
  /** Tata Wiron has its own list for this. null: not asked once Tata Wiron is chosen. */
  tata?: string[] | null;
};

/** What the numbers in the product's size list measure, when "size" alone would leave the shop guessing. */
export const SIZE_MEANS: Record<string, SpecKey> = {
  "bright-bars": "diameter",
  "tmt-bars": "diameter",
  "ms-round-bars": "diameter",
  "frp-bars": "diameter",
  "fiber-mesh": "width",
  "concrete-cover-block": "cover",
  "welding-rods": "diameter",
  "cutting-discs-grinding-wheels": "diameter",
  "fasteners-nails": "length",
  "roofing-nail": "length",
  // The Tata Wiron list is in mm, the shop's own in SWG.
  "gi-wire": "wire",
};

const LENGTHS: SpecChoice = { k: "length", options: ["6 m", "12 m"] };
const ROLL_OR_PANEL: SpecChoice = { k: "form", options: ["Roll", "Panel"] };
const PLASTIC_COLOURS: SpecChoice = { k: "colour", options: ["Blue", "White", "Green", "Black", "Orange"] };
const ROPE: SpecChoice[] = [{ k: "diameter", options: ["2 mm", "3 mm", "4 mm", "5 mm", "6 mm", "8 mm", "10 mm", "12 mm", "16 mm", "20 mm"] }];
const NAIL: SpecChoice[] = [{ k: "material", options: ["Mild steel", "Galvanised"] }];
const WELDMESH: SpecChoice[] = [{ k: "wire", options: ["2.5 mm", "3 mm"] }, ROLL_OR_PANEL];
const HOLES: SpecChoice[] = [
  { k: "thickness", options: ["0.5 mm", "1 mm", "1.5 mm", "2 mm", "2.5 mm", "3 mm"] },
  { k: "hole", options: ["2 mm", "3 mm", "5 mm", "6 mm"] },
];

/** The two questions on the card, first one first, where the size list alone would ask the wrong thing. The rest follow under "More details". */
export const CARD_FIRST: Record<string, SpecKey[]> = {
  "chain-link-fencing": ["height", "opening"],
  "barbed-wire": ["gauge", "coil"],
  "rbt-wire": ["form", "type"],
  "gi-weldmesh": ["opening", "wire"],
  "ms-weldmesh": ["opening", "wire"],
  "tmt-bars": ["diameter", "grade"],
  "sr-sledge-hammer": ["make", "size", "weight"],
  // The listed sizes are for round pipe only, so the shape comes first.
  "ms-pipes": ["shape", "size"],
  "cutting-discs-grinding-wheels": ["diameter", "make"],
};

/** The question on the card that also takes the customer's own words, where it is not the first one. */
export const CARD_OWN: Record<string, SpecKey> = { "ms-pipes": "size" };

export const enquirySpecs: Record<string, SpecChoice[]> = {
  "ms-angles": [{ k: "thickness", options: ["3 mm", "4 mm", "5 mm", "6 mm", "8 mm", "10 mm"] }, LENGTHS, { k: "type", options: ["Equal angles", "Unequal angles"] }],
  "ms-flats": [LENGTHS, { k: "finish", options: ["Black", "Bright"] }],
  "bright-bars": [{ k: "type", options: ["Round bright bars", "Flat bright bars", "Square bright bars"] }],
  "tmt-bars": [{ k: "grade", options: ["Fe 500", "Fe 550", "Fe 500D"] }],
  "ms-round-bars": [LENGTHS, { k: "finish", options: ["Black", "Bright"] }],
  "ms-channels": [LENGTHS, { k: "type", options: ["Equal flange", "Unequal flange"] }],
  "ms-i-beams-joists": [{ k: "type", options: ["I-beams (ISMB)", "Joists (ISJB)"] }, LENGTHS],
  "gi-pipes": [{ k: "type", options: ["Light class", "Medium class", "Heavy class"] }],
  "ms-pipes": [{ k: "type", options: ["Black MS pipes", "Galvanised MS pipes"] }, { k: "shape", options: ["Round pipe", "Square tube", "Rectangular tube"] }],
  "ms-holepass": [],
  "frp-bars": [],
  "fiber-mesh": [],
  "chain-link-fencing": [
    { k: "wire", options: ["1.5 mm", "2 mm", "2.5 mm", "3 mm", "3.5 mm", "4 mm"], tata: ["2.5 mm", "2.64 mm", "3.0 mm"] },
    { k: "finish", options: ["GI", "PVC coated"], tata: null },
    { k: "bundle", options: ["15 m"], tata: ["15 m", "30 m"] },
  ],
  "barbed-wire": [
    { k: "gauge", options: ["12 x 14", "14 x 14"], tata: null },
    { k: "type", options: ["Single strand", "Double strand"], tata: null },
    { k: "points", options: ["2-point", "4-point"], tata: null },
  ],
  "ms-wiremesh": [{ k: "wire", options: ["1.2 mm", "1.6 mm", "2.5 mm"] }, ROLL_OR_PANEL],
  "gi-wiremesh": [{ k: "wire", options: ["1.2 mm", "1.6 mm", "2.5 mm"] }],
  "aluminium-wiremesh": [{ k: "width", options: ["3 ft", "4 ft"] }],
  "crimp-wiremesh": [{ k: "material", options: ["Mild steel", "Galvanised iron"] }, { k: "wire", options: ["2.5 mm", "3.0 mm"] }],
  "expanded-metal-mesh": [
    { k: "pitch", options: ["10 x 20 mm", "20 x 40 mm"] },
    { k: "thickness", options: ["0.5 mm", "1.0 mm", "1.5 mm"] },
    { k: "finish", options: ["Plain", "Painted", "Galvanised"] },
    { k: "form", options: ["Sheet", "Roll"] },
  ],
  "mosquito-net": [{ k: "material", options: ["Fibreglass", "Aluminium", "Galvanised iron", "Stainless steel"] }, { k: "width", options: ["3 ft", "4 ft"] }],
  "ss-fine-mesh": [{ k: "count", options: ["20 per inch", "40 per inch", "60 per inch"] }],
  "chicken-net": [],
  "plastic-hexagonal-poultry-mesh": [PLASTIC_COLOURS],
  "square-mesh": [PLASTIC_COLOURS],
  "gi-weldmesh": WELDMESH,
  "ms-weldmesh": WELDMESH,
  "pvc-coated-weldmesh": [],
  "gi-perforated-sheet": [{ k: "pattern", options: ["Round holes", "Square holes", "Slot holes", "Hexagonal"] }, ...HOLES],
  "ms-perforated-sheet": [{ k: "pattern", options: ["Round holes", "Square holes", "Slot holes"] }, ...HOLES],
  "gi-wire": [
    { k: "pack", options: ["5 kg", "10 kg", "25 kg"], tata: null },
    { k: "use", options: ["Binding", "Fencing", "General purpose", "Agricultural use"], tata: ["Binding", "General purpose tying", "Light fencing"] },
  ],
  "binding-wire": [],
  "jhatka-machine-fencing-wire": [{ k: "use", options: ["Farm fencing", "Boundary wire", "Jhatka machine use"] }],
  "clutch-wire": [{ k: "type", options: ["Clutch cable wire", "Control wire spools"] }],
  "ms-wire-rope": ROPE,
  "ss-wire-rope": ROPE,
  "gi-wire-rope": ROPE,
  "wire-rope-clamp": [],
  "concertina-wire": [{ k: "coilDiameter", options: ["450 mm", "600 mm"] }, { k: "type", options: ["Single coil", "Double coil"] }],
  // The choices of these four are the standard trade sizes in content/marketSizes.ts.
  "rbt-wire": [],
  "jhatka-dori": [],
  "fencing-insulators": [],
  "concrete-fencing-poles": [],
  "sr-crowbar": [{ k: "make", options: ["SR", "Tata"] }],
  "sr-sledge-hammer": [{ k: "make", options: ["SR", "Tata"] }],
  "sr-hoe-faurdha": [{ k: "make", options: ["SR", "Tata"] }],
  "shovel-d-handle": [{ k: "make", options: ["Tata", "SR"] }],
  "sr-pickaxe-geti": [{ k: "make", options: ["SR", "Tata"] }],
  "santing-shikanja": [{ k: "length", options: ["600 mm", "900 mm"] }],
  "concrete-cover-block": [],
  "welding-rods": [{ k: "grade", options: ["E6013", "E7018", "E7024", "E6010"] }, { k: "pack", options: ["1 kg", "5 kg"] }],
  sponge: [{ k: "size", options: ["Small", "Medium", "Large"] }, { k: "density", options: ["Soft", "Medium", "Firm"] }],
  "cutting-discs-grinding-wheels": [{ k: "type", options: ["Cutting discs", "Grinding wheels", "Flexible discs"] }],
  "sr-hoe-faurdha-with-handle": [{ k: "colour", options: ["Green", "Black"] }],
  "fasteners-nails": NAIL,
  "roofing-nail": NAIL,
  "pigeon-nets": [{ k: "material", options: ["Nylon", "HDPE"] }],
  "pigeon-spikes": [{ k: "material", options: ["Plastic", "Stainless steel"] }],
  "safety-net": [{ k: "material", options: ["Nylon", "Polyethylene"] }],
};

/** Options the catalogue dictionary has no Hindi for. */
export const OPTION_HI: Record<string, string> = {
  "Chisel and point": "एक सिरा चपटा, एक नुकीला",
  "Double point": "दोनों सिरे नुकीले",
  "Double face": "दोनों तरफ़ चपटा",
  "Straight pein": "एक तरफ़ धार वाला",
  "Square mouth": "चौकोर मुँह",
  "Round mouth": "गोल मुँह",
  "Steel handle": "स्टील का हैंडल",
  "Wooden handle": "लकड़ी का हैंडल",
  "5 kg bundle": "5 किलो का बंडल",
  "30 kg pack": "30 किलो का पैक",
  Yuri: "यूरी",
  Black: "काला",
  Bright: "ब्राइट",
  Green: "हरा",
  Blue: "नीला",
  White: "सफ़ेद",
  Orange: "नारंगी",
  Plain: "सादा",
  Painted: "पेंट किया हुआ",
  Galvanised: "गैल्वनाइज़्ड",
  GI: "जीआई",
  "PVC coated": "पीवीसी कोटेड",
  Roll: "रोल",
  Panel: "पैनल",
  Sheet: "शीट",
  "Round pipe": "गोल पाइप",
  "Square tube": "चौकोर पाइप",
  "Rectangular tube": "आयताकार पाइप",
  "Light class": "लाइट क्लास",
  "Medium class": "मीडियम क्लास",
  "Heavy class": "हैवी क्लास",
  "I-beams (ISMB)": "आई-बीम (ISMB)",
  "Joists (ISJB)": "जॉइस्ट (ISJB)",
  "Slot holes": "लंबे छेद",
  "Single coil": "सिंगल कॉइल",
  "Double coil": "डबल कॉइल",
  "2-point": "2 पॉइंट",
  "4-point": "4 पॉइंट",
  "20 per inch": "20 प्रति इंच",
  "40 per inch": "40 प्रति इंच",
  "60 per inch": "60 प्रति इंच",
  Small: "छोटा",
  Medium: "मीडियम",
  Large: "बड़ा",
  Soft: "नरम",
  Firm: "सख़्त",
  Tata: "टाटा",
  SR: "एसआर",
  "Any brand": "कोई भी ब्रांड",
  Red: "लाल",
  Coil: "कॉइल",
  "Straight roll": "सीधा रोल",
  "With steel strands": "स्टील के तार वाली",
  "Plain plastic": "सादी प्लास्टिक",
  "Line insulator": "लाइन इंसुलेटर",
  "Corner insulator": "कॉर्नर इंसुलेटर",
  "2 inch": "2 इंच",
  "2.5 inch": "2.5 इंच",
  "3 inch": "3 इंच",
  "4 inch": "4 इंच",
  "50 pieces": "50 पीस",
  "100 pieces": "100 पीस",
  "Barbed wire": "कांटेदार तार",
  "Chain link": "चेन लिंक",
  "Jhatka fence": "झटका फेंस",
  "Light coating": "हल्की कोटिंग",
  "Medium coating": "मध्यम कोटिंग",
  "Heavy coating": "भारी कोटिंग",
  "Short blade": "छोटा ब्लेड",
  "Long blade": "लंबा ब्लेड",
  "Tata Tiscon": "टाटा टिस्कॉन",
  Moira: "मोयरा",
  "JSW Neosteel": "जेएसडब्ल्यू नियोस्टील",
  "Jindal Panther": "जिंदल पैंथर",
  SAIL: "सेल",
  "Kamdhenu Nxt": "कामधेनु नेक्स्ट",
  "Goel TMT": "गोयल टीएमटी",
  "45 GSM": "45 जीएसएम",
  "80 GSM": "80 जीएसएम",
  "120 GSM": "120 जीएसएम",
  "145 GSM": "145 जीएसएम",
  "160 GSM": "160 जीएसएम",
};
