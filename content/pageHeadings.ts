/**
 * The large heading (H1) of a page, where the plain name is not enough: it would repeat another page's heading, or
 * leave out what buyers search for. Every page not listed keeps its name from content/products.ts.
 *
 * Categories compare the range; the /indore/* page on the same goods sells it locally and has its own h1 in
 * content/indorePages.ts and content/hi/indore.ts. tests/seo.test.mjs keeps the two apart.
 */
type Bi = { en: string; hi: string };

export const categoryHeadings: Record<string, Bi> = {
  "fencing-material": {
    en: "Compare Chain Link, Barbed Wire and Fencing Materials",
    hi: "चेन लिंक, कांटेदार तार और फेंसिंग सामग्री की तुलना",
  },
  "perforated-sheets": { en: "Compare MS and GI Perforated Sheets", hi: "एमएस और जीआई परफोरेटेड शीट की तुलना" },
  nails: { en: "Wire Nails and Roofing Nails, 1 to 6 Inch", hi: "तार की कील और छत की कील, 1 से 6 इंच" },
};

export const productHeadings: Record<string, Bi> = {
  "pigeon-nets": { en: "Pigeon net, 50 mm mesh, 3 to 20 ft wide", hi: "कबूतर जाली, 50 mm खाना, 3 से 20 फीट चौड़ी" },
  "binding-wire": { en: "Binding wire (kala taar), 16 to 18 SWG", hi: "बाइंडिंग तार (काला तार), 16 से 18 SWG" },
  "sr-crowbar": { en: "SR crowbar (sabbal)", hi: "एसआर सब्बल (क्रोबार)" },
};
