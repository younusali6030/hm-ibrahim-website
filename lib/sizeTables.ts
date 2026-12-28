/**
 * Size tables on the product pages: what a metre, a length, a coil, a roll or a sheet weighs, how far it goes, and
 * what that comes to at the approximate rate shown on the same page.
 *
 * Weights come from a named Indian Standard, or from plain arithmetic on the sizes in content/products.ts (steel:
 * d² ÷ 162 kg per metre for a round, width x thickness x 0.00785 for a flat, thickness x 7.85 per sq m for a sheet).
 * A cost is only ever quantity x a rate that lib/prices.ts still shows, and only while that rate is in the same unit; when
 * the rate runs out, or the owner's sheet removes it or changes its unit, the cost column goes away by itself. The tables
 * are worked out on every call, never once at the top of a file, so they follow the calendar.
 *
 * No cost for GI pipe, woven, crimped or welded mesh: their per-metre and per-sq-m rates do not match the steel
 * in them, so the shop has to check those first (docs/seo/seo-geo-plan-2026-12-24.md).
 * Sources: docs/seo/spec-reference-sources.md. Guarded by tests/sizeTables.test.mjs.
 */
import { formatDay, marketRate, priceRows, RATE_FOR } from "./prices.ts";

export type Bi = { en: string; hi: string };
export type SizeGrid = { caption?: Bi; head: Bi[]; rows: (string | Bi)[][] };
export type SizeTable = {
  title: Bi;
  /** The answer in a sentence or two, before the table. */
  lead: Bi;
  /** One worked cost, for the answer to "What is the rate of ...", where it follows the rate itself. */
  example?: Bi;
  grids: SizeGrid[];
  note: Bi;
};

type Unit = "kg" | "metre" | "sq m" | "piece";
type Rate = { low: number; high: number; unit: Unit };

const b = (en: string, hi: string): Bi => ({ en, hi });

/** The rate of a product in one unit; `note` picks the row when an item has two, such as plastic and SS spikes. */
function rateOf(slug: string, unit: Unit, note?: string): Rate | null {
  const rows = priceRows(slug).filter((r) => !note || r.note === note);
  const [r] = rows;
  return rows.length === 1 && r.unit === unit ? { low: r.low, high: r.high, unit } : null;
}

const n = (x: number) => x.toLocaleString("en-IN");
/** Rounded the way a price is said at a counter. */
const tidy = (x: number) => (x >= 10000 ? Math.round(x / 100) * 100 : x >= 1000 ? Math.round(x / 10) * 10 : x >= 100 ? Math.round(x / 5) * 5 : x >= 20 ? Math.round(x) : Math.round(x * 2) / 2);
/** "₹1,400–1,670" for a quantity at a rate. */
export function costOf(r: { low: number; high: number }, quantity: number): string {
  const [low, high] = [tidy(r.low * quantity), tidy(r.high * quantity)];
  return low === high ? `₹${n(low)}` : `₹${n(low)}–${n(high)}`;
}
const UNIT_HI: Record<Unit, string> = { kg: "किलो", metre: "मीटर", "sq m": "वर्ग मीटर", piece: "पीस" };

/** Each rate of a product as it is written: "₹150–350" and "per metre (SS)", with the day it was checked when it has one. Empty when there is no figure to show. */
export function rateLines(slug: string): { amount: string; unit: Bi }[] {
  const rows = priceRows(slug).filter((r) => r.unit in UNIT_HI);
  return rows.map((r) => {
    const kind = rows.length > 1 && r.note ? ` (${r.note})` : "";
    const [en, hi] = r.checked ? [` (checked ${formatDay(r.checked, false)})`, ` (${formatDay(r.checked, true)} को देखा)`] : ["", ""];
    return {
      amount: r.low === r.high ? `₹${n(r.low)}` : `₹${n(r.low)}–${n(r.high)}`,
      unit: b(`per ${r.unit}${kind}${en}`, `प्रति ${UNIT_HI[r.unit as Unit]}${kind.replace("plastic", "प्लास्टिक").replace("SS", "एसएस")}${hi}`),
    };
  });
}

/** The same as one phrase: "₹52–62 per kg". Null when there is no figure. */
export function ratePhrase(slug: string): Bi | null {
  const lines = rateLines(slug);
  if (!lines.length) return null;
  const only = RATE_FOR[slug];
  const tail = (i: 0 | 1) => (only ? ` (${only[i]})` : "");
  return b(lines.map((l) => `${l.amount} ${l.unit.en}`).join(" or ") + tail(0), lines.map((l) => `${l.amount} ${l.unit.hi}`).join(" या ") + tail(1));
}

/** Kilos as a buyer reads them: 0.889, 4.5, 27, 141. */
const kg = (x: number) => (x >= 100 ? n(Math.round(x)) : x.toFixed(1));
const perMetre = (x: number) => x.toFixed(x < 10 ? 3 : 2);
const round5 = (x: number) => Math.round(x / 5) * 5;
const up = (x: number) => Math.ceil(x - 1e-6);

/** kg per metre of a solid steel round of d mm. */
export const roundKg = (d: number) => (d * d) / 162;
export const flatKg = (w: number, t: number) => w * t * 0.00785;
/** kg per sq m of a square mesh: clear opening and wire in mm. */
export const meshKg = (opening: number, wire: number) => (2 * roundKg(wire) * 1000) / (opening + wire);
/** kg per sq m of chain link: two sets of wires at the mesh spacing, 5% more for the bends and the edges. */
export const chainLinkKg = (mesh: number, wire: number) => ((2 * roundKg(wire) * 1000) / mesh) * 1.05;
/** Part of a sheet that is holes, for round holes in a staggered pattern. */
export const openArea = (hole: number, pitch: number) => (0.9069 * hole * hole) / (pitch * pitch);
const SQ_FT = 10.764;
const FT = 0.3048;

const COST = b("Approx. cost", "लगभग लागत");
const COST_NOTE = b(
  "The cost is the quantity multiplied by the approximate rate on this page. It is a guide, not a quote.",
  "लागत यानी मात्रा गुणा इस पेज का अनुमानित रेट। यह अंदाज़ा है, कोटेशन नहीं।",
);
const plus = (a: Bi, r: Rate | null): Bi => (r ? b(`${a.en} ${COST_NOTE.en}`, `${a.hi} ${COST_NOTE.hi}`) : a);

/** Adds the cost column when there is a rate in the right unit. */
function costed(g: SizeGrid, r: Rate | null, quantities: number[], head: Bi = COST): SizeGrid {
  return r ? { ...g, head: [...g.head, head], rows: g.rows.map((row, i) => [...row, costOf(r, quantities[i])]) } : g;
}

const worked = (r: Rate | null, say: (r: Rate) => Bi): Bi | undefined => (r ? say(r) : undefined);

/* Rolled sections: IS 808:1989 ---------------------------------------------------------------------- */

/** Equal angles, kg per metre at 3, 4, 5, 6, 8 and 10 mm. */
export const ANGLE_KG: [string, (number | null)[]][] = [
  ["20 x 20", [0.9, 1.1, null, null, null, null]],
  ["25 x 25", [1.1, 1.4, 1.8, null, null, null]],
  ["30 x 30", [1.4, 1.8, 2.2, null, null, null]],
  ["40 x 40", [1.8, 2.4, 3.0, 3.5, null, null]],
  ["50 x 50", [2.3, 3.0, 3.8, 4.5, null, null]],
  ["65 x 65", [null, null, 4.9, 5.8, 7.7, 9.4]],
  ["75 x 75", [null, null, 5.7, 6.8, 8.9, 11.0]],
  ["100 x 100", [null, null, null, 9.2, 12.1, 14.9]],
];
/** Medium channels (ISMC): depth, flange, kg per metre. */
export const CHANNEL_KG = [[75, 40, 7.14], [100, 50, 9.56], [125, 65, 13.1], [150, 75, 16.8], [200, 75, 22.3], [250, 80, 30.6], [300, 90, 36.3]] as const;
/** Medium beams (ISMB). */
export const BEAM_KG = [[100, 50, 8.9], [125, 70, 13.3], [150, 75, 15.0], [200, 100, 24.2], [250, 125, 37.3], [300, 140, 46.0]] as const;

const SECTION_NOTE = b(
  "Weights are from IS 808:1989. A rolled length can come out a little lighter or heavier.",
  "वज़न IS 808:1989 से हैं। असली लंबाई थोड़ी हल्की या भारी निकल सकती है।",
);
const PER_M = b("kg per metre", "किलो प्रति मीटर");
const SIX_M = b("6 m length (kg)", "6 मीटर (किलो)");

function section(
  slug: string,
  title: Bi,
  sizeHead: Bi,
  sizes: readonly (readonly [number, number, number])[],
  pick: number,
  word: Bi,
  extraNote: Bi | null = null,
): SizeTable {
  const r = rateOf(slug, "kg");
  const [d, f, w] = sizes[pick];
  const note = extraNote ? b(`${SECTION_NOTE.en} ${extraNote.en}`, `${SECTION_NOTE.hi} ${extraNote.hi}`) : SECTION_NOTE;
  return {
    title,
    lead: b(
      `A ${d} x ${f} mm ${word.en} weighs ${w} kg per metre, so a 6 m length is about ${kg(w * 6)} kg.`,
      `${d} x ${f} mm ${word.hi} का वज़न ${w} किलो प्रति मीटर है, यानी 6 मीटर की लंबाई लगभग ${kg(w * 6)} किलो।`,
    ),
    example: r
      ? b(
          `At that rate, one 6 m length of ${d} x ${f} mm ${word.en} comes to about ${costOf(r, w * 6)}.`,
          `इस रेट पर ${d} x ${f} mm ${word.hi} की 6 मीटर की एक लंबाई लगभग ${costOf(r, w * 6)} की पड़ती है।`,
        )
      : undefined,
    grids: [
      costed({ head: [sizeHead, PER_M, SIX_M], rows: sizes.map(([a, c, x]) => [`${a} x ${c}`, Number.isInteger(x) ? x.toFixed(1) : String(x), kg(x * 6)]) }, r, sizes.map(([, , x]) => x * 6), b("Approx. cost of 6 m", "6 मीटर की लगभग लागत")),
    ],
    note: plus(note, r),
  };
}

/* Rounds -------------------------------------------------------------------------------------------- */

const ROUND_NOTE = b(
  "Weight per metre is the diameter in mm squared, divided by 162.",
  "प्रति मीटर वज़न = व्यास (mm) का वर्ग ÷ 162।",
);

function rounds(slug: string, title: Bi, sizes: number[], pick: number, word: Bi, twelve: boolean): SizeTable {
  const r = rateOf(slug, "kg");
  const w = roundKg(pick);
  return {
    title,
    lead: b(
      `A ${pick} mm ${word.en} weighs ${perMetre(w)} kg per metre, about ${kg(w * 6)} kg for a 6 m length.`,
      `${pick} mm ${word.hi} का वज़न ${perMetre(w)} किलो प्रति मीटर है, 6 मीटर की लंबाई लगभग ${kg(w * 6)} किलो।`,
    ),
    example: r
      ? b(
          `At that rate, a 6 m length of ${pick} mm ${word.en} comes to about ${costOf(r, w * 6)}.`,
          `इस रेट पर ${pick} mm ${word.hi} की 6 मीटर लंबाई लगभग ${costOf(r, w * 6)} की पड़ती है।`,
        )
      : undefined,
    grids: [
      costed(
        {
          head: [b("Diameter", "व्यास"), PER_M, SIX_M, ...(twelve ? [b("12 m length (kg)", "12 मीटर (किलो)")] : [])],
          rows: sizes.map((d) => [`${d} mm`, perMetre(roundKg(d)), kg(roundKg(d) * 6), ...(twelve ? [kg(roundKg(d) * 12)] : [])]),
        },
        r,
        sizes.map((d) => roundKg(d) * 6),
        b("Approx. cost of 6 m", "6 मीटर की लगभग लागत"),
      ),
    ],
    note: plus(ROUND_NOTE, r),
  };
}

/* Pipes: IS 1239 Part 1:2004, plain end, black and galvanised, kg per metre in Light, Medium, Heavy --- */

export const PIPE_KG: [number, string, number | null, number, number][] = [
  [15, "1/2", 0.947, 1.21, 1.44],
  [20, "3/4", 1.38, 1.56, 1.87],
  [25, "1", 1.98, 2.41, 2.93],
  [32, "1.25", 2.54, 3.1, 3.79],
  [40, "1.5", 3.23, 3.56, 4.37],
  [50, "2", 4.08, 5.03, 6.19],
  [65, "2.5", 5.71, 6.42, 7.93],
  [80, "3", 6.72, 8.36, 9.9],
  [100, "4", 9.75, 12.2, 14.5],
  [125, "5", null, 15.9, 17.9],
  [150, "6", null, 18.9, 21.3],
];
const NB = b("Size (NB)", "साइज़ (NB)");
const nb = (mm: number, inch: string) => b(`${mm} mm (${inch} in)`, `${mm} mm (${inch} इंच)`);

/* Wire: SWG in mm. The same table as lib/calculators.ts and the wire gauge guide -------------------- */

export const GAUGE_MM: [number, number][] = [[8, 4.06], [10, 3.25], [12, 2.64], [14, 2.03], [16, 1.63], [18, 1.22]];

/* Wire rope, 6x19, kg per 100 m with fibre core and with steel core: IS 3459:2004 to 6 mm, IS 2266:2002 from 8 mm */

export const ROPE_KG: [number, number, number][] = [
  [3, 3.11, 3.43],
  [4, 5.54, 6.09],
  [5, 8.65, 9.52],
  [6, 12.5, 13.7],
  [8, 22.1, 24.4],
  [10, 34.6, 38.1],
  [12, 49.8, 54.8],
  [16, 88.6, 97.4],
  [20, 138, 152],
];
/** IS 2361: at least three grips at each end up to 20 mm rope, about six rope diameters apart. */
export const GRIPS = 3;
export const gripSpacing = (rope: number) => rope * 6;

const DIA = b("Rope", "रोप");
const PER_100 = b("kg per 100 m", "किलो प्रति 100 मीटर");
const PER_METRE_COST = b("Approx. cost per metre", "लगभग लागत प्रति मीटर");
const ROPE_LOAD = b(
  "For a load, go by the maker's certified table for the exact rope, not by weight.",
  "लोड के लिए उसी रोप की निर्माता की प्रमाणित तालिका देखिए, वज़न नहीं।",
);

/* Barbed wire: IS 278:2009, grams per metre: line wire, barb wire, barb spacing, least, most ---------- */

export const BARBED_G: [number, number, number, number, number][] = [
  [2.5, 2.5, 75, 136, 155],
  [2.5, 2.5, 150, 108, 120],
  [2.5, 2.0, 75, 108, 125],
  [2.5, 2.0, 150, 89, 103],
  [2.24, 2.0, 75, 97, 106],
  [2.24, 2.0, 150, 78, 85],
];

const ACRE = 4046.86;
/** Boundary in metres of a square plot. */
export const squareBoundary = (acres: number) => 4 * Math.sqrt(acres * ACRE);

/* The tables ---------------------------------------------------------------------------------------- */

