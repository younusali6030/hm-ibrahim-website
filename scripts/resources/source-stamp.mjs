/** One short code for everything the PDFs are built from. pdfs.mjs writes it down; tests/resources.test.mjs compares. */
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";

const root = path.resolve(import.meta.dirname, "../..");
const files = ["content/site.ts", "content/hi/site.ts", "content/press.ts", "lib/calculators.ts", "lib/weights.ts", "scripts/resources/pdfs.mjs", "public/diagrams/fence-parts-en.svg", "public/diagrams/fence-parts-hi.svg"];
export function sourceStamp() {
  const h = createHash("sha256");
  // Comments and blank lines do not reach a PDF, and the review count changes often without touching one.
  for (const f of files) h.update(fs.readFileSync(path.join(root, f), "utf8").replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, "").replace(/reviewCount: \d+,|rating: [\d.]+,/g, "").replace(/\s+/g, " "));
  return h.digest("hex").slice(0, 16);
}
