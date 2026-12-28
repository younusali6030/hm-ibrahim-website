import type { EnquiryBrand, SpecKey } from "../lib/enquiry";

/**
 * Which choices go together (TASK-048). Used by the product card, the saved list, the messages and the server, through
 * lib/specRules.ts, so a pair that nobody makes cannot be asked for anywhere.
 *
 * - Only what our own pages or a maker's list says. Where nothing is known, there is no rule and every choice stays.
 * - "Not sure" and whatever a customer writes in their own words are never refused.
 * - A rule looks at earlier questions and limits later ones, never the other way round: an earlier answer can always
 *   be changed, and the later answers that no longer fit are cleared. Values are written as in the English message.
 */
export type SpecRule = {
  /** "none": no brand chosen yet. Left out: every brand. */
  brand?: (EnquiryBrand | "none")[];
  when?: Partial<Record<SpecKey, string[]>>;
  only?: Partial<Record<SpecKey, string[]>>;
  hide?: SpecKey[];
};

const own: SpecRule["brand"] = ["none", "cm", "border"];
const tata: SpecRule["brand"] = ["tata"];
const by = (from: SpecKey, to: SpecKey, map: [string[], string[]][]): SpecRule[] => map.map(([a, b]) => ({ when: { [from]: a }, only: { [to]: b } }));

const panel: SpecRule = { when: { form: ["Panel"] }, only: { height: ["4 ft"] }, hide: ["bundle"] };
const roll: SpecRule = { when: { form: ["Roll"] }, only: { height: ["3 ft", "4 ft", "5 ft", "6 ft", "8 ft"] } };
const woven = by("opening", "wire", [[["15 x 15 mm"], ["1.2 mm"]], [["25 x 25 mm"], ["1.6 mm"]], [["50 x 50 mm"], ["2.5 mm"]]]);
/** "The hole should not be smaller than the thickness of the sheet." */
const punched = by("thickness", "hole", [
  [["0.5 mm", "1 mm"], ["1 mm", "2 mm", "3 mm", "4 mm", "5 mm", "6 mm", "8 mm", "10 mm"]],
  [["1.5 mm", "2 mm"], ["2 mm", "3 mm", "4 mm", "5 mm", "6 mm", "8 mm", "10 mm"]],
  [["2.5 mm", "3 mm"], ["3 mm", "4 mm", "5 mm", "6 mm", "8 mm", "10 mm"]],
]);