const tables: Record<string, () => SizeTable> = {
  "ms-angles": () => {
    const r = rateOf("ms-angles", "kg");
    const lengths: [string, number][] = [
      ["25 x 25 x 3", 1.1],
      ["25 x 25 x 5", 1.8],
      ["40 x 40 x 5", 3.0],
      ["50 x 50 x 5", 3.8],
      ["50 x 50 x 6", 4.5],
      ["65 x 65 x 6", 5.8],
      ["75 x 75 x 6", 6.8],
      ["75 x 75 x 8", 8.9],
      ["100 x 100 x 10", 14.9],
    ];
    return {
      title: b("MS angle weight chart", "एमएस एंगल वज़न चार्ट"),
      lead: b(
        "A 50 x 50 x 6 mm angle weighs 4.5 kg per metre, so a 6 m length is 27 kg.",
        "50 x 50 x 6 mm एंगल का वज़न 4.5 किलो प्रति मीटर है, यानी 6 मीटर की लंबाई 27 किलो।",
      ),
      example: r
        ? b(
            `At that rate, one 6 m length of 50 x 50 x 6 mm angle comes to about ${costOf(r, 27)}.`,
            `इस रेट पर 50 x 50 x 6 mm एंगल की 6 मीटर की एक लंबाई लगभग ${costOf(r, 27)} की पड़ती है।`,
          )
        : undefined,
      grids: [
        {
          caption: b("Kilos per metre, by thickness", "मोटाई के हिसाब से किलो प्रति मीटर"),
          head: [b("Size (mm)", "साइज़ (mm)"), ...["3 mm", "4 mm", "5 mm", "6 mm", "8 mm", "10 mm"].map((t) => b(t, t))],
          rows: ANGLE_KG.map(([size, w]) => [size, ...w.map((x) => (x === null ? "–" : x.toFixed(1)))]),
        },
        costed(
          {
            caption: b("One 6 m length of the usual sizes", "आम साइज़ की 6 मीटर की एक लंबाई"),
            head: [b("Size (mm)", "साइज़ (mm)"), b("Weight (kg)", "वज़न (किलो)")],
            rows: lengths.map(([size, w]) => [size, kg(w * 6)]),
          },
          r,
          lengths.map(([, w]) => w * 6),
        ),
      ],
      note: plus(SECTION_NOTE, r),
    };
  },

  "ms-flats": () => {
    const r = rateOf("ms-flats", "kg");
    const sizes: [number, number][] = [[12, 3], [20, 5], [25, 5], [30, 6], [40, 6], [50, 6], [75, 8], [100, 10], [150, 12]];
    const w = flatKg(50, 6);
    return {
      title: b("MS flat weight chart", "एमएस फ्लैट (पट्टी) वज़न चार्ट"),
      lead: b(
        `A 50 x 6 mm flat weighs ${perMetre(w)} kg per metre, about ${kg(w * 6)} kg for a 6 m length.`,
        `50 x 6 mm फ्लैट का वज़न ${perMetre(w)} किलो प्रति मीटर है, 6 मीटर की लंबाई लगभग ${kg(w * 6)} किलो।`,
      ),
      example: r
        ? b(
            `At that rate, a 6 m length of 50 x 6 mm flat comes to about ${costOf(r, w * 6)}.`,
            `इस रेट पर 50 x 6 mm फ्लैट की 6 मीटर लंबाई लगभग ${costOf(r, w * 6)} की पड़ती है।`,
          )
        : undefined,
      grids: [
        costed(
          {
            head: [b("Width x thickness", "चौड़ाई x मोटाई"), PER_M, SIX_M],
            rows: sizes.map(([a, t]) => [`${a} x ${t} mm`, perMetre(flatKg(a, t)), kg(flatKg(a, t) * 6)]),
          },
          r,
          sizes.map(([a, t]) => flatKg(a, t) * 6),
          b("Approx. cost of 6 m", "6 मीटर की लगभग लागत"),
        ),
      ],
      note: plus(b("Weight per metre is width x thickness (both in mm) x 0.00785.", "प्रति मीटर वज़न = चौड़ाई x मोटाई (दोनों mm में) x 0.00785।"), r),
    };
  },

  "bright-bars": () =>
    rounds("bright-bars", b("Bright bar weight chart", "ब्राइट बार वज़न चार्ट"), [8, 10, 12, 16, 20, 25, 32, 40], 25, b("bright bar", "ब्राइट बार"), false),

  "ms-round-bars": () =>
    rounds(
      "ms-round-bars",
      b("MS round bar weight chart", "एमएस गोल सरिया वज़न चार्ट"),
      [6, 8, 10, 12, 16, 20, 25, 32, 40, 50],
      16,
      b("round bar", "गोल सरिया"),
      true,
    ),

  "tmt-bars": () => {
    const sizes = [6, 8, 10, 12, 16, 20, 25, 32];
    const rods = (kilos: number, d: number) => Math.round(kilos / (roundKg(d) * 12));
    return {
      title: b("How many rods in a tonne", "एक टन में कितने सरिये"),
      lead: b(
        `One tonne is about ${rods(1000, 8)} rods of 8 mm, ${rods(1000, 12)} rods of 12 mm or ${rods(1000, 16)} rods of 16 mm, counting 12 m rods.`,
        `12 मीटर की छड़ के हिसाब से एक टन में 8 mm के लगभग ${rods(1000, 8)}, 12 mm के ${rods(1000, 12)} या 16 mm के ${rods(1000, 16)} सरिये आते हैं।`,
      ),
      example: worked(rateOf("tmt-bars", "kg"), (r) =>
        b(`At that rate, one 12 m rod of 12 mm comes to about ${costOf(r, roundKg(12) * 12)}.`, `इस रेट पर 12 mm की 12 मीटर की एक छड़ लगभग ${costOf(r, roundKg(12) * 12)} की पड़ती है।`),
      ),
      grids: [
        {
          head: [b("Size", "साइज़"), b("One 12 m rod (kg)", "12 मीटर की एक छड़ (किलो)"), b("In 100 kg", "100 किलो में"), b("In 500 kg", "500 किलो में"), b("In 1 tonne", "1 टन में")],
          rows: sizes.map((d) => [`${d} mm`, kg(roundKg(d) * 12), String(rods(100, d)), String(rods(500, d)), String(rods(1000, d))]),
        },
      ],
      note: b(
        "Counts are rounded. Bars are sold by weight, so the weighed quantity on the bill is the one that counts.",
        "गिनती गोल अंकों में है। सरिया वज़न से बिकता है, इसलिए बिल पर तौला हुआ वज़न ही माना जाता है।",
      ),
    };
  },

  "ms-channels": () =>
    section(
      "ms-channels",
      b("MS channel (ISMC) weight chart", "एमएस चैनल (ISMC) वज़न चार्ट"),
      b("Depth x flange (mm)", "ऊँचाई x फ्लैंज (mm)"),
      CHANNEL_KG,
      1,
      b("channel", "चैनल"),
      b("Lighter sections of the same depth (ISLC, ISJC) weigh less.", "उसी ऊँचाई के हल्के सेक्शन (ISLC, ISJC) का वज़न कम होता है।"),
    ),

  "ms-i-beams-joists": () =>
    section(
      "ms-i-beams-joists",
      b("MS I-beam (ISMB) weight chart", "एमएस आई-बीम (ISMB) वज़न चार्ट"),
      b("Depth x flange (mm)", "ऊँचाई x फ्लैंज (mm)"),
      BEAM_KG,
      3,
      b("beam", "बीम"),
      b(
        "Older charts print other weights for 100 and 200 mm, so ask which section you are being quoted. The 75 mm size is a lighter joist, not an ISMB.",
        "पुराने चार्ट में 100 और 200 mm के वज़न अलग छपे हैं, इसलिए पूछिए कि रेट किस सेक्शन का है। 75 mm हल्का जॉइस्ट है, ISMB नहीं।",
      ),
    ),

  "gi-pipes": () => ({
    title: b("GI pipe weight chart, by class", "जीआई पाइप वज़न चार्ट, क्लास के हिसाब से"),
    lead: b(
      "A 1 inch (25 mm) medium-class pipe weighs 2.41 kg per metre, about 14.5 kg for a 6 m length. The same pipe in heavy class is 2.93 kg per metre, so ask which class a rate is for.",
      "1 इंच (25 mm) का मीडियम क्लास पाइप 2.41 किलो प्रति मीटर होता है, 6 मीटर का लगभग 14.5 किलो। वही पाइप हेवी क्लास में 2.93 किलो प्रति मीटर है, इसलिए रेट पूछते समय क्लास ज़रूर पूछिए।",
    ),
    grids: [
      {
        caption: b("Kilos per metre", "किलो प्रति मीटर"),
        head: [NB, b("Light", "लाइट"), b("Medium", "मीडियम"), b("Heavy", "हेवी")],
        rows: PIPE_KG.map(([mm, inch, l, m, h]) => [nb(mm, inch), l === null ? "–" : l.toFixed(2), m.toFixed(2), h.toFixed(2)]),
      },
    ],
    note: b(
      "Weights are from IS 1239 Part 1:2004 for plain-end pipe. The zinc coat and a socket add a little.",
      "वज़न IS 1239 भाग 1:2004 से, बिना सॉकेट के पाइप का। जिंक की परत और सॉकेट से थोड़ा बढ़ता है।",
    ),
  }),

  "ms-pipes": () => {
    const r = rateOf("ms-pipes", "kg");
    return {
      title: b("MS pipe weight of a 6 m length", "एमएस पाइप: 6 मीटर का वज़न"),
      lead: b(
        "A 2 inch (50 mm) medium-class MS pipe weighs 5.03 kg per metre, about 30.2 kg for a 6 m length. Heavy class is 37.1 kg.",
        "2 इंच (50 mm) का मीडियम क्लास एमएस पाइप 5.03 किलो प्रति मीटर होता है, 6 मीटर का लगभग 30.2 किलो। हेवी क्लास 37.1 किलो होता है।",
      ),
      example: r
        ? b(
            `At that rate, a 6 m length of 50 mm medium pipe comes to about ${costOf(r, 5.03 * 6)}.`,
            `इस रेट पर 50 mm मीडियम पाइप की 6 मीटर लंबाई लगभग ${costOf(r, 5.03 * 6)} की पड़ती है।`,
          )
        : undefined,
      grids: [
        costed(
          {
            head: [NB, b("Medium, 6 m (kg)", "मीडियम, 6 मीटर (किलो)"), b("Heavy, 6 m (kg)", "हेवी, 6 मीटर (किलो)")],
            rows: PIPE_KG.map(([mm, inch, , m, h]) => [nb(mm, inch), kg(m * 6), kg(h * 6)]),
          },
          r,
          PIPE_KG.map(([, , , m]) => m * 6),
          b("Approx. cost, medium", "लगभग लागत, मीडियम"),
        ),
      ],
      note: plus(
        b(
          "Weights are from IS 1239 Part 1:2004. Pipes of 200 mm and above, square and rectangular tubes are weighed by their wall thickness: ask with the size.",
          "वज़न IS 1239 भाग 1:2004 से। 200 mm और उससे बड़े पाइप, चौकोर और आयताकार ट्यूब का वज़न दीवार की मोटाई से तय होता है: साइज़ बताकर पूछिए।",
        ),
        r,
      ),
    };
  },

  "frp-bars": () => {
    const r = rateOf("frp-bars", "kg");
    const rods: [number, number][] = [[4, 0.53], [5, 0.66], [6, 0.79]];
    return {
      title: b("FRP rod weight by length", "एफआरपी रॉड का वज़न, लंबाई के हिसाब से"),
      lead: b(
        "A 5 ft FRP rod weighs 660 g. Used as a fence post with 1 ft in the ground, it stands 4 ft high.",
        "5 फीट की एफआरपी रॉड 660 ग्राम की होती है। फेंस के पोस्ट में 1 फीट ज़मीन में गाड़ने पर 4 फीट ऊपर रहती है।",
      ),
      example: r
        ? b(`At that rate, one 5 ft rod comes to about ${costOf(r, 0.66)}.`, `इस रेट पर 5 फीट की एक रॉड लगभग ${costOf(r, 0.66)} की पड़ती है।`)
        : undefined,
      grids: [
        costed(
          {
            head: [b("Rod", "रॉड"), b("Weight", "वज़न"), b("100 rods (kg)", "100 रॉड (किलो)")],
            rows: rods.map(([ft, w]) => [b(`${ft} ft`, `${ft} फीट`), b(`${w * 1000} g`, `${w * 1000} ग्राम`), String(Math.round(w * 100))]),
          },
          r,
          rods.map(([, w]) => w),
          b("Approx. cost per rod", "एक रॉड की लगभग लागत"),
        ),
      ],
      note: plus(
        b(
          "These weights are for one rod diameter and model. Other diameters weigh more or less, confirmed with the rate.",
          "ये वज़न एक ही व्यास और मॉडल की रॉड के हैं। दूसरे व्यास का वज़न अलग होता है, जो रेट के साथ पक्का होता है।",
        ),
        r,
      ),
    };
  },

  "chain-link-fencing": () => {
    const r = rateOf("chain-link-fencing", "kg");
    const kinds: [number, number][] = [[25, 2], [50, 2], [50, 2.5], [50, 3], [50, 4], [75, 2.5], [75, 3], [100, 2.5], [100, 3], [100, 4]];
    const roll = 5 * FT * 15;
    const usual = chainLinkKg(50, 3);
    return {
      title: b("Chain link weight and cost per sq ft", "चेन लिंक जाली का वज़न और प्रति वर्ग फीट लागत"),
      lead: b(
        `Chain link is sold by weight, so the mesh and the wire decide what a square foot costs. A 2 inch mesh in 3 mm wire weighs about ${usual.toFixed(1)} kg per sq m; a 5 ft x 15 m roll of it is about ${Math.round(usual * roll)} kg.`,
        `चेन लिंक वज़न से बिकती है, इसलिए एक वर्ग फीट की लागत खाने और तार से तय होती है। 2 इंच का खाना और 3 mm तार वाली जाली लगभग ${usual.toFixed(1)} किलो प्रति वर्ग मीटर होती है; 5 फीट x 15 मीटर का रोल लगभग ${Math.round(usual * roll)} किलो।`,
      ),
      example: r
        ? b(
            `At that rate, 2 inch mesh in 3 mm wire comes to about ${costOf(r, usual / SQ_FT)} per sq ft.`,
            `इस रेट पर 2 इंच खाने और 3 mm तार की जाली लगभग ${costOf(r, usual / SQ_FT)} प्रति वर्ग फीट पड़ती है।`,
          )
        : undefined,
      grids: [
        costed(
          {
            head: [b("Mesh", "खाना"), b("Wire", "तार"), b("kg per sq m", "किलो प्रति वर्ग मीटर"), b("5 ft x 15 m roll (kg)", "5 फीट x 15 मीटर रोल (किलो)")],
            rows: kinds.map(([m, w]) => [b(`${m / 25} in`, `${m / 25} इंच`), `${w} mm`, chainLinkKg(m, w).toFixed(2), String(Math.round(chainLinkKg(m, w) * roll))]),
          },
          r,
          kinds.map(([m, w]) => chainLinkKg(m, w) / SQ_FT),
          b("Approx. cost per sq ft", "लगभग लागत प्रति वर्ग फीट"),
        ),
      ],
      note: plus(
        b(
          "Worked out from the mesh and the wire, with 5% for the bends and edges. PVC coating changes the weight. Rolls differ, so the roll is weighed at the counter.",
          "खाने और तार से निकाला हुआ हिसाब, मोड़ और किनारों का 5% जोड़कर। पीवीसी कोटिंग से वज़न बदलता है। हर रोल अलग होता है, इसलिए रोल काउंटर पर तौला जाता है।",
        ),
        r,
      ),
    };
  },

  "barbed-wire": () => {
    const r = rateOf("barbed-wire", "kg");
    const run = (kilos: number, lo: number, hi: number) => `${round5((kilos * 1000) / hi)}–${round5((kilos * 1000) / lo)}`;
    const money = (lo: number, hi: number) => (r ? `₹${tidy((r.low * lo) / 1000)}–${tidy((r.high * hi) / 1000)}` : "");
    return {
      title: b("How many metres in a 25 kg coil", "25 किलो की कॉइल में कितने मीटर तार"),
      lead: b(
        "A 25 kg coil of 12 x 14 gauge barbed wire runs about 180 to 230 m with a barb every 75 mm (3 inches), and up to about 280 m with a barb every 150 mm. Four lines around a square one-acre plot need about 1,020 m, which is five or six such coils.",
        "12 x 14 गेज कांटेदार तार की 25 किलो की कॉइल लगभग 180 से 230 मीटर चलती है जब हर 75 mm (3 इंच) पर काँटा हो, और हर 150 mm पर काँटा हो तो लगभग 280 मीटर तक। एक एकड़ के चौकोर प्लॉट पर चार लाइन के लिए लगभग 1,020 मीटर तार चाहिए, यानी ऐसी पाँच या छह कॉइल।",
      ),
      example: r
        ? b(
            `At that rate, double-strand wire of about 12 x 14 gauge comes to about ${money(108, 125)} per metre.`,
            `इस रेट पर लगभग 12 x 14 गेज का डबल स्ट्रैंड तार करीब ${money(108, 125)} प्रति मीटर पड़ता है।`,
          )
        : undefined,
      grids: [
        {
          head: [
            b("Line / barb wire (mm)", "मुख्य / काँटे का तार (mm)"),
            b("Barb every (mm)", "काँटा हर (mm)"),
            b("10 kg coil (m)", "10 किलो कॉइल (मीटर)"),
            b("25 kg coil (m)", "25 किलो कॉइल (मीटर)"),
            ...(r ? [PER_METRE_COST] : []),
          ],
          rows: BARBED_G.map(([line, barb, gap, lo, hi]) => [`${line} / ${barb.toFixed(1)}`, String(gap), run(10, lo, hi), run(25, lo, hi), ...(r ? [money(lo, hi)] : [])]),
        },
      ],
      note: plus(
        b(
          "From the grams per metre in IS 278:2009, for two twisted line wires. Full 12 gauge wire is 2.64 mm, a little heavier than 2.5 mm, so it runs a little shorter. Single strand runs longer.",
          "IS 278:2009 के ग्राम प्रति मीटर से, दो बटे हुए मुख्य तारों के लिए। पूरा 12 गेज तार 2.64 mm का होता है, 2.5 mm से थोड़ा भारी, इसलिए थोड़ा कम चलता है। सिंगल स्ट्रैंड ज़्यादा चलता है।",
        ),
        r,
      ),
    };
  },

  "ms-wiremesh": () => ({
    title: b("MS wiremesh weight by roll and panel", "एमएस वायर मेश: रोल और पैनल का वज़न"),
    lead: b(
      `A 1.2 x 15 m roll covers 18 sq m, about 194 sq ft. In 25 x 25 mm mesh with 1.6 mm wire it weighs about ${kg(meshKg(25, 1.6) * 18)} kg.`,
      `1.2 x 15 मीटर का रोल 18 वर्ग मीटर यानी लगभग 194 वर्ग फीट ढकता है। 25 x 25 mm खाने और 1.6 mm तार में इसका वज़न लगभग ${kg(meshKg(25, 1.6) * 18)} किलो होता है।`,
    ),
    grids: [
      {
        head: [b("Opening", "खाना"), b("Wire", "तार"), b("kg per sq m", "किलो प्रति वर्ग मीटर"), b("Roll, 1.2 x 15 m (kg)", "रोल, 1.2 x 15 मीटर (किलो)"), b("Panel, 1.2 x 2.4 m (kg)", "पैनल, 1.2 x 2.4 मीटर (किलो)")],
        rows: ([[15, 1.2], [25, 1.6], [50, 2.5]] as const).map(([o, w]) => [`${o} x ${o} mm`, `${w} mm`, meshKg(o, w).toFixed(2), kg(meshKg(o, w) * 18), kg(meshKg(o, w) * 2.88)]),
      },
    ],
    note: b(
      "Worked out from the opening and the wire. For 75 mm and larger openings the wire size is confirmed with the rate.",
      "खाने और तार से निकाला हुआ हिसाब। 75 mm और बड़े खानों में तार की मोटाई रेट के साथ पक्की होती है।",
    ),
  }),

  "gi-wiremesh": () => ({
    title: b("GI wiremesh: cover, open area and weight", "जीआई वायर मेश: कितना ढकता है, कितना खुला, कितना वज़न"),
    lead: b(
      "One 1.2 x 15 m roll covers 18 sq m, so 100 sq m needs six rolls. The mesh stays 86 to 91% open, which is why it is used where air, light and water must pass.",
      "1.2 x 15 मीटर का एक रोल 18 वर्ग मीटर ढकता है, यानी 100 वर्ग मीटर के लिए छह रोल। जाली 86 से 91% खुली रहती है, इसलिए वहाँ लगती है जहाँ हवा, रोशनी और पानी निकलना चाहिए।",
    ),
    grids: [
      {
        head: [b("Opening", "खाना"), b("Wire", "तार"), b("Open area", "खुला हिस्सा"), b("kg per sq m", "किलो प्रति वर्ग मीटर"), b("Roll, 1.2 x 15 m (kg)", "रोल, 1.2 x 15 मीटर (किलो)")],
        rows: ([[15, 1.2], [25, 1.6], [50, 2.5]] as const).map(([o, w]) => [
          `${o} x ${o} mm`,
          `${w} mm`,
          `${Math.round((o / (o + w)) ** 2 * 100)}%`,
          meshKg(o, w).toFixed(2),
          kg(meshKg(o, w) * 18),
        ]),
      },
    ],
    note: b(
      "Worked out from the opening and the wire. The zinc coat adds a few per cent. For 75 and 100 mm openings the wire size is confirmed with the rate.",
      "खाने और तार से निकाला हुआ हिसाब। जिंक की परत से कुछ प्रतिशत वज़न बढ़ता है। 75 और 100 mm खानों में तार की मोटाई रेट के साथ पक्की होती है।",
    ),
  }),

  "crimp-wiremesh": () => ({
    title: b("Crimp wiremesh weight by opening", "क्रिम्प वायर मेश का वज़न, खाने के हिसाब से"),
    lead: b(
      `Crimped mesh is made in thicker wire than plain woven mesh. A 25 x 25 mm opening in 2.5 mm wire weighs about ${meshKg(25, 2.5).toFixed(1)} kg per sq m, more than twice the ${meshKg(25, 1.6).toFixed(1)} kg of 25 mm wiremesh in 1.6 mm wire.`,
      `क्रिम्प जाली सादी बुनी जाली से मोटे तार में बनती है। 25 x 25 mm खाने और 2.5 mm तार में इसका वज़न लगभग ${meshKg(25, 2.5).toFixed(1)} किलो प्रति वर्ग मीटर होता है, जो 1.6 mm तार की 25 mm वायर मेश के ${meshKg(25, 1.6).toFixed(1)} किलो के दोगुने से ज़्यादा है।`,
    ),
    grids: [
      {
        head: [b("Opening", "खाना"), b("Wire", "तार"), b("kg per sq m", "किलो प्रति वर्ग मीटर"), b("Roll, 1.2 x 15 m (kg)", "रोल, 1.2 x 15 मीटर (किलो)"), b("Open area", "खुला हिस्सा")],
        rows: ([[25, 2.5], [50, 3]] as const).map(([o, w]) => [`${o} x ${o} mm`, `${w.toFixed(1)} mm`, meshKg(o, w).toFixed(2), kg(meshKg(o, w) * 18), `${Math.round((o / (o + w)) ** 2 * 100)}%`]),
      },
    ],
    note: b(
      "Worked out from the opening and the wire; the crimps add a little. For other openings the wire size is confirmed with the rate.",
      "खाने और तार से निकाला हुआ हिसाब; क्रिम्प से थोड़ा बढ़ता है। दूसरे खानों में तार की मोटाई रेट के साथ पक्की होती है।",
    ),
  }),

  "aluminium-wiremesh": () => {
    const r = rateOf("aluminium-wiremesh", "sq m");
    /** Frame width and height, the roll it is cut from and the length to cut, all in feet. */
    const frames: [number, number, number, number, Bi][] = [
      [2, 3, 3, 2, b("Kitchen or bathroom window", "रसोई या बाथरूम की खिड़की")],
      [3, 4, 3, 4, b("Bedroom window", "कमरे की खिड़की")],
      [4, 4, 4, 4, b("Wide window", "चौड़ी खिड़की")],
      [3, 7, 3, 7, b("Single door", "एक पल्ले का दरवाज़ा")],
      [4, 7, 4, 7, b("Wide door", "चौड़ा दरवाज़ा")],
    ];
    return {
      title: b("How much aluminium jali for a window or door", "खिड़की या दरवाज़े के लिए कितनी एल्युमिनियम जाली"),
      lead: b(
        "The jali comes 3 ft and 4 ft wide. Choose the width that covers the frame and pay for the length you cut: a 3 x 4 ft window takes 12 sq ft.",
        "जाली 3 फीट और 4 फीट चौड़ी आती है। फ्रेम को ढकने वाली चौड़ाई चुनिए और जितनी लंबाई कटे उतनी लीजिए: 3 x 4 फीट की खिड़की में 12 वर्ग फीट लगती है।",
      ),
      example: r
        ? b(
            `At that rate, the jali for a 3 x 4 ft window comes to about ${costOf(r, 12 / SQ_FT)}.`,
            `इस रेट पर 3 x 4 फीट की खिड़की की जाली लगभग ${costOf(r, 12 / SQ_FT)} की पड़ती है।`,
          )
        : undefined,
      grids: [
        costed(
          {
            head: [b("Frame", "फ्रेम"), b("Where", "कहाँ"), b("Cut from", "किस रोल से"), b("Area", "क्षेत्रफल")],
            rows: frames.map(([w, h, roll, cut, where]) => [b(`${w} x ${h} ft`, `${w} x ${h} फीट`), where, b(`${roll} ft roll, ${cut} ft long`, `${roll} फीट रोल, ${cut} फीट लंबा`), b(`${roll * cut} sq ft`, `${roll * cut} वर्ग फीट`)]),
          },
          r,
          frames.map(([, , roll, cut]) => (roll * cut) / SQ_FT),
        ),
      ],
      note: plus(
        b(
          "Add 1 to 2 inches on each side if the jali is folded into the frame.",
          "जाली फ्रेम में मोड़कर दबानी हो तो हर तरफ़ 1 से 2 इंच ज़्यादा लीजिए।",
        ),
        r,
      ),
    };
  },

  "mosquito-net": () => {
    const r = rateOf("mosquito-net", "sq m");
    const jobs: [Bi, number][] = [
      [b("One window, 3 x 4 ft", "एक खिड़की, 3 x 4 फीट"), 12],
      [b("Four windows, 3 x 4 ft", "चार खिड़कियाँ, 3 x 4 फीट"), 48],
      [b("Six windows, 4 x 4 ft", "छह खिड़कियाँ, 4 x 4 फीट"), 96],
      [b("Door, 3 x 7 ft", "दरवाज़ा, 3 x 7 फीट"), 21],
      [b("Balcony side, 8 x 4 ft", "बालकनी की एक तरफ़, 8 x 4 फीट"), 32],
    ];
    return {
      title: b("How much machhar jali to buy", "कितनी मच्छर जाली खरीदें"),
      lead: b(
        "Machhar jali is sold by the square foot, cut from rolls 3 ft and 4 ft wide. Measure the width and height of each opening in feet and multiply them.",
        "मच्छर जाली वर्ग फीट के हिसाब से बिकती है और 3 और 4 फीट चौड़े रोल से कटती है। हर खिड़की की चौड़ाई और ऊँचाई फीट में नापिए और गुणा कीजिए।",
      ),
      example: r
        ? b(
            `That is ${costOf(r, 1 / SQ_FT)} per sq ft, so jali for four 3 x 4 ft windows comes to about ${costOf(r, 48 / SQ_FT)}. Fibreglass is at the lower end and stainless steel at the upper.`,
            `यानी ${costOf(r, 1 / SQ_FT)} प्रति वर्ग फीट, इसलिए 3 x 4 फीट की चार खिड़कियों की जाली लगभग ${costOf(r, 48 / SQ_FT)} की पड़ती है। फाइबरग्लास सबसे सस्ती और स्टेनलेस स्टील सबसे महँगी होती है।`,
          )
        : undefined,
      grids: [
        costed({ head: [b("Opening", "जगह"), b("Jali needed", "कितनी जाली")], rows: jobs.map(([what, ft]) => [what, b(`${ft} sq ft`, `${ft} वर्ग फीट`)]) }, r, jobs.map(([, ft]) => ft / SQ_FT)),
      ],
      note: plus(
        b("Take 1 to 2 inches more on every side for folding under a bead or velcro.", "बीड या वेल्क्रो में दबाने के लिए हर तरफ़ 1 से 2 इंच ज़्यादा लीजिए।"),
        r,
      ),
    };
  },

  "ss-fine-mesh": () => {
    const r = rateOf("ss-fine-mesh", "sq m");
    const wires: [number, number, number][] = [[20, 0.25, 0.4], [40, 0.17, 0.22], [60, 0.11, 0.16]];
    const hole = (mesh: number, wire: number) => 25.4 / mesh - wire;
    const mm = (x: number) => x.toFixed(2);
    const micron = (x: number) => n(Math.round((x * 1000) / 5) * 5);
    return {
      title: b("SS mesh count to opening size", "एसएस जाली: मेश काउंट से छेद का साइज़"),
      lead: b(
        "Mesh count is the number of openings in one inch. The opening is 25.4 divided by the count, less the wire: 40 mesh in 0.22 mm wire has an opening of about 0.42 mm, or 415 micron.",
        "मेश काउंट यानी एक इंच में छेदों की गिनती। छेद = 25.4 ÷ काउंट, उसमें से तार की मोटाई घटाकर: 0.22 mm तार की 40 मेश में छेद लगभग 0.42 mm यानी 415 माइक्रोन होता है।",
      ),
      example: r
        ? b(
            `The roll is 1 m wide, so one running metre is 1 sq m (10.8 sq ft): about ${costOf(r, 1)}.`,
            `रोल 1 मीटर चौड़ा है, इसलिए एक मीटर लंबाई यानी 1 वर्ग मीटर (10.8 वर्ग फीट): लगभग ${costOf(r, 1)}।`,
          )
        : undefined,
      grids: [
        {
          head: [b("Mesh count", "मेश काउंट"), b("Wire", "तार"), b("Opening", "छेद"), b("In microns", "माइक्रोन में")],
          rows: wires.flatMap(([m, thin, thick]) => [thin, thick].map((w) => [b(`${m} mesh`, `${m} मेश`), `${w.toFixed(2)} mm`, `${mm(hole(m, w))} mm`, micron(hole(m, w))])),
        },
      ],
      note: plus(
        b(
          "Two wire sizes are shown for each count because the count alone does not fix the opening. Tell us the particle or insect you want to stop, and the wire of the roll is confirmed with the rate.",
          "हर काउंट के लिए दो मोटाई के तार दिखाए हैं, क्योंकि सिर्फ़ काउंट से छेद तय नहीं होता। बताइए कि क्या रोकना या छानना है; रोल का तार रेट के साथ पक्का होता है।",
        ),
        r,
      ),
    };
  },

  "chicken-net": () => {
    const r = rateOf("chicken-net", "metre");
    const pens: [number, number][] = [[6, 4], [10, 10], [20, 10], [30, 20]];
    const round = (w: number, l: number) => 2 * (w + l) * FT;
    return {
      title: b("How much murga jali for a coop", "मुर्गी के बाड़े के लिए कितनी जाली"),
      lead: b(
        "The roll is 1 m (3.3 ft) high and 30 m long. One round of a 10 x 10 ft pen takes about 12.2 m; two rows, one above the other, take 24.4 m and give a 2 m high wall from a single roll.",
        "रोल 1 मीटर (3.3 फीट) ऊँचा और 30 मीटर लंबा होता है। 10 x 10 फीट के बाड़े का एक चक्कर लगभग 12.2 मीटर लेता है; ऊपर-नीचे दो पट्टी 24.4 मीटर, यानी एक ही रोल में 2 मीटर ऊँची दीवार।",
      ),
      example: r
        ? b(`At that rate, a full 30 m roll comes to about ${costOf(r, 30)}.`, `इस रेट पर 30 मीटर का पूरा रोल लगभग ${costOf(r, 30)} का पड़ता है।`)
        : undefined,
      grids: [
        costed(
          {
            head: [b("Pen", "बाड़ा"), b("1 m high", "1 मीटर ऊँची"), b("2 m high", "2 मीटर ऊँची")],
            rows: pens.map(([w, l]) => [b(`${w} x ${l} ft`, `${w} x ${l} फीट`), b(`${round(w, l).toFixed(1)} m`, `${round(w, l).toFixed(1)} मीटर`), b(`${(2 * round(w, l)).toFixed(1)} m`, `${(2 * round(w, l)).toFixed(1)} मीटर`)]),
          },
          r,
          pens.map(([w, l]) => 2 * round(w, l)),
          b("Approx. cost, 2 m high", "लगभग लागत, 2 मीटर ऊँची"),
        ),
      ],
      note: plus(b("Walls only. Add the roof area and about 10 cm where two rows overlap.", "सिर्फ़ दीवारें। छत का हिस्सा और दो पट्टियों के जोड़ पर लगभग 10 cm अलग से जोड़िए।"), r),
    };
  },

  "plastic-hexagonal-poultry-mesh": () => {
    const r = rateOf("plastic-hexagonal-poultry-mesh", "metre");
    const lengths = [10, 25, 50, 100];
    return {
      title: b("Plastic hexa mesh: rolls for your length", "प्लास्टिक हेक्सा मेश: कितने रोल लगेंगे"),
      lead: b(
        "One roll is 1.2 m (about 4 ft) high and 25 m long, enough for 30 sq m or a 6 x 6 m garden bed with a metre to spare.",
        "एक रोल 1.2 मीटर (लगभग 4 फीट) ऊँचा और 25 मीटर लंबा होता है: 30 वर्ग मीटर, या 6 x 6 मीटर की क्यारी के चारों तरफ़ एक मीटर बचाकर।",
      ),
      example: r
        ? b(`At that rate, a 25 m roll comes to about ${costOf(r, 25)}.`, `इस रेट पर 25 मीटर का रोल लगभग ${costOf(r, 25)} का पड़ता है।`)
        : undefined,
      grids: [
        costed(
          {
            head: [b("Fence length", "बाड़ की लंबाई"), b("Rolls", "रोल"), b("Posts at 2 m", "2 मीटर पर पोस्ट")],
            rows: lengths.map((l) => [b(`${l} m`, `${l} मीटर`), String(up(l / 25)), String(up(l / 2) + 1)]),
          },
          r,
          lengths,
        ),
      ],
      note: plus(b("A light barrier for hens, plants and gardens, not a security fence.", "मुर्गियों, पौधों और बगीचे के लिए हल्की बाड़ है, सुरक्षा की फेंसिंग नहीं।"), r),
    };
  },

  "gi-weldmesh": () => ({
    title: b("GI weldmesh: rolls for a fence, weight by opening", "जीआई वेल्डमेश: फेंस के लिए रोल, खाने के हिसाब से वज़न"),
    lead: b(
      `The 25 x 25 mm roll is 1.5 m high and 15 m long: 22.5 sq m, about 242 sq ft and ${Math.round(meshKg(25, 2.5) * 22.5)} kg. A 50 m boundary at that height takes four rolls, 100 m takes seven.`,
      `25 x 25 mm का रोल 1.5 मीटर ऊँचा और 15 मीटर लंबा होता है: 22.5 वर्ग मीटर, लगभग 242 वर्ग फीट और ${Math.round(meshKg(25, 2.5) * 22.5)} किलो। इस ऊँचाई पर 50 मीटर की बाउंड्री में चार और 100 मीटर में सात रोल लगते हैं।`,
    ),
    grids: [
      {
        head: [b("Clear opening", "खाना"), b("Wire", "तार"), b("kg per sq m", "किलो प्रति वर्ग मीटर"), b("100 sq ft (kg)", "100 वर्ग फीट (किलो)")],
        rows: ([[25, 2.5], [50, 2.5], [50, 3], [50, 4], [75, 3], [75, 4], [100, 4], [150, 5]] as const).map(([o, w]) => [`${o} x ${o} mm`, `${w.toFixed(1)} mm`, meshKg(o, w).toFixed(2), kg((meshKg(o, w) * 100) / SQ_FT)]),
      },
    ],
    note: b(
      "Worked out from the opening and the wire, before the zinc coat. The roll is 25 mm in 2.5 mm wire and the panel 50 mm in 3 mm wire; the wire for other openings is confirmed with the rate.",
      "खाने और तार से निकाला हुआ हिसाब, जिंक की परत से पहले। रोल 25 mm खाने और 2.5 mm तार में है, पैनल 50 mm खाने और 3 mm तार में; दूसरे खानों का तार रेट के साथ पक्का होता है।",
    ),
  }),

  "ms-weldmesh": () => ({
    title: b("MS weldmesh: steel in each square metre", "एमएस वेल्डमेश: एक वर्ग मीटर में कितना स्टील"),
    lead: b(
      `A 1.2 x 2.4 m panel of 50 x 50 mm mesh in 3 mm wire covers 2.88 sq m (31 sq ft) and weighs about ${kg(meshKg(50, 3) * 2.88)} kg. Engineers read mesh by the steel area in each metre of width, so that is in the table too.`,
      `50 x 50 mm खाने और 3 mm तार का 1.2 x 2.4 मीटर पैनल 2.88 वर्ग मीटर (31 वर्ग फीट) ढकता है और लगभग ${kg(meshKg(50, 3) * 2.88)} किलो का होता है। इंजीनियर जाली को हर मीटर चौड़ाई में स्टील के क्षेत्रफल से देखते हैं, इसलिए वह भी तालिका में है।`,
    ),
    grids: [
      {
        head: [b("Clear opening", "खाना"), b("Wire", "तार"), b("Wires per metre", "प्रति मीटर तार"), b("Steel area (sq mm per m)", "स्टील क्षेत्रफल (sq mm प्रति मीटर)"), b("kg per sq m", "किलो प्रति वर्ग मीटर")],
        rows: ([[25, 2.5], [50, 3], [50, 4], [75, 4], [100, 4], [100, 5], [150, 5]] as const).map(([o, w]) => [
          `${o} x ${o} mm`,
          `${w.toFixed(1)} mm`,
          (1000 / (o + w)).toFixed(1),
          String(Math.round(((Math.PI * w * w) / 4) * (1000 / (o + w)))),
          meshKg(o, w).toFixed(2),
        ]),
      },
    ],
    note: b(
      "Worked out from the opening and the wire. For a slab, use the mesh and wire on the structural drawing. The wire for openings other than 25 and 50 mm is confirmed with the rate.",
      "खाने और तार से निकाला हुआ हिसाब। स्लैब के लिए वही जाली और तार लीजिए जो स्ट्रक्चरल ड्रॉइंग में है। 25 और 50 mm के अलावा दूसरे खानों का तार रेट के साथ पक्का होता है।",
    ),
  }),

  "pvc-coated-weldmesh": () => ({
    title: b("PVC weldmesh: rolls for your boundary", "पीवीसी वेल्डमेश: बाउंड्री के लिए कितने रोल"),
    lead: b(
      "One roll is 3 ft high and 15 m long, about 148 sq ft. A 50 m boundary takes four rolls for a 3 ft fence, and eight for a 6 ft fence made of two rows.",
      "एक रोल 3 फीट ऊँचा और 15 मीटर लंबा होता है, लगभग 148 वर्ग फीट। 50 मीटर की बाउंड्री में 3 फीट की फेंस के लिए चार रोल, और दो पट्टी वाली 6 फीट की फेंस के लिए आठ रोल लगते हैं।",
    ),
    grids: [
      {
        head: [b("Boundary", "बाउंड्री"), b("3 ft high", "3 फीट ऊँची"), b("6 ft high, two rows", "6 फीट ऊँची, दो पट्टी"), b("Posts at 2.5 m", "2.5 मीटर पर पोस्ट")],
        rows: [15, 30, 50, 100].map((l) => [b(`${l} m`, `${l} मीटर`), b(`${up(l / 15)} rolls`.replace(/^1 rolls$/, "1 roll"), `${up(l / 15)} रोल`), b(`${2 * up(l / 15)} rolls`, `${2 * up(l / 15)} रोल`), String(up(l / 2.5) + 1)]),
      },
    ],
    note: b("For a straight run without gates. Add one post at every corner and gate side.", "बिना गेट की सीधी लाइन के लिए। हर कोने और गेट की तरफ़ एक पोस्ट और जोड़िए।"),
  }),

  "gi-perforated-sheet": () => {
    const holes: [number, number][] = [[2, 3.5], [3, 5], [5, 8], [6, 10]];
    const plain = 1 * 7.85 * 1.22 * 2.44;
    return {
      title: b("GI perforated sheet: hole, open area and weight", "जीआई परफोरेटेड शीट: छेद, खुला हिस्सा और वज़न"),
      lead: b(
        `A plain 4 x 8 ft sheet of 1 mm steel weighs ${kg(plain)} kg. Punched with 3 mm holes at 5 mm pitch it is 33% open and weighs about ${kg(plain * (1 - openArea(3, 5)))} kg.`,
        `1 mm की 4 x 8 फीट की सादी शीट ${kg(plain)} किलो की होती है। 5 mm पिच पर 3 mm के छेद होने पर 33% खुली होती है और वज़न लगभग ${kg(plain * (1 - openArea(3, 5)))} किलो रह जाता है।`,
      ),
      grids: [
        {
          caption: b("1 mm sheet, 1,220 x 2,440 mm, round holes, staggered", "1 mm शीट, 1,220 x 2,440 mm, गोल छेद, तिरछी कतार"),
          head: [b("Hole", "छेद"), b("Pitch", "पिच"), b("Open area", "खुला हिस्सा"), b("Sheet (kg)", "शीट (किलो)")],
          rows: holes.map(([h, p]) => [`${h} mm`, `${p} mm`, `${Math.round(openArea(h, p) * 100)}%`, kg(plain * (1 - openArea(h, p)))]),
        },
      ],
      note: b(
        "Pitch is the distance from the centre of one hole to the next. These pitches are examples: the maker sets the pitch, and it is confirmed for each order. Zinc adds a little weight.",
        "पिच यानी एक छेद के बीच से दूसरे छेद के बीच की दूरी। ये पिच उदाहरण हैं: पिच निर्माता तय करता है और हर ऑर्डर में पक्की होती है। जिंक से वज़न थोड़ा बढ़ता है।",
      ),
    };
  },

  "ms-perforated-sheet": () => {
    const sheet = 1.22 * 2.44;
    const open = 1 - openArea(3, 5);
    return {
      title: b("MS perforated sheet weight by thickness", "एमएस परफोरेटेड शीट का वज़न, मोटाई के हिसाब से"),
      lead: b(
        `A 4 x 8 ft sheet is 2.98 sq m, about 32 sq ft. In 1 mm it weighs ${kg(7.85 * sheet)} kg before punching and about ${kg(7.85 * sheet * open)} kg with 3 mm holes at 5 mm pitch; in 2 mm, twice that.`,
        `4 x 8 फीट की शीट 2.98 वर्ग मीटर यानी लगभग 32 वर्ग फीट होती है। 1 mm में छेद से पहले ${kg(7.85 * sheet)} किलो और 5 mm पिच पर 3 mm छेद के बाद लगभग ${kg(7.85 * sheet * open)} किलो; 2 mm में इसका दोगुना।`,
      ),
      grids: [
        {
          head: [b("Thickness", "मोटाई"), b("kg per sq m, plain", "किलो प्रति वर्ग मीटर, सादी"), b("4 x 8 ft sheet, plain (kg)", "4 x 8 फीट शीट, सादी (किलो)"), b("Same sheet, 33% open (kg)", "वही शीट, 33% खुली (किलो)")],
          rows: [0.5, 0.8, 1, 1.2, 1.6, 2, 3].map((t) => [`${t} mm`, (t * 7.85).toFixed(2), kg(t * 7.85 * sheet), kg(t * 7.85 * sheet * open)]),
        },
      ],
      note: b(
        "Steel weighs 7.85 kg per sq m for each millimetre. 33% open means 3 mm round holes at 5 mm pitch; other patterns leave more or less steel. The rate is per kg, so ask whether it is on the plain or the punched weight.",
        "स्टील की शीट हर एक mm मोटाई पर 7.85 किलो प्रति वर्ग मीटर होती है। 33% खुली यानी 5 mm पिच पर 3 mm के गोल छेद; दूसरे पैटर्न में स्टील कम या ज़्यादा बचता है। रेट प्रति किलो है, इसलिए पूछिए कि सादे वज़न पर है या छेद के बाद के वज़न पर।",
      ),
    };
  },

  "gi-wire": () => {
    const r = rateOf("gi-wire", "kg");
    const metres = (kilos: number, d: number) => kilos / roundKg(d);
    const run = (kilos: number, d: number) => (metres(kilos, d) < 100 ? metres(kilos, d).toFixed(1) : metres(kilos, d) < 200 ? String(Math.round(metres(kilos, d))) : n(round5(metres(kilos, d))));
    return {
      title: b("GI wire: metres in a coil, by gauge", "जीआई तार: गेज के हिसाब से कॉइल में कितने मीटर"),
      lead: b(
        `One kilo of 12 gauge GI wire is about ${run(1, 2.64)} m, so a 10 kg pack runs about ${run(10, 2.64)} m. In 8 gauge the same pack is only about ${Math.round(10 / roundKg(4.06))} m.`,
        `12 गेज जीआई तार का एक किलो लगभग ${run(1, 2.64)} मीटर होता है, यानी 10 किलो का पैक लगभग ${run(10, 2.64)} मीटर चलता है। 8 गेज में वही पैक सिर्फ़ लगभग ${Math.round(10 / roundKg(4.06))} मीटर होता है।`,
      ),
      example: r
        ? b(
            `At that rate, 100 m of 12 gauge wire comes to about ${costOf(r, roundKg(2.64) * 100)}.`,
            `इस रेट पर 12 गेज का 100 मीटर तार लगभग ${costOf(r, roundKg(2.64) * 100)} का पड़ता है।`,
          )
        : undefined,
      grids: [
        costed(
          {
            head: [b("Gauge", "गेज"), b("1 kg (m)", "1 किलो (मीटर)"), b("5 kg (m)", "5 किलो (मीटर)"), b("10 kg (m)", "10 किलो (मीटर)"), b("25 kg (m)", "25 किलो (मीटर)")],
            rows: GAUGE_MM.map(([g, d]) => [b(`${g} SWG, ${d} mm`, `${g} SWG, ${d} mm`), run(1, d), run(5, d), run(10, d), run(25, d)]),
          },
          r,
          GAUGE_MM.map(([, d]) => roundKg(d) * 100),
          b("Approx. cost of 100 m", "100 मीटर की लगभग लागत"),
        ),
      ],
      note: plus(b("Weight per metre is the diameter in mm squared, divided by 162. The zinc coat shortens the run a little.", "प्रति मीटर वज़न = व्यास (mm) का वर्ग ÷ 162। जिंक की परत से लंबाई थोड़ी कम हो जाती है।"), r),
    };
  },

  "binding-wire": () => {
    const r = rateOf("binding-wire", "kg");
    const steel = [0.5, 1, 2, 5, 10];
    const range = (t: number) => `${n(t * 8)}–${n(t * 10)}`;
    const money = (t: number) => (r ? `₹${n(tidy(r.low * t * 8))}–${n(tidy(r.high * t * 10))}` : "");
    return {
      title: b("How much binding wire for your steel", "सरिये के हिसाब से कितना बाइंडिंग तार"),
      lead: b(
        `Sites usually budget 8 to 10 kg of binding wire for each tonne of sariya. One kilo is about ${Math.round(1 / roundKg(1.63))} m of 16 gauge or ${Math.round(1 / roundKg(1.22))} m of 18 gauge wire.`,
        `साइट पर आम तौर पर एक टन सरिये के लिए 8 से 10 किलो बाइंडिंग तार लगता है। एक किलो में 16 गेज का लगभग ${Math.round(1 / roundKg(1.63))} मीटर और 18 गेज का लगभग ${Math.round(1 / roundKg(1.22))} मीटर तार होता है।`,
      ),
      example: r
        ? b(`At that rate, the wire for one tonne of steel comes to about ${money(1)}.`, `इस रेट पर एक टन सरिये का बाइंडिंग तार लगभग ${money(1)} का पड़ता है।`)
        : undefined,
      grids: [
        {
          head: [b("Sariya", "सरिया"), b("Binding wire (kg)", "बाइंडिंग तार (किलो)"), ...(r ? [COST] : [])],
          rows: steel.map((t) => [t < 1 ? b("500 kg", "500 किलो") : b(`${t} tonne${t > 1 ? "s" : ""}`, `${t} टन`), range(t), ...(r ? [money(t)] : [])]),
        },
      ],
      note: plus(b("Closely spaced thin bars need more ties and more wire than thick bars.", "पास-पास लगे पतले सरिये में मोटे सरिये से ज़्यादा गाँठें और ज़्यादा तार लगता है।"), r),
    };
  },

  "jhatka-machine-fencing-wire": () => {
    const r = rateOf("jhatka-machine-fencing-wire", "kg");
    const coil = roundKg(1.5) * 100;
    const plots = [1, 2, 5, 10];
    const wire = (acres: number) => round5((squareBoundary(acres) * 4) / 2) * 2;
    return {
      title: b("Jhatka wire for 1, 2, 5 and 10 acres", "1, 2, 5 और 10 एकड़ के लिए झटका तार"),
      lead: b(
        `A square one-acre field has a boundary of about 255 m. Four lines of wire need about ${n(wire(1))} m: ${up(wire(1) / 100)} coils of 100 m. A 100 m coil of 1.5 mm wire weighs about ${coil.toFixed(1)} kg.`,
        `एक एकड़ के चौकोर खेत की बाउंड्री लगभग 255 मीटर होती है। तार की चार लाइन के लिए लगभग ${n(wire(1))} मीटर तार चाहिए: 100 मीटर की ${up(wire(1) / 100)} कॉइल। 1.5 mm तार की 100 मीटर की कॉइल लगभग ${coil.toFixed(1)} किलो की होती है।`,
      ),
      example: r
        ? b(
            `At that rate, a 100 m coil of 1.5 mm jhatka wire comes to about ${costOf(r, coil)}.`,
            `इस रेट पर 1.5 mm झटका तार की 100 मीटर की कॉइल लगभग ${costOf(r, coil)} की पड़ती है।`,
          )
        : undefined,
      grids: [
        costed(
          {
            head: [b("Square field", "चौकोर खेत"), b("Boundary", "बाउंड्री"), b("Wire, 4 lines", "तार, 4 लाइन"), b("100 m coils", "100 मीटर की कॉइल")],
            rows: plots.map((a) => [
              b(`${a} acre${a > 1 ? "s" : ""}`, `${a} एकड़`),
              b(`${round5(squareBoundary(a))} m`, `${round5(squareBoundary(a))} मीटर`),
              b(`${n(wire(a))} m`, `${n(wire(a))} मीटर`),
              String(up(wire(a) / 100)),
            ]),
          },
          r,
          plots.map((a) => up(wire(a) / 100) * coil),
        ),
      ],
      note: plus(
        b(
          "Wire only: posts, insulators, the earth rod and the machine are extra. A long narrow field has a longer boundary than a square one of the same area.",
          "सिर्फ़ तार का हिसाब: पोस्ट, इंसुलेटर, अर्थिंग रॉड और मशीन अलग। लंबे-पतले खेत की बाउंड्री उतने ही बड़े चौकोर खेत से ज़्यादा होती है।",
        ),
        r,
      ),
    };
  },

  "ms-wire-rope": () => {
    const r = rateOf("ms-wire-rope", "kg");
    return {
      title: b("MS wire rope weight by diameter", "एमएस वायर रोप का वज़न, व्यास के हिसाब से"),
      lead: b(
        "An 8 mm rope with a fibre core weighs about 22.1 kg per 100 m, so a full 500 m reel is about 111 kg. A 12 mm rope is more than twice as heavy: 49.8 kg per 100 m.",
        "फाइबर कोर वाला 8 mm रोप 100 मीटर में लगभग 22.1 किलो होता है, यानी 500 मीटर की पूरी रील लगभग 111 किलो। 12 mm रोप दोगुने से भी भारी है: 100 मीटर में 49.8 किलो।",
      ),
      example: r
        ? b(`At that rate, 8 mm rope comes to about ${costOf(r, 0.221)} per metre.`, `इस रेट पर 8 mm रोप लगभग ${costOf(r, 0.221)} प्रति मीटर पड़ता है।`)
        : undefined,
      grids: [
        costed({ head: [DIA, PER_100, b("500 m reel (kg)", "500 मीटर रील (किलो)")], rows: ROPE_KG.map(([d, f]) => [`${d} mm`, String(f), String(Math.round(f * 5))]) }, r, ROPE_KG.map(([, f]) => f / 100), PER_METRE_COST),
      ],
      note: plus(b(`For 6 x 19 rope with a fibre core, from IS 3459 (to 6 mm) and IS 2266 (8 mm and up). ${ROPE_LOAD.en}`, `फाइबर कोर वाले 6 x 19 रोप के लिए, IS 3459 (6 mm तक) और IS 2266 (8 mm से) से। ${ROPE_LOAD.hi}`), r),
    };
  },

  "gi-wire-rope": () => {
    const r = rateOf("gi-wire-rope", "kg");
    return {
      title: b("GI wire rope: weight, and clamps for each end", "जीआई वायर रोप: वज़न, और हर सिरे के क्लैंप"),
      lead: b(
        "For a stay, a shed bracing or a fence line, plan the rope and its ends together. A 6 mm rope with a steel core weighs 13.7 kg per 100 m and takes at least three clamps at each end, about 36 mm apart.",
        "स्टे, शेड की ब्रेसिंग या फेंस की लाइन के लिए रोप और उसके सिरे साथ में सोचिए। स्टील कोर वाला 6 mm रोप 100 मीटर में 13.7 किलो होता है और हर सिरे पर कम से कम तीन क्लैंप लेता है, लगभग 36 mm की दूरी पर।",
      ),
      example: r
        ? b(`At that rate, 6 mm GI rope comes to about ${costOf(r, 0.137)} per metre.`, `इस रेट पर 6 mm जीआई रोप लगभग ${costOf(r, 0.137)} प्रति मीटर पड़ता है।`)
        : undefined,
      grids: [
        costed(
          {
            head: [DIA, PER_100, b("Clamps for two ends", "दोनों सिरों के क्लैंप"), b("Clamp spacing", "क्लैंप की दूरी")],
            rows: ROPE_KG.map(([d, , s]) => [`${d} mm`, String(s), String(GRIPS * 2), `${gripSpacing(d)} mm`]),
          },
          r,
          ROPE_KG.map(([, , s]) => s / 100),
          PER_METRE_COST,
        ),
      ],
      note: plus(
        b(
          `Weights are for 6 x 19 rope with a steel core, from IS 3459 and IS 2266; clamps from IS 2361. ${ROPE_LOAD.en}`,
          `वज़न स्टील कोर वाले 6 x 19 रोप के, IS 3459 और IS 2266 से; क्लैंप IS 2361 से। ${ROPE_LOAD.hi}`,
        ),
        r,
      ),
    };
  },

  "ss-wire-rope": () => {
    const r = rateOf("ss-wire-rope", "kg");
    const thin = ROPE_KG.filter(([d]) => d <= 12);
    return {
      title: b("SS wire rope: weight and cost per metre", "एसएस वायर रोप: वज़न और प्रति मीटर लागत"),
      lead: b(
        "Stainless rope is mostly used thin: railings, clothes lines, hanging lights and boats. A 4 mm rope is about 6.1 kg per 100 m, so 10 m weighs only about 600 g.",
        "स्टेनलेस रोप ज़्यादातर पतला ही लगता है: रेलिंग, कपड़े सुखाने की लाइन, लटकती लाइट और नाव में। 4 mm रोप 100 मीटर में लगभग 6.1 किलो होता है, यानी 10 मीटर सिर्फ़ लगभग 600 ग्राम।",
      ),
      example: r
        ? b(`At that rate, 4 mm stainless rope comes to about ${costOf(r, 0.0609)} per metre.`, `इस रेट पर 4 mm स्टेनलेस रोप लगभग ${costOf(r, 0.0609)} प्रति मीटर पड़ता है।`)
        : undefined,
      grids: [
        costed({ head: [DIA, b("About, kg per 100 m", "लगभग किलो प्रति 100 मीटर"), b("305 m reel (kg)", "305 मीटर रील (किलो)")], rows: thin.map(([d, , s]) => [`${d} mm`, s.toFixed(1), kg(s * 3.05)]) }, r, thin.map(([, , s]) => s / 100), PER_METRE_COST),
      ],
      note: plus(
        b(
          `A guide from the steel-core weights in IS 3459 and IS 2266; 7 x 7 and 7 x 19 stainless ropes come within a few per cent. ${ROPE_LOAD.en}`,
          `IS 3459 और IS 2266 में स्टील कोर रोप के वज़न से लिया अंदाज़ा; 7 x 7 और 7 x 19 स्टेनलेस रोप कुछ ही प्रतिशत अलग होते हैं। ${ROPE_LOAD.hi}`,
        ),
        r,
      ),
    };
  },

  "wire-rope-clamp": () => ({
    title: b("How many clamps, and how far apart", "कितने क्लैंप, और कितनी दूरी पर"),
    lead: b(
      "Use at least three clamps at each end for rope up to 20 mm, about six rope diameters apart. Put the bridge (saddle) on the long, loaded side of the rope and the U-bolt on the short tail, every time.",
      "20 mm तक के रोप में हर सिरे पर कम से कम तीन क्लैंप लगाइए, रोप के व्यास की लगभग छह गुना दूरी पर। ब्रिज (सैडल) हमेशा रोप के लंबे, लोड वाले हिस्से पर रखिए और यू-बोल्ट छोटे बचे सिरे पर।",
    ),
    example: worked(rateOf("wire-rope-clamp", "piece"), (r) =>
      b(`At that rate, the six clamps for a rope with a loop at both ends come to about ${costOf(r, GRIPS * 2)}.`, `इस रेट पर दोनों सिरों पर फंदे वाले रोप के छह क्लैंप लगभग ${costOf(r, GRIPS * 2)} के पड़ते हैं।`),
    ),
    grids: [
      {
        head: [b("Rope", "रोप"), b("Clamps at each end", "हर सिरे पर क्लैंप"), b("Spacing", "दूरी"), b("First to last clamp", "पहले से आखिरी क्लैंप"), b("For two ends", "दोनों सिरों के लिए")],
        rows: [3, 4, 5, 6, 8, 10, 12, 16, 20].map((d) => [`${d} mm`, String(GRIPS), `${gripSpacing(d)} mm`, `${gripSpacing(d) * (GRIPS - 1)} mm`, String(GRIPS * 2)]),
      },
    ],
    note: b(
      "From IS 2361. Tighten the nuts again after the first load. Clamps placed the wrong way round weaken the rope badly. They are not for mine hoists or for the permanent fixing of crane ropes.",
      "IS 2361 से। पहला लोड पड़ने के बाद नट फिर कसिए। उल्टे लगे क्लैंप रोप को बहुत कमज़ोर कर देते हैं। ये खदान की लिफ्ट या क्रेन के रोप को स्थायी रूप से बाँधने के लिए नहीं हैं।",
    ),
  }),

  "concertina-wire": () => ({
    title: b("How many concertina coils for your wall", "दीवार के लिए कंसर्टिना की कितनी कॉइल"),
    lead: b(
      "A 450 mm coil opens to 8 m and a 600 mm coil to 9 m. A 50 m wall takes seven coils of 450 mm or six of 600 mm; 100 m takes 13 or 12.",
      "450 mm की कॉइल 8 मीटर और 600 mm की कॉइल 9 मीटर खुलती है। 50 मीटर की दीवार में 450 mm की सात या 600 mm की छह कॉइल लगती हैं; 100 मीटर में 13 या 12।",
    ),
    grids: [
      {
        head: [b("Wall length", "दीवार की लंबाई"), b("450 mm coils", "450 mm कॉइल"), b("600 mm coils", "600 mm कॉइल")],
        rows: [10, 25, 50, 75, 100, 200].map((l) => [b(`${l} m`, `${l} मीटर`), String(up(l / 8)), String(up(l / 9))]),
      },
    ],
    note: b(
      "For one row. Do not stretch a coil past its length to save one: the loops open up and the barrier fails. Wear thick gloves and eye protection.",
      "एक पंक्ति के लिए। एक कॉइल बचाने के लिए उसे तय लंबाई से ज़्यादा मत खींचिए: घेरे खुल जाते हैं और रोक कमज़ोर पड़ जाती है। मोटे दस्ताने और चश्मा पहनिए।",
    ),
  }),

  "concrete-cover-block": () => {
    const r = rateOf("concrete-cover-block", "piece");
    const slabs = [500, 1000, 1500, 2000];
    const blocks = (sqft: number) => up(((sqft / SQ_FT) * 1.1) / 10) * 10;
    return {
      title: b("Which cover block, and how many", "कौन-सा कवर ब्लॉक, और कितने"),
      lead: b(
        `A 1,000 sq ft slab needs about ${blocks(1000)} blocks of 20 mm, at one block per square metre and 10% extra. IS 456 allows no more than 1 m between supports, so go closer for thin bars.`,
        `1,000 वर्ग फीट के स्लैब में 20 mm के लगभग ${blocks(1000)} ब्लॉक लगते हैं: हर वर्ग मीटर पर एक ब्लॉक और 10% ज़्यादा। IS 456 में दो सपोर्ट के बीच 1 मीटर से ज़्यादा दूरी नहीं चलती, इसलिए पतले सरिये में पास-पास लगाइए।`,
      ),
      example: r
        ? b(`At that rate, blocks for a 1,000 sq ft slab come to about ${costOf(r, blocks(1000))}.`, `इस रेट पर 1,000 वर्ग फीट के स्लैब के ब्लॉक लगभग ${costOf(r, blocks(1000))} के पड़ते हैं।`)
        : undefined,
      grids: [
        {
          caption: b("Block by member", "किस हिस्से में कौन-सा ब्लॉक"),
          head: [b("Block", "ब्लॉक"), b("Usual place", "आम जगह")],
          rows: [
            ["20 mm", b("Slab, inside and dry", "स्लैब, अंदर और सूखी जगह")],
            ["25 mm", b("Beam; small column up to 200 mm", "बीम; 200 mm तक का छोटा कॉलम")],
            ["30 mm", b("Slab or beam open to rain", "बारिश में खुला स्लैब या बीम")],
            ["40 mm", b("Column", "कॉलम")],
            ["50 mm", b("Footing and foundation", "फुटिंग और नींव")],
          ],
        },
        costed(
          {
            caption: b("Blocks for a slab", "स्लैब के लिए ब्लॉक"),
            head: [b("Slab area", "स्लैब का क्षेत्रफल"), b("Blocks, about", "लगभग ब्लॉक")],
            rows: slabs.map((s) => [b(`${n(s)} sq ft`, `${n(s)} वर्ग फीट`), String(blocks(s))]),
          },
          r,
          slabs.map(blocks),
        ),
      ],
      note: plus(b("Covers follow IS 456:2000. The cover on your structural drawing comes first.", "कवर IS 456:2000 के अनुसार। आपकी स्ट्रक्चरल ड्रॉइंग में लिखा कवर पहले माना जाए।"), r),
    };
  },

  "welding-rods": () => ({
    title: b("Which welding rod size", "कौन-सा वेल्डिंग रॉड साइज़"),
    lead: b(
      "2.5 mm suits thin sheet, pipe and grill work, 3.15 mm is the everyday size for angles and gates, and 4 mm is for thick plate on a bigger machine.",
      "2.5 mm पतली शीट, पाइप और ग्रिल के लिए ठीक है, 3.15 mm एंगल और गेट के रोज़ के काम का साइज़ है, और 4 mm बड़ी मशीन पर मोटी प्लेट के लिए।",
    ),
    example: worked(rateOf("welding-rods", "kg"), (r) => b(`At that rate, a 5 kg box comes to about ${costOf(r, 5)}.`, `इस रेट पर 5 किलो का डिब्बा लगभग ${costOf(r, 5)} का पड़ता है।`)),
    grids: [
      {
        head: [b("Rod", "रॉड"), b("Usual current, E6013", "आम करंट, E6013"), b("Lengths in IS 814", "IS 814 में लंबाई"), b("Steel thickness", "स्टील की मोटाई")],
        rows: [
          ["2.5 mm", "60–90 A", b("250, 300, 350 mm", "250, 300, 350 mm"), b("about 2 to 3 mm", "लगभग 2 से 3 mm")],
          ["3.15 mm", "90–130 A", b("350, 450 mm", "350, 450 mm"), b("about 3 to 6 mm", "लगभग 3 से 6 mm")],
          ["4.0 mm", "130–180 A", b("350, 450 mm", "350, 450 mm"), b("6 mm and above", "6 mm और ज़्यादा")],
        ],
      },
    ],
    note: b(
      "Makers print their own current range on the packet: follow that one. E7018 rods need dry storage and run at a different current.",
      "हर कंपनी पैकेट पर अपनी करंट रेंज छापती है: वही मानिए। E7018 रॉड सूखी जगह रखनी पड़ती है और अलग करंट पर चलती है।",
    ),
  }),

  "cutting-discs-grinding-wheels": () => ({
    title: b("Highest safe speed by disc size", "डिस्क के साइज़ के हिसाब से सबसे ज़्यादा स्पीड"),
    lead: b(
      "A disc rated for 80 metres per second may turn at up to about 15,300 rpm in the 4 inch size and about 8,500 rpm in the 7 inch size. A bigger disc on a small, fast grinder can burst.",
      "80 मीटर प्रति सेकंड की डिस्क 4 इंच में ज़्यादा से ज़्यादा लगभग 15,300 rpm और 7 इंच में लगभग 8,500 rpm पर घूम सकती है। छोटी, तेज़ ग्राइंडर पर बड़ी डिस्क फट सकती है।",
    ),
    grids: [
      {
        head: [b("Disc", "डिस्क"), b("Inches", "इंच"), b("Highest speed at 80 m/s", "80 m/s पर सबसे ज़्यादा स्पीड")],
        rows: ([[100, "4"], [115, "4.5"], [125, "5"], [150, "6"], [180, "7"]] as const).map(([d, i]) => [`${d} mm`, i, `${n(Math.round((80 * 60000) / (Math.PI * d) / 100) * 100)} rpm`]),
      },
    ],
    note: b(
      "The speed printed on the disc is the limit. Keep the guard on, wear eye protection, and match the hole of the disc to the grinder.",
      "डिस्क पर छपी स्पीड ही हद है। गार्ड लगा रहने दीजिए, चश्मा पहनिए और डिस्क का छेद ग्राइंडर से मिलाइए।",
    ),
  }),

  "fasteners-nails": () => {
    /** Length in inches with the thinner and the thicker usual wire, in mm. */
    const nails: [number, string, number, string, number][] = [
      [1, "16 SWG", 1.63, "14 SWG", 2.03],
      [2, "12 SWG", 2.64, "10 SWG", 3.25],
      [3, "10 SWG", 3.25, "8 SWG", 4.06],
      [4, "8 SWG", 4.06, "6 SWG", 4.88],
      [5, "6 SWG", 4.88, "5 SWG", 5.38],
      [6, "6 SWG", 4.88, "4 SWG", 5.89],
    ];
    return {
      title: b("How many nails in one kilo", "एक किलो में कितनी कील"),
      lead: b(
        `One kilo holds about ${n(nailCount(2, 2.64))} nails of 2 inch in 12 gauge, or about ${n(nailCount(4, 4.06))} of 4 inch in 8 gauge. A thicker nail of the same length means fewer in the kilo.`,
        `एक किलो में 2 इंच की 12 गेज कील लगभग ${n(nailCount(2, 2.64))} और 4 इंच की 8 गेज कील लगभग ${n(nailCount(4, 4.06))} आती हैं। उसी लंबाई में मोटी कील यानी किलो में कम गिनती।`,
      ),
      grids: [
        {
          head: [b("Length", "लंबाई"), b("Thinner nail", "पतली कील"), b("Per kg", "प्रति किलो"), b("Thicker nail", "मोटी कील"), b("Per kg", "प्रति किलो")],
          rows: nails.map(([l, g1, d1, g2, d2]) => [b(`${l} in`, `${l} इंच`), g1, n(nailCount(l, d1)), g2, n(nailCount(l, d2))]),
        },
      ],
      note: b(
        "Worked out from the wire and the length, with 5% for the head. Counts vary from maker to maker.",
        "तार की मोटाई और लंबाई से निकाला हुआ हिसाब, माथे का 5% जोड़कर। गिनती हर कंपनी में थोड़ी अलग होती है।",
      ),
    };
  },

  "pigeon-nets": () => {
    const r = rateOf("pigeon-nets", "sq m");
    const gaps: [number, number][] = [[4, 4], [6, 4], [8, 5], [10, 8], [20, 10]];
    const net = (w: number, h: number) => (w + 1) * (h + 1);
    return {
      title: b("Net to buy for a window or balcony", "खिड़की या बालकनी के लिए कितनी जाली"),
      lead: b(
        "Add 6 inches on every side so the net can be pulled tight: a 6 x 4 ft window takes a 7 x 5 ft net, and a 10 x 8 ft balcony an 11 x 9 ft net.",
        "जाली कसकर तने, इसके लिए हर तरफ़ 6 इंच ज़्यादा लीजिए: 6 x 4 फीट की खिड़की में 7 x 5 फीट और 10 x 8 फीट की बालकनी में 11 x 9 फीट की जाली लगती है।",
      ),
      example: r
        ? b(
            `At that rate, the net for a 10 x 8 ft balcony comes to about ${costOf(r, net(10, 8) / SQ_FT)}. That is the net alone: we sell it cut to size and do not install it.`,
            `इस रेट पर 10 x 8 फीट की बालकनी की जाली लगभग ${costOf(r, net(10, 8) / SQ_FT)} की पड़ती है। यह सिर्फ़ जाली का है: हम नाप से काटकर बेचते हैं, लगाते नहीं।`,
          )
        : undefined,
      grids: [
        costed(
          {
            head: [b("Opening", "खुली जगह"), b("Net to buy", "कितनी जाली"), b("Area", "क्षेत्रफल")],
            rows: gaps.map(([w, h]) => [b(`${w} x ${h} ft`, `${w} x ${h} फीट`), b(`${w + 1} x ${h + 1} ft`, `${w + 1} x ${h + 1} फीट`), b(`${net(w, h)} sq ft`, `${net(w, h)} वर्ग फीट`)]),
          },
          r,
          gaps.map(([w, h]) => net(w, h) / SQ_FT),
          b("Approx. cost of the net", "जाली की लगभग लागत"),
        ),
      ],
      note: plus(b("Hooks, border rope and fitting are separate.", "हुक, किनारे की रस्सी और लगाने का खर्च अलग है।"), r),
    };
  },

  "pigeon-spikes": () => ({
    title: b("How many spike strips for a ledge", "छज्जे के लिए कितनी स्पाइक पट्टियाँ"),
    example: worked(rateOf("pigeon-spikes", "metre", "plastic"), (plastic) => {
      const steel = rateOf("pigeon-spikes", "metre", "SS");
      return b(
        `One row on a 10 m ledge comes to about ${costOf(plastic, 10)} in plastic${steel ? ` or ${costOf(steel, 10)} in stainless steel` : ""}.`,
        `10 मीटर के छज्जे पर एक पंक्ति प्लास्टिक में लगभग ${costOf(plastic, 10)}${steel ? ` या स्टेनलेस स्टील में ${costOf(steel, 10)}` : ""} की पड़ती है।`,
      );
    }),
    lead: b(
      "A strip is 30 cm long and a pack of 10 strips covers 3 m. A wide ledge needs a second row, or birds sit behind the first.",
      "एक पट्टी 30 cm की होती है और 10 पट्टियों का पैक 3 मीटर ढकता है। छज्जा चौड़ा हो तो दूसरी पंक्ति लगाइए, वरना पक्षी पहली पंक्ति के पीछे बैठ जाते हैं।",
    ),
    grids: [
      {
        head: [b("Ledge", "छज्जा"), b("Strips, one row", "पट्टियाँ, एक पंक्ति"), b("Packs of 10", "10 के पैक"), b("Strips, two rows", "पट्टियाँ, दो पंक्ति")],
        rows: [1, 3, 5, 10, 20].map((l) => [b(`${l} m`, `${l} मीटर`), String(up(l / 0.3)), String(up(up(l / 0.3) / 10)), String(2 * up(l / 0.3))]),
      },
    ],
    note: b("Plastic and stainless steel strips are sold by the running metre, so ask for the length you measured.", "प्लास्टिक और स्टेनलेस स्टील दोनों पट्टियाँ मीटर के हिसाब से बिकती हैं, इसलिए जितना नापा है उतने मीटर माँगिए।"),
  }),

  "safety-net": () => {
    const r = rateOf("safety-net", "sq m");
    const sides: [number, number][] = [[10, 5], [10, 10], [20, 10], [30, 15]];
    return {
      title: b("How many nets for a building side", "इमारत की एक तरफ़ के लिए कितने नेट"),
      lead: b(
        "One net is 5 x 10 m: 50 sq m, about 538 sq ft. A building side 20 m long and 10 m high takes four nets edge to edge.",
        "एक नेट 5 x 10 मीटर का होता है: 50 वर्ग मीटर, लगभग 538 वर्ग फीट। 20 मीटर लंबी और 10 मीटर ऊँची दीवार में किनारे से किनारा मिलाकर चार नेट लगते हैं।",
      ),
      example: r
        ? b(`At that rate, one 5 x 10 m net comes to about ${costOf(r, 50)}.`, `इस रेट पर 5 x 10 मीटर का एक नेट लगभग ${costOf(r, 50)} का पड़ता है।`)
        : undefined,
      grids: [
        costed(
          {
            head: [b("Side, length x height", "दीवार, लंबाई x ऊँचाई"), b("Area", "क्षेत्रफल"), b("Nets of 5 x 10 m", "5 x 10 मीटर के नेट")],
            rows: sides.map(([l, h]) => [b(`${l} x ${h} m`, `${l} x ${h} मीटर`), b(`${n(l * h)} sq m`, `${n(l * h)} वर्ग मीटर`), String(up((l * h) / 50))]),
          },
          r,
          sides.map(([l, h]) => up((l * h) / 50) * 50),
        ),
      ],
      note: plus(
        b(
          "Overlap the nets where they join, which can add one or more. This net holds falling debris. It is not personnel fall protection.",
          "जोड़ पर नेट एक-दूसरे पर चढ़ाइए, जिससे एक या ज़्यादा नेट बढ़ सकते हैं। यह नेट गिरता मलबा रोकता है। यह लोगों को गिरने से बचाने का साधन नहीं है।",
        ),
        r,
      ),
    };
  },
};

