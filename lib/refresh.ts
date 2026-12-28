import { unstable_cache } from "next/cache";
import { nextPriceChange } from "./prices.ts";

/**
 * Keeps a page ready-made until the next moment a price changes from "current" to "past" or runs out, then lets it be
 * rebuilt once. A page takes the shortest lifetime of anything it reads, so reading this one value sets it: a fixed
 * `export const revalidate` cannot, because it must be a number written in the file.
 *
 * The first person to open a page after that moment may still get the copy made before it, with its true date; the next
 * one gets the new page. A price changed in the sheet does not wait for this: the button builds the whole site.
 */
export async function refreshWhenPricesChange(): Promise<void> {
  const at = nextPriceChange();
  if (at === null) return;
  const seconds = Math.max(60, Math.ceil((at - Date.now()) / 1000));
  await unstable_cache(async () => at, ["next-price-change", String(at)], { revalidate: seconds })();
}
