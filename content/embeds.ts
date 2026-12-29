import { calculatorCards } from "./calculators.ts";

/** Calculators other websites may show in a frame, at /embed/en/<id> and /embed/hi/<id>. The id is the calculator's own marker. */
export const embeds = calculatorCards.map((c) => ({ id: c.marker.replace(/^<!-- |-calculator -->$/g, ""), slug: c.slug, marker: c.marker, name: c.name }));
export type Embed = (typeof embeds)[number];

/** The code to paste. Plain HTML, no script. The line under it is a courtesy the other site may delete. */
export function embedCode(e: Embed, lang: "en" | "hi", origin: string): string {
  const hi = lang === "hi";
  const title = hi ? `${e.name.hi}: कैलकुलेटर` : `${e.name.en} calculator`;
  return `<iframe src="${origin}/embed/${lang}/${e.id}" title="${title}" width="100%" height="900" style="border:0;max-width:44rem" loading="lazy" allow="clipboard-write; web-share"></iframe>`;
}
