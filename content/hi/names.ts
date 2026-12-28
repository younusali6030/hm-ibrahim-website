/** Small, client-safe Hindi names (no dictionary import), for components that run in the browser bundle. */
export const catNameHi: Record<string, string> = {
  "structural-items": "स्ट्रक्चरल आइटम",
  "fencing-material": "फेंसिंग सामग्री",
  wiremesh: "वायर मेश (जाली)",
  "welded-mesh": "वेल्डेड मेश",
  "perforated-sheets": "परफोरेटेड शीट",
  wires: "तार और वायर रोप",
  "construction-tools": "निर्माण के औज़ार",
  nails: "कील",
  "safety-nets-equipments": "सेफ्टी नेट और सुरक्षा सामग्री",
};

/** The product ranges in catalogue order, for the footer and the not-found page (tests/relatedProducts.test.mjs compares them). */
export const categoryNames: [slug: string, name: string][] = [
  ["structural-items", "Structural Items"],
  ["fencing-material", "Fencing Material"],
  ["wiremesh", "Wiremesh"],
  ["welded-mesh", "Welded Mesh"],
  ["perforated-sheets", "Perforated Sheets"],
  ["wires", "Wires"],
  ["construction-tools", "Construction Tools"],
  ["nails", "Nails"],
  ["safety-nets-equipments", "Safety Nets & Equipment"],
];
