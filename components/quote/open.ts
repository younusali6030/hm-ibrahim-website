export const QUOTE_EVENT = "hm:quote";

let opener: HTMLElement | null = null;
let ready = false;
let waiting: string | null = null;

/** Fetch the drawer as soon as a finger goes down, so it is there when the tap ends. */
export function warmQuote() {
  void import("./QuoteDrawer").catch(() => {});
}

/** Open the quotation list. `source` says which button did it. */
export function openQuote(source: string) {
  opener = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
  if (ready) window.dispatchEvent(new CustomEvent<string>(QUOTE_EVENT, { detail: source }));
  else waiting = source;
}

/** Called by QuoteHost once it listens. Returns a tap that came before that, or null. */
export function quoteReady(on: boolean): string | null {
  ready = on;
  const w = waiting;
  waiting = null;
  return on ? w : null;
}

/** Where the focus goes back to when the drawer closes. */
export const quoteOpener = () => opener;
