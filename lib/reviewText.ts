/**
 * Google reviews are often typed one item to a line. This runs the lines on so a review takes less room: a line that
 * already ends in punctuation is followed by a space, any other by a comma. The customer's words are not touched.
 */
export function flowReview(text: string): string {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .reduce((out, line) => (out ? out + (/[.,;:!?…।]$/.test(out) ? " " : ", ") + line : line), "");
}