/** Nails in a kilo: a steel round of that length, with 5% for the head, rounded as a count is said. */
export function nailCount(inches: number, wire: number): number {
  const count = 0.95 / (roundKg(wire) * inches * 0.0254);
  return count >= 1000 ? Math.round(count / 50) * 50 : count >= 100 ? Math.round(count / 10) * 10 : Math.round(count);
}

export const sizeTableSlugs = Object.keys(tables);

/** The size table of a product, or null when there is nothing useful to tabulate. */
export function sizeTable(slug: string): SizeTable | null {
  return tables[slug]?.() ?? null;
}

/** The worked cost of a product as a sentence of its own, for the rate list: "One 12 m rod of 12 mm comes to about ₹585–770." */
export function workedCost(slug: string): Bi | null {
  const e = sizeTable(slug)?.example;
  if (!e) return null;
  const first = (s: string, end: string) => s.split(new RegExp(`(?<=${end}) `))[0];
  const en = first(e.en, "\\.").replace(/^At that rate, |^That is /, "");
  return b(en[0].toUpperCase() + en.slice(1), first(e.hi, "।").replace(/^इस रेट पर |^यानी /, ""));
}

/* The /indore/* pages ------------------------------------------------------------------------------- */

/** Outside diameter (least and most) and wall in mm, medium and heavy class: IS 1239 Part 1:2004, Tables 4 and 5. */
export const PIPE_MM: [string, Bi, number, number, number, number][] = [
  ["1/2", b("aadha", "आधा"), 21.0, 21.8, 2.6, 3.2],
  ["3/4", b("paun", "पौन"), 26.5, 27.3, 2.6, 3.2],
  ["1", b("ek", "एक"), 33.3, 34.2, 3.2, 4.0],
  ["1.25", b("sawa", "सवा"), 42.0, 42.9, 3.2, 4.0],
  ["1.5", b("dedh", "डेढ़"), 47.9, 48.8, 3.2, 4.0],
  ["2", b("do", "दो"), 59.7, 60.8, 3.6, 4.5],
  ["2.5", b("dhai", "ढाई"), 75.3, 76.6, 3.6, 4.5],
  ["3", b("teen", "तीन"), 88.0, 89.5, 4.0, 4.8],
  ["4", b("chaar", "चार"), 113.1, 115.0, 4.5, 5.4],
  ["5", b("paanch", "पाँच"), 138.5, 140.8, 4.8, 5.4],
  ["6", b("chhah", "छह"), 163.9, 166.5, 4.8, 5.4],
];

