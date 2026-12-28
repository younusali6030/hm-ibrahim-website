import { useSyncExternalStore } from "react";
import { cleanItem, MAX_ITEMS, type EnquiryItem, type SpecKey } from "./enquiry.ts";
import { quantityRange, trackEvent } from "./analytics.ts";
import { productName } from "../content/productNames.ts";

/**
 * The quotation list: what the visitor collected to ask about together. Kept on the visitor's own phone (localStorage)
 * so it survives a reload, the other language and coming back tomorrow. It holds products, sizes and quantities and the
 * delivery town. No name, no number, and no price: a rate saved last week must never look like today's.
 *
 * The product page, the header, the drawer and the quote form all read this one list.
 */
const KEY = "hmQuoteList";
const VERSION = 1;
const MAX_AGE_MS = 30 * 86400000;

export type ListItem = EnquiryItem & { id: string };
export type QuoteList = { items: ListItem[]; town: string };

const EMPTY: QuoteList = { items: [], town: "" };
let list: QuoteList = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

/** Same product, brand and choices: the same line. The quantity may differ. */
export function itemId(item: EnquiryItem): string {
  return [item.slug, item.brandId ?? "", ...item.specs.map((s) => `${s.k}=${s.en}`)].join("|");
}

/** Whatever is in storage becomes a usable list: damaged text, products no longer sold and month-old lists drop out. */
export function parseList(raw: string | null, now = Date.now()): QuoteList {
  try {
    const d = JSON.parse(raw ?? "null") as { v?: number; ts?: number; items?: unknown; town?: unknown } | null;
    if (!d || d.v !== VERSION || typeof d.ts !== "number" || now - d.ts > MAX_AGE_MS || !Array.isArray(d.items)) return EMPTY;
    const items = new Map<string, ListItem>();
    for (const r of d.items.slice(0, MAX_ITEMS)) {
      const item = cleanItem(r);
      if (item) items.set(itemId(item), { ...item, id: itemId(item) });
    }
    return { items: [...items.values()], town: typeof d.town === "string" ? d.town.slice(0, 80) : "" };
  } catch {
    return EMPTY;
  }
}

function load(): QuoteList {
  try {
    return parseList(localStorage.getItem(KEY));
  } catch {
    // Storage is blocked: the list lives as long as this page does.
    return list;
  }
}

function save(next: QuoteList): void {
  list = next;
  try {
    if (!next.items.length && !next.town) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, JSON.stringify({ v: VERSION, ts: Date.now(), town: next.town, items: next.items.map(({ id: _id, ...item }) => item) }));
  } catch {
    /* blocked or full: kept in memory */
  }
  listeners.forEach((l) => l());
}

/** The list as it is now. Read again before every change, so a second tab's items are not written over. */
function fresh(): QuoteList {
  loaded = true;
  const stored = load();
  // Storage that quietly keeps nothing (some private windows) must not empty the list in memory.
  return stored.items.length || !list.items.length || storageWorks() ? stored : list;
}
function storageWorks(): boolean {
  try {
    localStorage.setItem("hmTest", "1");
    localStorage.removeItem("hmTest");
    return true;
  } catch {
    return false;
  }
}

const about = (item: EnquiryItem, source: string) => ({ source, item_id: item.slug, item_name: productName(item.slug, "en"), item_brand: item.brandId ?? undefined, quantity_range: quantityRange(item.amount), unit: item.amount ? item.unit : undefined });

export function getList(): QuoteList {
  if (!loaded && typeof window !== "undefined") list = fresh();
  return list;
}

/** Has nothing been said about it yet beyond its name? */
const isBare = (i: EnquiryItem) => !i.brandId && !i.specs.length && !i.amount;

export type AddResult = "added" | "updated" | "full";

/**
 * Put an item on the list. The same line again takes the new quantity instead of appearing twice, and a fuller item
 * takes the place of the bare product name.
 */
export function addItem(raw: EnquiryItem, source: string): AddResult {
  const item = cleanItem(raw);
  if (!item) return "full";
  const now = fresh();
  const id = itemId(item);
  const at = now.items.findIndex((i) => i.id === id || (isBare(i) && i.slug === item.slug));
  if (at >= 0) {
    const old = now.items[at];
    // Asking about "TMT bars" when TMT bars with a quantity are already there adds nothing.
    const next = { ...item, id, ...(item.amount ? {} : { amount: old.amount, unit: old.unit }) };
    save({ ...now, items: now.items.map((i, n) => (n === at ? next : i)) });
    trackEvent("quote_update_item", about(next, source));
    return "updated";
  }
  if (now.items.length >= MAX_ITEMS) return "full";
  save({ ...now, items: [...now.items, { ...item, id }] });
  if (!now.items.length) trackEvent("quote_start", { source });
  trackEvent("quote_add_item", { ...about(item, source), item_count: now.items.length + 1 });
  return "added";
}