export const SPEC_RULES: Record<string, SpecRule[]> = {
  // IS 808 sections, as in the weight chart on the page. Every size listed has equal legs.
  "ms-angles": [
    ...by("size", "thickness", [
      [["20 x 20 mm"], ["3 mm", "4 mm"]],
      [["25 x 25 mm", "30 x 30 mm"], ["3 mm", "4 mm", "5 mm"]],
      [["40 x 40 mm", "50 x 50 mm"], ["3 mm", "4 mm", "5 mm", "6 mm"]],
      [["65 x 65 mm", "75 x 75 mm"], ["5 mm", "6 mm", "8 mm", "10 mm"]],
      [["100 x 100 mm"], ["6 mm", "8 mm", "10 mm"]],
    ]),
    { when: { size: ["20 x 20 mm", "25 x 25 mm", "30 x 30 mm", "40 x 40 mm", "50 x 50 mm", "65 x 65 mm", "75 x 75 mm", "100 x 100 mm"] }, only: { type: ["Equal angles"] } },
  ],
  // The 75 mm size is a joist, not an ISMB.
  "ms-i-beams-joists": by("size", "type", [[["75 mm"], ["Joists (ISJB)"]]]),
  // IS 1239: no Light class in these two in the chart on the page.
  "gi-pipes": by("size", "type", [[["125 mm (5 inches)", "150 mm (6 inches)"], ["Medium class", "Heavy class"]]]),
  // The NB sizes are for round pipe. A tube is asked for by its width and depth.
  "ms-pipes": [{ when: { shape: ["Square tube", "Rectangular tube"] }, only: { size: [] } }],
  // Grades each maker lists. SAIL: not known, so never refused.
  "tmt-bars": by("grade", "make", [
    [["Fe 500"], ["Moira", "SAIL", "Kamdhenu Nxt", "Any brand"]],
    [["Fe 550"], ["Tata Tiscon", "Moira", "SAIL", "Kamdhenu Nxt", "Any brand"]],
    [["Fe 500D"], ["Moira", "JSW Neosteel", "Jindal Panther", "SAIL", "Kamdhenu Nxt", "Any brand"]],
    [["Fe 550D"], ["Tata Tiscon", "Moira", "JSW Neosteel", "Jindal Panther", "SAIL", "Kamdhenu Nxt", "Goel TMT", "Any brand"]],
  ]),
  "chain-link-fencing": [
    { brand: own, only: { height: ["3 ft", "4 ft", "5 ft", "6 ft", "7 ft", "8 ft", "10 ft"], opening: ["1 inch", "1.5 inches", "2 inches", "2.5 inches", "3 inches", "4 inches"], wire: ["1.5 mm", "2 mm", "2.5 mm", "3 mm", "3.5 mm", "4 mm"] } },
    { brand: tata, only: { height: ["4 ft", "5 ft", "6 ft"], opening: ["2 x 2 inches", "3 x 3 inches", "4 x 4 inches"], wire: ["2.5 mm", "2.64 mm", "3.0 mm"] }, hide: ["finish"] },
    ...by("opening", "wire", [
      // Tata Wiron's own list: 2.64 mm is made in 2 and 3 inch only.
      [["4 x 4 inches"], ["2.5 mm", "3.0 mm"]],
      // 3.5 mm is not in the table by opening, so it is refused only where 3 mm is the thickest made.
      [["1 inch"], ["1.5 mm", "2 mm", "2.5 mm", "3 mm"]],
      [["1.5 inches", "2 inches"], ["2 mm", "2.5 mm", "3 mm", "3.5 mm", "4 mm"]],
      [["2.5 inches"], ["3 mm", "3.5 mm", "4 mm"]],
      [["3 inches", "4 inches"], ["2.5 mm", "3 mm", "3.5 mm", "4 mm"]],
    ]),
  ],
  "barbed-wire": [
    { brand: own, only: { gauge: ["12 x 12", "12 x 14", "13 x 13", "14 x 14"] } },
    { brand: tata, only: { gauge: ["2.5 x 2.5 mm", "2.5 x 2.0 mm", "2.0 x 2.0 mm"] }, hide: ["coil", "type", "points", "spacing"] },
  ],
  // A straight roll has a length and no coil diameter; a coil is the other way round.
  "rbt-wire": [
    { when: { form: ["Straight roll"] }, hide: ["coilDiameter"] },
    { when: { form: ["Coil"] }, hide: ["bundle"] },
    { when: { coilDiameter: ["450 mm", "600 mm"] }, hide: ["bundle"] },
  ],
  "fencing-insulators": by("type", "size", [
    [["Line insulator"], ["2 inch", "2.5 inch", "3 inch", "4 inch"]],
    [["Corner insulator"], ["2 inch", "3 inch"]],
  ]),
  "ms-wiremesh": woven,
  "gi-wiremesh": woven,
  "crimp-wiremesh": by("opening", "wire", [[["10 x 10 mm"], ["2 mm"]], [["12 x 12 mm"], ["2 mm", "3.0 mm"]], [["25 x 25 mm"], ["2.5 mm", "3.0 mm"]], [["50 x 50 mm"], ["3.0 mm"]]]),
  // Rolls are the 0.5 mm material only.
  "expanded-metal-mesh": by("thickness", "form", [[["1.0 mm", "1.5 mm"], ["Sheet"]]]),
  "gi-weldmesh": [
    ...by("opening", "wire", [
      [["12 x 12 mm"], ["2 mm"]],
      [["25 x 25 mm", "25 x 50 mm"], ["2 mm", "2.5 mm", "3 mm"]],
      [["40 x 40 mm"], ["2.5 mm", "3 mm"]],
      [["50 x 50 mm"], ["2 mm", "2.5 mm", "3 mm", "4 mm"]],
      [["75 x 75 mm", "100 x 100 mm"], ["2.5 mm", "3 mm", "4 mm"]],
      [["150 x 150 mm"], ["3 mm", "4 mm"]],
    ]),
    panel,
    roll,
  ],
  "ms-weldmesh": [
    ...by("opening", "wire", [
      [["25 x 25 mm", "25 x 50 mm"], ["2 mm", "2.5 mm", "3 mm"]],
      [["40 x 40 mm"], ["2.5 mm", "3 mm"]],
      [["50 x 50 mm"], ["2 mm", "2.5 mm", "3 mm", "4 mm"]],
      [["75 x 75 mm"], ["2.5 mm", "3 mm", "4 mm"]],
      [["100 x 100 mm", "150 x 150 mm"], ["3 mm", "4 mm", "5 mm", "6 mm"]],
    ]),
    panel,
    roll,
  ],
  "pvc-coated-weldmesh": by("opening", "height", [[["12 x 12 mm"], ["3 ft", "4 ft"]], [["25 x 25 mm"], ["3 ft", "4 ft", "5 ft"]], [["50 x 50 mm"], ["4 ft", "5 ft", "6 ft"]]]),
  "gi-perforated-sheet": punched,
  "ms-perforated-sheet": punched,
  "gi-wire": [
    { brand: own, only: { use: ["Binding", "Fencing", "General purpose", "Agricultural use"] }, hide: ["wire"] },
    { brand: tata, only: { use: ["Binding", "General purpose tying", "Light fencing"] }, hide: ["gauge", "pack", "finish"] },
  ],
  "binding-wire": [
    { brand: own, hide: ["size", "pack"] },
    { brand: tata, hide: ["gauge"] },
  ],
  // Tools: sizes that only one maker's list has are offered for that maker, or while the brand is open.
  "sr-crowbar": [
    { when: { make: ["Tata"] }, only: { length: ["33 inches", "4 ft", "5.5 ft"] } },
    { when: { make: ["SR"] }, only: { length: ["3 ft", "4 ft", "5 ft", "5.5 ft"], thickness: ["22 mm", "25 mm", "32 mm"] } },
  ],
  "sr-sledge-hammer": [
    // 5M, 10M and 15M are SR's marks; the kilos are Tata's list.
    { when: { make: ["Tata"] }, hide: ["size"] },
    { when: { make: ["SR"] }, hide: ["weight"] },
    { when: { size: ["5M", "10M", "15M"] }, hide: ["weight"] },
    { when: { make: ["Tata"], weight: ["1.36 kg", "1.81 kg", "2.72 kg"] }, only: { type: ["Double face"] } },
  ],
  "sr-hoe-faurdha": [{ when: { make: ["SR"] }, hide: ["weight"] }],
  "sr-pickaxe-geti": [
    { when: { make: ["Tata"] }, only: { weight: ["1.4 kg", "1.6 kg", "1.8 kg", "2.2 kg", "2.5 kg", "3 kg", "4 kg"] } },
    { when: { make: ["SR"] }, only: { weight: ["1.7 kg", "2.2 kg"] } },
    { when: { make: ["Tata"], weight: ["1.4 kg"] }, only: { type: ["Double point"] } },
    { when: { make: ["Tata"], weight: ["1.6 kg", "3 kg", "4 kg"] }, only: { type: ["Chisel and point"] } },
  ],
  // Our record for the SR shovel is the square blade.
  "shovel-d-handle": [{ when: { make: ["SR"] }, only: { shape: ["Square mouth"] } }],
  "cutting-discs-grinding-wheels": [
    // Yuri: the two 4 inch cutting discs. A grinding wheel is about 6 mm thick, so 1 and 1.2 mm are not asked.
    { when: { diameter: ["115 mm", "125 mm (5 inches)", "150 mm (6 inches)", "180 mm (7 inches)"] }, only: { make: ["Any brand"] } },
    { when: { make: ["Yuri"] }, only: { type: ["Cutting discs"] } },
    { when: { type: ["Grinding wheels"] }, hide: ["thickness"] },
  ],
};

