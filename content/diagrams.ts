/** The shop's own drawings in public/diagrams, made by scripts/resources/diagrams.mjs. Each is 800 wide, in -en and -hi, as SVG and PNG. */
type Bi = { en: string; hi: string };
export const diagrams: { name: string; h: number; title: Bi; guide: string }[] = [
  { name: "fence-parts", h: 470, title: { en: "Parts of a chain link fence", hi: "चेन लिंक फेंस के हिस्से" }, guide: "farm-fencing-madhya-pradesh-posts-wire-angle-plan" },
  { name: "barbed-wire-parts", h: 400, title: { en: "Parts of a barbed wire", hi: "कांटेदार तार के हिस्से" }, guide: "how-barbed-wire-chain-link-are-made" },
  { name: "mesh-opening-and-pitch", h: 500, title: { en: "Clear opening or centre to centre", hi: "खुला खाना या बीच से बीच" }, guide: "weldmesh-weight-chart-size-guide" },
  { name: "perforated-hole-and-pitch", h: 440, title: { en: "Perforated sheet: hole and pitch", hi: "छेद वाली शीट: छेद और पिच" }, guide: "perforated-sheet-hole-patterns-open-area-guide" },
  { name: "expanded-metal-sizes", h: 470, title: { en: "Expanded metal: the four sizes", hi: "एक्सपैंडेड मेटल के चार नाप" }, guide: "expanded-metal-mesh-uses-types-indore" },
];
/** Height for a picture address such as /diagrams/fence-parts-hi.svg, so the page keeps its place while it loads. */
export const diagramHeight = (src: string) => diagrams.find((d) => src.startsWith(`/diagrams/${d.name}-`))?.h;
