/**
 * The name used at the counter, shown under the catalogue name so a buyer knows it is the right item.
 * Every name here is already a confirmed alias in content/productAliases.ts (tests/askChoices.test.mjs checks it).
 */
export const localNames: Record<string, { en: string; hi: string }> = {
  "tmt-bars": { en: "Sariya", hi: "सरिया" },
  "ms-angles": { en: "Angle iron", hi: "एंगल" },
  "ms-round-bars": { en: "Round rod", hi: "गोल सरिया" },
  "binding-wire": { en: "Kala taar", hi: "काला तार" },
  "barbed-wire": { en: "Kata taar", hi: "कांटेदार तार" },
  "concertina-wire": { en: "Razor wire", hi: "रेज़र तार" },
  "rbt-wire": { en: "Blade taar", hi: "ब्लेड तार" },
  "jhatka-dori": { en: "Jhatka rassi", hi: "झटका रस्सी" },
  "fencing-insulators": { en: "Jhatka insulator", hi: "झटका इंसुलेटर" },
  "concrete-fencing-poles": { en: "Cement pole", hi: "सीमेंट पोल" },
  "gi-wire": { en: "GI taar", hi: "जीआई तार" },
  "jhatka-machine-fencing-wire": { en: "Jhatka taar", hi: "झटका तार" },
  "chain-link-fencing": { en: "Fencing jali", hi: "फेंसिंग जाली" },
  "mosquito-net": { en: "Machhar jali", hi: "मच्छर जाली" },
  "ss-fine-mesh": { en: "SS jali", hi: "एसएस जाली" },
  "chicken-net": { en: "Murga jali", hi: "मुर्गा जाली" },
  "plastic-hexagonal-poultry-mesh": { en: "Plastic jali", hi: "हेक्सा मेश" },
  "expanded-metal-mesh": { en: "Diamond jali", hi: "एक्सपैंडेड जाली" },
  "gi-weldmesh": { en: "Welded jali", hi: "वेल्डमेश जाली" },
  "ms-weldmesh": { en: "Welded jali", hi: "वेल्डमेश जाली" },
  "pvc-coated-weldmesh": { en: "PVC jali", hi: "वेल्डमेश जाली" },
  "gi-perforated-sheet": { en: "Chaddar jali", hi: "चादर जाली" },
  "ms-perforated-sheet": { en: "Chaddar jali", hi: "चादर जाली" },
  "pigeon-nets": { en: "Kabootar jali", hi: "कबूतर जाली" },
  "pigeon-spikes": { en: "Kabootar spikes", hi: "कबूतर स्पाइक" },
  "fasteners-nails": { en: "Kheel", hi: "कील" },
  "roofing-nail": { en: "Roof nail", hi: "छत की कील" },
  "sr-hoe-faurdha": { en: "Phawda", hi: "फावड़ा" },
  "sr-hoe-faurdha-with-handle": { en: "Phawda", hi: "फावड़ा" },
  "sr-pickaxe-geti": { en: "Gaiti", hi: "गेंती" },
  "sr-crowbar": { en: "Sabbal", hi: "सब्बल" },
  "sr-sledge-hammer": { en: "Ghan", hi: "घन" },
  "santing-shikanja": { en: "Shuttering clamp", hi: "शिकंजा" },
};

/** "Sariya, सरिया" in English, "सरिया" in Hindi. Null when there is none, or the product name already says it. */
export function localNameFor(slug: string, name: string, lang: "en" | "hi"): string | null {
  const n = localNames[slug];
  if (!n) return null;
  if (lang === "hi") return name.includes(n.hi) ? null : n.hi;
  return name.toLowerCase().includes(n.en.toLowerCase()) ? n.hi : `${n.en}, ${n.hi}`;
}