/** Rod sizes with the sut they are asked for by, as in the TMT weight chart guide. */
export const RODS: [number, number][] = [[6, 2], [8, 2.5], [10, 3], [12, 4], [16, 5], [20, 6], [25, 8], [32, 10]];

const span = (r: { low: number; high: number }, unit = 1) => `₹${n(r.low * unit)}–${n(r.high * unit)}`;
type Dated = NonNullable<ReturnType<typeof marketRate>>;
/** Costs from a dated market rate say so twice: in the column heading and under the table. */
const datedCost = (r: Dated): Bi => b(`Cost at the ${formatDay(r.asOf, false)} rate`, `${formatDay(r.asOf, true)} के भाव पर लागत`);
const marketNote = (r: Dated): Bi =>
  b(
    `Costs are worked out from the Indore market rate of ${formatDay(r.asOf, false)}. They are a guide, not a quote${r.state === "past" ? ", and the rate may have changed since" : ""}.`,
    `लागत ${formatDay(r.asOf, true)} के इंदौर बाज़ार भाव से निकाली है। यह अंदाज़ा है, कोटेशन नहीं${r.state === "past" ? ", और उसके बाद भाव बदल सकता है" : ""}।`,
  );
const HUNDRED_FT = 100 * FT;
/** 12 x 14 barbed wire with a barb every 75 mm, in grams per metre. */
const KATA = BARBED_G.find(([line, barb, gap]) => line === 2.5 && barb === 2 && gap === 75)!;