/** Questions a customer can answer in their own words, where a rule would otherwise read the words as one of our sizes. */
export const OWN_WORDS: Record<string, SpecKey[]> = {
  "chain-link-fencing": ["height"],
  "barbed-wire": ["gauge"],
  "gi-wire": ["gauge", "wire"],
  "binding-wire": ["gauge", "size"],
  "ms-pipes": ["size"],
};

/**
 * Our own sizes that no "only" list above mentions, because they go with nothing that a rule limits. Without them a
 * refused size could not be told from the customer's own words. tests/specRules.test.mjs says when one is missing.
 */
export const LISTED: Record<string, Partial<Record<SpecKey, string[]>>> = {
  "ms-angles": { type: ["Unequal angles"] },
  "ms-i-beams-joists": { type: ["I-beams (ISMB)"] },
  "gi-pipes": { type: ["Light class"] },
  "ms-pipes": { size: ["15 mm", "20 mm", "25 mm", "32 mm", "40 mm", "50 mm", "65 mm", "80 mm", "100 mm", "125 mm", "150 mm", "200 mm", "250 mm", "300 mm"] },
  "expanded-metal-mesh": { form: ["Roll"] },
  "sr-crowbar": { thickness: ["29 mm"] },
  "sr-sledge-hammer": { type: ["Straight pein"] },
  "shovel-d-handle": { shape: ["Round mouth"] },
  "cutting-discs-grinding-wheels": { make: ["Yuri"], type: ["Grinding wheels", "Flexible discs"] },
};
