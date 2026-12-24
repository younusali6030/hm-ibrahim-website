const DARK = "#10171c";
const LIGHT = "#edf1f1";

function tile(fill: string): string {
  // Five rows of holes, each larger than the last, until the next surface takes over.
  const rows = [1.6, 3.2, 5, 6.8, 8.8];
  const holes = rows
    .flatMap((r, i) => (i % 2 ? [12] : [0, 24]).map((x) => `<circle cx='${x}' cy='${6 + i * 12}' r='${r}'/>`))
    .join("");
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='24' height='66' fill='${fill}'>${holes}<rect y='60' width='24' height='6'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** A strip of punched sheet between two surfaces. Decorative. */
export function Seam({ to }: { to: "dark" | "light" }) {
  const [from, into] = to === "dark" ? [LIGHT, DARK] : [DARK, LIGHT];
  return <div className="seam" aria-hidden="true" style={{ backgroundColor: from, backgroundImage: tile(into) }} />;
}