const indore: Record<string, () => SizeTable> = {
  "tmt-bars": () => {
    const r = marketRate("tmt-bars");
    const rod = (d: number) => roundKg(d) * 12;
    const head = [b("Size", "साइज़"), b("Sut", "सूत"), b("One 12 m rod (kg)", "12 मीटर की एक छड़ (किलो)")];
    const rows = RODS.map(([d, sut]) => [`${d} mm`, String(sut), kg(rod(d))]);
    if (!r)
      return {
        title: b("Sariya weight by size: what one rod weighs", "साइज़ के हिसाब से सरिया: एक छड़ का वज़न"),
        lead: b(
          `Sariya is sold by weight. One 12 mm rod of 12 m weighs ${kg(rod(12))} kg, so its cost is ${kg(rod(12))} times the rate per kg in your quotation.`,
          `सरिया वज़न से बिकता है। 12 mm की 12 मीटर की एक छड़ ${kg(rod(12))} किलो की होती है, यानी उसकी लागत कोटेशन के प्रति किलो रेट का ${kg(rod(12))} गुना है।`,
        ),
        grids: [{ head: [...head, b("Rods in 1 tonne", "1 टन में छड़ें")], rows: rows.map((row, i) => [...row, String(Math.round(1000 / rod(RODS[i][0])))]) }],
        note: b(
          "Weights are for rods of 12 m. The weighed quantity on the bill is the one that counts.",
          "वज़न 12 मीटर की छड़ का है। बिल पर तौला हुआ वज़न ही माना जाता है।",
        ),
      };
    const past = r.state === "past";
    return {
      title: b("Sariya rate by size: what one rod costs", "साइज़ के हिसाब से सरिया रेट: एक छड़ कितने की"),
      lead: b(
        `${past ? "An example at an earlier rate, not today's: on" : "On"} ${formatDay(r.asOf, false)} sariya in Indore ran about ${span(r)} per kg. At that rate one 12 mm rod of 12 m, which weighs ${kg(rod(12))} kg, costs about ${costOf(r, rod(12))}. By weight it is ${span(r, 100)} a quintal and ${span(r, 1000)} a tonne.`,
        `${past ? "यह पहले के भाव का उदाहरण है, आज का भाव नहीं: " : ""}${formatDay(r.asOf, true)} को इंदौर में सरिया लगभग ${span(r)} प्रति किलो था। उस भाव पर 12 mm की 12 मीटर की एक छड़, जिसका वज़न ${kg(rod(12))} किलो है, लगभग ${costOf(r, rod(12))} की पड़ती है। वज़न से देखें तो ${span(r, 100)} प्रति क्विंटल और ${span(r, 1000)} प्रति टन।`,
      ),
      grids: [{ head: [...head, datedCost(r)], rows: rows.map((row, i) => [...row, costOf(r, rod(RODS[i][0]))]) }],
      note: b(
        `${marketNote(r).en} One range covers all sizes: thin rods of 6 and 8 mm usually sit at its upper end.`,
        `${marketNote(r).hi} एक ही रेंज सब साइज़ के लिए है: 6 और 8 mm का पतला सरिया आम तौर पर इसके ऊपरी हिस्से में रहता है।`,
      ),
    };
  },

  "chain-link-fencing-jaali": () => {
    const r = marketRate("chain-link-fencing-jaali");
    const weight = (ft: number, wire: number) => chainLinkKg(50, wire) * ft * FT * HUNDRED_FT;
    const grids = [2.5, 3].map((wire) => ({
      caption: b(`100 ft in ${wire} mm wire, 2 inch mesh`, `${wire} mm तार की 100 फीट जाली, 2 इंच खाना`),
      head: [b("Height", "ऊँचाई"), b("Weight (kg)", "वज़न (किलो)"), ...(r ? [datedCost(r)] : [])],
      rows: [4, 5, 6, 8].map((ft) => [b(`${ft} ft`, `${ft} फीट`), kg(weight(ft, wire)), ...(r ? [costOf(r, weight(ft, wire))] : [])]),
    }));
    const extra = b("Jali only: posts, binding wire, concrete and labour are extra.", "सिर्फ़ जाली का हिसाब: पोस्ट, बाइंडिंग तार, कंक्रीट और मज़दूरी अलग।");
    if (!r)
      return {
        title: b("What 100 ft of chain link jali weighs", "100 फीट चेन लिंक जाली का वज़न"),
        lead: b(
          `Chain link is sold by weight. 100 ft of jali 5 ft high in 2 inch mesh weighs about ${kg(weight(5, 3))} kg in 3 mm wire and ${kg(weight(5, 2.5))} kg in 2.5 mm wire. Multiply by the rate per kg in your quotation.`,
          `चेन लिंक जाली वज़न से बिकती है। 2 इंच खाने की 5 फीट ऊँची 100 फीट जाली 3 mm तार में लगभग ${kg(weight(5, 3))} किलो और 2.5 mm तार में ${kg(weight(5, 2.5))} किलो की होती है। इसे कोटेशन के प्रति किलो रेट से गुणा कीजिए।`,
        ),
        grids,
        note: extra,
      };
    const past = r.state === "past";
    return {
      title: b("What 100 ft of chain link jali costs", "100 फीट चेन लिंक जाली कितने की"),
      lead: b(
        `${past ? "An example at an earlier rate, not today's: at" : "At"} ${span(r)} per kg, the Indore market rate of ${formatDay(r.asOf, false)}, 100 ft of jali 5 ft high in 2 inch mesh and 3 mm wire weighs about ${kg(weight(5, 3))} kg and costs about ${costOf(r, weight(5, 3))}. In 2.5 mm wire it is about ${kg(weight(5, 2.5))} kg and ${costOf(r, weight(5, 2.5))}.`,
        `${past ? "यह पहले के भाव का उदाहरण है, आज का भाव नहीं: " : ""}${formatDay(r.asOf, true)} के इंदौर बाज़ार भाव ${span(r)} प्रति किलो पर 2 इंच खाने और 3 mm तार की 5 फीट ऊँची 100 फीट जाली लगभग ${kg(weight(5, 3))} किलो की होती है और लगभग ${costOf(r, weight(5, 3))} की पड़ती है। 2.5 mm तार में यही जाली लगभग ${kg(weight(5, 2.5))} किलो और ${costOf(r, weight(5, 2.5))} की।`,
      ),
      grids,
      note: b(`${extra.en} ${marketNote(r).en}`, `${extra.hi} ${marketNote(r).hi}`),
    };
  },

  "barbed-wire": () => {
    const r = rateOf("barbed-wire", "kg");
    const [, , , lo, hi] = KATA;
    const plots: [Bi, number][] = [
      [b("100 x 100 ft", "100 x 100 फीट"), 4 * HUNDRED_FT],
      [b("1 acre", "1 एकड़"), squareBoundary(1)],
      [b("2 acres", "2 एकड़"), squareBoundary(2)],
      [b("5 acres", "5 एकड़"), squareBoundary(5)],
    ];
    const wire = (side: number) => round5((side * 4) / 2) * 2;
    const kilos = (side: number) => [(wire(side) * lo) / 1000, (wire(side) * hi) / 1000];
    const coils = (side: number) => kilos(side).map((k) => up(k / 25));
    const money = (side: number) => (r ? `₹${n(tidy(r.low * kilos(side)[0]))}–${n(tidy(r.high * kilos(side)[1]))}` : "");
    const [, acre] = plots[1];
    const both = ([a, c]: number[]) => (a === c ? String(a) : `${a}–${c}`);
    return {
      title: b("Kata taar for your plot: metres, kilos, cost", "आपके प्लॉट के लिए कांटेदार तार: मीटर, किलो, लागत"),
      lead: b(
        `Four lines of 12 x 14 kata taar around a square one-acre plot take about ${n(wire(acre))} m of wire, ${kilos(acre).map(Math.round).join(" to ")} kg.${r ? ` At ${span(r)} per kg that is about ${money(acre)}.` : ""}`,
        `एक एकड़ के चौकोर प्लॉट पर 12 x 14 कांटेदार तार की चार लाइन में लगभग ${n(wire(acre))} मीटर तार लगता है, यानी ${kilos(acre).map(Math.round).join(" से ")} किलो।${r ? ` ${span(r)} प्रति किलो पर यह लगभग ${money(acre)} का पड़ता है।` : ""}`,
      ),
      grids: [
        {
          caption: b("Four lines, two-strand 12 x 14, a barb every 75 mm", "चार लाइन, दो तार वाला 12 x 14, हर 75 mm पर काँटा"),
          head: [b("Square plot", "चौकोर प्लॉट"), b("Wire (m)", "तार (मीटर)"), b("Weight (kg)", "वज़न (किलो)"), b("25 kg coils", "25 किलो की कॉइल"), ...(r ? [COST] : [])],
          rows: plots.map(([name, side]) => [name, n(wire(side)), kilos(side).map(Math.round).join("–"), both(coils(side)), ...(r ? [money(side)] : [])]),
        },
      ],
      note: plus(
        b(
          "Wire only: posts, binding wire and labour are extra. For five lines add a quarter. A long, narrow plot has a longer boundary than a square one of the same area.",
          "सिर्फ़ तार का हिसाब: पोस्ट, बाइंडिंग तार और मज़दूरी अलग। पाँच लाइन के लिए एक चौथाई और जोड़िए। लंबे-पतले प्लॉट की बाउंड्री उतने ही बड़े चौकोर प्लॉट से ज़्यादा होती है।",
        ),
        r,
      ),
    };
  },

  fencing: () => {
    const jali = rateOf("chain-link-fencing", "kg");
    const kata = rateOf("barbed-wire", "kg");
    const jhatka = rateOf("jhatka-machine-fencing-wire", "kg");
    const angle = rateOf("ms-angles", "kg");
    const jaliKg = chainLinkKg(50, 3) * 5 * FT * HUNDRED_FT;
    const lines = 4 * HUNDRED_FT;
    const [kataLo, kataHi] = [(lines * KATA[3]) / 1000, (lines * KATA[4]) / 1000];
    const jhatkaKg = lines * roundKg(1.5);
    // A post every 10 ft, 7 ft long, 2 ft of it in the ground: the same plan as the farm fencing guide.
    const posts = 100 / 10 + 1;
    const postKg = posts * 7 * FT * 3.0;
    const kataCost = kata ? `₹${n(tidy(kata.low * kataLo))}–${n(tidy(kata.high * kataHi))}` : "–";
    const cost = (r: Rate | null, w: number) => (r ? costOf(r, w) : "–");
    return {
      title: b("What 100 ft of each fence takes and costs", "100 फीट फेंस में क्या लगता है और कितने का"),
      lead: !jali || !kata || !angle ? b(
        `For 100 ft of boundary, chain link jali 5 ft high takes about ${kg(jaliKg)} kg and four lines of barbed wire ${Math.round(kataLo)} to ${Math.round(kataHi)} kg. Angle posts every 10 ft add about ${kg(postKg)} kg to either.`,
        `100 फीट बाउंड्री के लिए 5 फीट ऊँची चेन लिंक जाली लगभग ${kg(jaliKg)} किलो और कांटेदार तार की चार लाइन ${Math.round(kataLo)} से ${Math.round(kataHi)} किलो लगती है। हर 10 फीट पर एंगल पोस्ट इनमें लगभग ${kg(postKg)} किलो और जोड़ते हैं।`,
      ) : b(
        `For 100 ft of boundary, chain link jali 5 ft high comes to about ${cost(jali, jaliKg)} and four lines of barbed wire to about ${kataCost}. Angle posts every 10 ft add about ${cost(angle, postKg)} to either.`,
        `100 फीट बाउंड्री के लिए 5 फीट ऊँची चेन लिंक जाली लगभग ${cost(jali, jaliKg)} की और कांटेदार तार की चार लाइन लगभग ${kataCost} की पड़ती है। हर 10 फीट पर एंगल पोस्ट इनमें लगभग ${cost(angle, postKg)} और जोड़ते हैं।`,
      ),
      grids: [
        {
          head: [b("Material", "सामान"), b("For 100 ft", "100 फीट के लिए"), b("Weight (kg)", "वज़न (किलो)"), COST],
          rows: [
            [b("Chain link jali, 5 ft high, 2 inch mesh, 3 mm wire", "चेन लिंक जाली, 5 फीट ऊँची, 2 इंच खाना, 3 mm तार"), b("500 sq ft", "500 वर्ग फीट"), kg(jaliKg), cost(jali, jaliKg)],
            [b("Barbed wire, 4 lines, 12 x 14", "कांटेदार तार, 4 लाइन, 12 x 14"), b(`${Math.round(lines)} m`, `${Math.round(lines)} मीटर`), `${Math.round(kataLo)}–${Math.round(kataHi)}`, kataCost],
            [b("Jhatka wire, 4 lines, 1.5 mm", "झटका तार, 4 लाइन, 1.5 mm"), b(`${Math.round(lines)} m`, `${Math.round(lines)} मीटर`), kg(jhatkaKg), cost(jhatka, jhatkaKg)],
            [b("MS angle posts, 40 x 40 x 5 mm, 7 ft", "एमएस एंगल पोस्ट, 40 x 40 x 5 mm, 7 फीट"), b(`${posts} posts`, `${posts} पोस्ट`), kg(postKg), cost(angle, postKg)],
          ],
        },
      ],
      note: plus(
        b(
          "Material only. Binding wire, concrete for the posts, gates and labour are extra; a jhatka fence also needs the machine, insulators and an earth rod.",
          "सिर्फ़ सामान का हिसाब। बाइंडिंग तार, पोस्ट का कंक्रीट, गेट और मज़दूरी अलग; झटका फेंस में मशीन, इंसुलेटर और अर्थिंग रॉड भी लगती है।",
        ),
        jali ?? kata ?? angle,
      ),
    };
  },

  "ms-angles-channels": () => {
    const items: [Bi, string, number][] = [
      [b("Round bar, 16 mm", "गोल सरिया, 16 mm"), "ms-round-bars", roundKg(16) * 6],
      [b("Flat, 50 x 6 mm", "फ्लैट, 50 x 6 mm"), "ms-flats", flatKg(50, 6) * 6],
      [b("Bright bar, 20 mm", "ब्राइट बार, 20 mm"), "bright-bars", roundKg(20) * 6],
      [b("Angle, 50 x 50 x 6 mm", "एंगल, 50 x 50 x 6 mm"), "ms-angles", 4.5 * 6],
      [b("Channel, 100 x 50 mm", "चैनल, 100 x 50 mm"), "ms-channels", 9.56 * 6],
      [b("I-beam, 200 x 100 mm", "आई-बीम, 200 x 100 mm"), "ms-i-beams-joists", 24.2 * 6],
    ];
    const cost = (slug: string, w: number) => {
      const r = rateOf(slug, "kg");
      return r ? [span(r), costOf(r, w)] : ["–", "–"];
    };
    return {
      title: b("One 6 m length of each section, side by side", "हर सेक्शन की 6 मीटर की एक लंबाई, साथ-साथ"),
      lead: b(
        `Every section is sold by the kilo, so weight decides the bill more than the rate does. A 6 m length of 50 x 50 x 6 mm angle is ${kg(items[3][2])} kg, about ${cost(...(items[3].slice(1) as [string, number]))[1]}; a 200 x 100 mm beam is ${kg(items[5][2])} kg, about ${cost(...(items[5].slice(1) as [string, number]))[1]}.`,
        `हर सेक्शन किलो से बिकता है, इसलिए बिल पर रेट से ज़्यादा असर वज़न का पड़ता है। 50 x 50 x 6 mm एंगल की 6 मीटर लंबाई ${kg(items[3][2])} किलो की है, लगभग ${cost(...(items[3].slice(1) as [string, number]))[1]}; 200 x 100 mm बीम ${kg(items[5][2])} किलो की, लगभग ${cost(...(items[5].slice(1) as [string, number]))[1]}।`,
      ),
      grids: [
        {
          head: [b("Section", "सेक्शन"), b("6 m length (kg)", "6 मीटर (किलो)"), b("Approx. rate per kg", "लगभग रेट प्रति किलो"), b("Approx. cost of 6 m", "6 मीटर की लगभग लागत")],
          rows: items.map(([name, slug, w]) => [name, kg(w), ...cost(slug, w)]),
        },
      ],
      note: b(
        `Weights are from IS 808:1989 for angle, channel and beam, and from the size for the rest. ${COST_NOTE.en}`,
        `एंगल, चैनल और बीम का वज़न IS 808:1989 से, बाकी का साइज़ से। ${COST_NOTE.hi}`,
      ),
    };
  },

  "ms-gi-pipes": () => ({
    title: b("Pipe sizes in inches and mm, and what they are called", "पाइप के साइज़ इंच और mm में, और बोलचाल के नाम"),
    lead: b(
      "Pipe is named by its bore, not its outside. A 1 inch (ek inch) pipe is 33.3 to 34.2 mm across the outside, and a 2 inch (do inch) pipe 59.7 to 60.8 mm. Measure across the outside with a caliper, or wrap a tape round the pipe and divide by 3.14, then read the size here.",
      "पाइप का नाम उसके बोर से होता है, बाहरी नाप से नहीं। 1 इंच का पाइप बाहर से 33.3 से 34.2 mm होता है और 2 इंच का 59.7 से 60.8 mm। बाहर का व्यास कैलिपर से नापिए, या फीता पाइप के चारों ओर लपेटकर नाप को 3.14 से भाग दीजिए, और साइज़ यहाँ देखिए।",
    ),
    grids: [
      {
        head: [b("Pipe", "पाइप"), b("Outside (mm)", "बाहरी व्यास (mm)"), b("Wall, medium (mm)", "दीवार, मीडियम (mm)"), b("Wall, heavy (mm)", "दीवार, हेवी (mm)")],
        rows: PIPE_MM.map(([inch, name, lo, hi, medium, heavy], i) => [b(`${inch} in, ${PIPE_KG[i][0]} mm (${name.en})`, `${inch} इंच, ${PIPE_KG[i][0]} mm (${name.hi})`), `${lo.toFixed(1)}–${hi.toFixed(1)}`, medium.toFixed(1), heavy.toFixed(1)]),
      },
    ],
    note: b(
      "From IS 1239 Part 1:2004, medium and heavy class, for black and galvanised pipe. Square and rectangular tube is sold by its outside size and wall.",
      "IS 1239 भाग 1:2004 से, मीडियम और हेवी क्लास, काला और गैल्वनाइज़्ड पाइप। चौकोर और आयताकार ट्यूब बाहरी नाप और दीवार की मोटाई से बिकती है।",
    ),
  }),

  "gi-wire": () => {
    const kinds: [Bi, Bi, string, number][] = [
      [b("GI wire, 10 gauge (3.25 mm)", "जीआई तार, 10 गेज (3.25 mm)"), b("Chain link tension wire", "चेन लिंक का टेंशन तार"), "gi-wire", 3.25],
      [b("GI wire, 12 gauge (2.64 mm)", "जीआई तार, 12 गेज (2.64 mm)"), b("Tying a fence to its posts", "फेंस को पोस्ट से बाँधना"), "gi-wire", 2.64],
      [b("GI wire, 16 gauge (1.63 mm)", "जीआई तार, 16 गेज (1.63 mm)"), b("Hanging, light tying", "लटकाना, हल्की बँधाई"), "gi-wire", 1.63],
      [b("Jhatka wire, 1.5 mm", "झटका तार, 1.5 mm"), b("Jhatka fence lines", "झटका फेंस की लाइन"), "jhatka-machine-fencing-wire", 1.5],
      [b("Binding wire, 18 gauge (1.22 mm)", "बाइंडिंग तार, 18 गेज (1.22 mm)"), b("Tying sariya", "सरिया बाँधना"), "binding-wire", 1.22],
    ];
    const kata = rateOf("barbed-wire", "kg");
    const run = (d: number) => String(Math.round(1 / roundKg(d)));
    const gi = rateOf("gi-wire", "kg");
    return {
      title: b("Which wire, how far it runs, what 100 m costs", "कौन-सा तार, कितना चलता है, 100 मीटर कितने का"),
      lead: b(
        `One kilo of 12 gauge GI wire runs about ${run(2.64)} m; the same kilo of 18 gauge binding wire runs about ${run(1.22)} m.${gi ? ` At ${span(gi)} per kg, 100 m of 12 gauge GI wire comes to about ${costOf(gi, roundKg(2.64) * 100)}.` : ""}`,
        `12 गेज जीआई तार का एक किलो लगभग ${run(2.64)} मीटर चलता है; 18 गेज बाइंडिंग तार का एक किलो लगभग ${run(1.22)} मीटर।${gi ? ` ${span(gi)} प्रति किलो पर 12 गेज जीआई तार का 100 मीटर लगभग ${costOf(gi, roundKg(2.64) * 100)} का पड़ता है।` : ""}`,
      ),
      grids: [
        {
          head: [b("Wire", "तार"), b("For", "किस काम का"), b("1 kg runs (m)", "1 किलो में (मीटर)"), b("Rate per kg", "रेट प्रति किलो"), b("Approx. cost of 100 m", "100 मीटर की लगभग लागत")],
          rows: [
            ...kinds.map(([name, use, slug, d]) => {
              const r = rateOf(slug, "kg");
              return [name, use, run(d), r ? span(r) : "–", r ? costOf(r, roundKg(d) * 100) : "–"];
            }),
            [
              b("Barbed wire, 12 x 14", "कांटेदार तार, 12 x 14"),
              b("Boundary", "बाउंड्री"),
              `${Math.round(1000 / KATA[4])}–${Math.round(1000 / KATA[3])}`,
              kata ? span(kata) : "–",
              kata ? `₹${n(tidy((kata.low * KATA[3]) / 10))}–${n(tidy((kata.high * KATA[4]) / 10))}` : "–",
            ],
          ],
        },
      ],
      note: plus(b("Weight per metre is the diameter in mm squared, divided by 162; barbed wire is from IS 278.", "प्रति मीटर वज़न = व्यास (mm) का वर्ग ÷ 162; कांटेदार तार IS 278 से।"), gi),
    };
  },

  "construction-hardware": () => {
    const tools: [Bi, Bi, string][] = [
      [b("Crowbar (sabbal)", "सब्बल (क्रोबार)"), b("Lifting, prying, breaking", "उठाना, उखाड़ना, तोड़ना"), "sr-crowbar"],
      [b("Pickaxe head (geti)", "गेंती (पिकैक्स) हेड"), b("Hard ground, old plaster", "सख़्त ज़मीन, पुराना प्लास्टर"), "sr-pickaxe-geti"],
      [b("Faurdha (phawda) with handle", "दस्ते वाला फावड़ा (फौड़ा)"), b("Digging, moving soil", "खुदाई, मिट्टी खींचना"), "sr-hoe-faurdha-with-handle"],
      [b("Sledge hammer head (ghan)", "घन (स्लेज हैमर) हेड"), b("Breaking concrete, driving stakes", "कंक्रीट तोड़ना, खूँटे ठोकना"), "sr-sledge-hammer"],
    ];
    const rates = tools.map(([, , slug]) => rateOf(slug, "piece"));
    const known = rates.filter((r): r is Rate => !!r);
    const total = known.length === tools.length ? { low: known.reduce((s, r) => s + r.low, 0), high: known.reduce((s, r) => s + r.high, 0) } : null;
    const packs: [Bi, Bi, string, Unit, number, number][] = [
      [b("Cover blocks, 1,000 sq ft slab", "कवर ब्लॉक, 1,000 वर्ग फीट स्लैब"), b("110 pieces", "110 पीस"), "concrete-cover-block", "piece", 110, 110],
      [b("Binding wire, 1 tonne of sariya", "बाइंडिंग तार, 1 टन सरिया"), b("8–10 kg", "8–10 किलो"), "binding-wire", "kg", 8, 10],
      [b("Shikanja", "शिकंजा"), b("20 pieces", "20 पीस"), "santing-shikanja", "piece", 20, 20],
      [b("Wire nails", "तार की कील"), b("5 kg", "5 किलो"), "fasteners-nails", "kg", 5, 5],
      [b("Welding rods", "वेल्डिंग रॉड"), b("5 kg box", "5 किलो का डिब्बा"), "welding-rods", "kg", 5, 5],
      [b("Cutting discs", "कटिंग डिस्क"), b("10 pieces", "10 पीस"), "cutting-discs-grinding-wheels", "piece", 10, 10],
    ];
    const money = (r: Rate | null, lo: number, hi: number) => (r ? `₹${n(tidy(r.low * lo))}–${n(tidy(r.high * hi))}` : "–");
    return {
      title: b("What a set of site tools and supplies costs", "साइट के औज़ार और सामान कितने के"),
      lead: total
        ? b(
            `One sabbal, one geti, one phawda with its handle and one ghan come to about ${span(total)} together.`,
            `एक सब्बल, एक गेंती, दस्ते वाला एक फावड़ा और एक घन मिलाकर लगभग ${span(total)} के पड़ते हैं।`,
          )
        : b("The tools and supplies a small site buys, with the usual quantity.", "छोटी साइट पर लगने वाले औज़ार और सामान, आम मात्रा के साथ।"),
      grids: [
        {
          caption: b("Digging and breaking tools, one of each", "खुदाई और तोड़ने के औज़ार, एक-एक"),
          head: [b("Tool", "औज़ार"), b("For", "किस काम का"), COST],
          rows: tools.map(([name, use], i) => [name, use, rates[i] ? span(rates[i]) : "–"]),
        },
        {
          caption: b("Slab, shuttering and welding supplies", "स्लैब, शटरिंग और वेल्डिंग का सामान"),
          head: [b("Item", "आइटम"), b("Quantity", "मात्रा"), COST],
          rows: packs.map(([name, qty, slug, unit, lo, hi]) => [name, qty, money(rateOf(slug, unit), lo, hi)]),
        },
      ],
      note: plus(b("The pickaxe and the sledge hammer are heads only; ask us about handles.", "गेंती और घन के सिर्फ़ हेड हैं; दस्ते के लिए हमसे पूछिए।"), total ? known[0] : null),
    };
  },
};

export const indoreTableSlugs = Object.keys(indore);

/** The table of an /indore/* page, or null. */
export function indoreTable(slug: string): SizeTable | null {
  return indore[slug]?.() ?? null;
}