/** Change a line in place. If the change makes it equal to another line, the two become one. */
export function updateItem(id: string, change: Partial<EnquiryItem>, source: string): void {
  const now = fresh();
  const old = now.items.find((i) => i.id === id);
  if (!old) return;
  const { amount: _a, unit: _u, id: _i, ...rest } = old;
  const item = cleanItem("amount" in change ? { ...rest, ...change } : { ...old, ...change });
  if (!item) return;
  const next = { ...item, id: itemId(item) };
  save({ ...now, items: now.items.filter((i) => i.id === id || i.id !== next.id).map((i) => (i.id === id ? next : i)) });
  trackEvent("quote_update_item", about(next, source));
}

export function removeItem(id: string, source: string): void {
  const now = fresh();
  const old = now.items.find((i) => i.id === id);
  if (!old) return;
  save({ ...now, items: now.items.filter((i) => i.id !== id) });
  trackEvent("quote_remove_item", { ...about(old, source), item_count: now.items.length - 1 });
}

export function setTown(town: string): void {
  const now = fresh();
  const next = town.replace(/[\u0000-\u001f]/g, " ").slice(0, 80);
  if (next !== now.town) save({ ...now, town: next });
}

/** After the shop has the enquiry. The town stays for next time. */
export function clearItems(): void {
  save({ ...fresh(), items: [] });
}

export function subscribeList(l: () => void): () => void {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY && e.key !== null) return;
    list = load();
    l();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

/** The list, empty while the server renders and until the page has started. */
export function useQuoteList(): QuoteList {
  return useSyncExternalStore(subscribeList, getList, () => EMPTY);
}

/* What was chosen on a product page, kept for this tab so the Back button brings it back. ------------ */

export type Choices = {
  brandId: EnquiryItem["brandId"];
  /** The English words of each choice. */
  picks: Partial<Record<EnquiryItem["specs"][number]["k"], string>>;
  /** The question answered in the visitor's own words. */
  own?: SpecKey;
  note: string;
  amount: string;
  unit?: EnquiryItem["unit"];
  /** The line of the list being changed, when the visitor came from "Change". */
  editing?: string;
};
const picksKey = (slug: string) => `hmPicks:${slug}`;
export const CHOICES_EVENT = "hm:choices";

export function saveChoices(slug: string, c: Choices): void {
  try {
    sessionStorage.setItem(picksKey(slug), JSON.stringify(c));
  } catch {
    /* not kept: the page starts fresh next time */
  }
}
export function readChoices(slug: string): Choices | null {
  try {
    const c = JSON.parse(sessionStorage.getItem(picksKey(slug)) ?? "null") as Partial<Choices> | null;
    if (!c || typeof c !== "object") return null;
    const item = cleanItem({ slug, brandId: c.brandId, specs: Object.entries(c.picks ?? {}).map(([k, en]) => ({ k, en, hi: en, ...(k === c.own ? { own: true } : {}) })) as EnquiryItem["specs"], amount: c.amount, unit: c.unit });
    if (!item) return null;
    const own = item.specs.find((s) => s.own)?.k;
    return {
      brandId: item.brandId,
      ...(own ? { own } : {}),
      picks: Object.fromEntries(item.specs.map((s) => [s.k, s.en])),
      note: typeof c.note === "string" ? c.note.slice(0, 80) : "",
      amount: item.amount ?? "",
      unit: item.unit,
      editing: typeof c.editing === "string" ? c.editing : undefined,
    };
  } catch {
    return null;
  }
}

/** Open a line of the list on its product page: the page finds the line's choices waiting. */
export function editOnPage(item: ListItem): void {
  saveChoices(item.slug, {
    brandId: item.brandId,
    own: item.specs.find((s) => s.own)?.k,
    picks: Object.fromEntries(item.specs.filter((s) => s.k !== "note").map((s) => [s.k, s.en])),
    note: item.specs.find((s) => s.k === "note")?.en ?? "",
    amount: item.amount ?? "",
    unit: item.unit,
    editing: item.id,
  });
  window.dispatchEvent(new Event(CHOICES_EVENT));
}
