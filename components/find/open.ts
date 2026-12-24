export const FIND_EVENT = "hm:find";

let ready = false;
let waiting: string | null = null;
let opener: HTMLElement | null = null;

/** Start fetching the dialog as soon as a finger or mouse goes down, so it is there when the tap ends. */
export function warmFind() {
  void import("./FindDialog").catch(() => {});
}

/**
 * iOS raises the keyboard only for a field focused during the tap itself, and the dialog arrives a moment later.
 * A stand-in field takes the focus now; the keyboard stays up when the real field takes over.
 */
function holdKeyboard() {
  if (!window.matchMedia("(pointer: coarse)").matches) return;
  const el = document.createElement("input");
  el.setAttribute("aria-hidden", "true");
  el.tabIndex = -1;
  // 16px: a smaller field makes iOS zoom the page.
  el.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;border:0;padding:0;font-size:16px;pointer-events:none";
  document.body.appendChild(el);
  el.focus({ preventScroll: true });
  const drop = () => {
    window.clearTimeout(timer);
    el.remove();
  };
  const timer = window.setTimeout(drop, 5000);
  el.addEventListener("blur", drop, { once: true });
}

/** Open the quick search from anywhere, optionally with words already typed. */
export function openFind(query = "") {
  opener = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
  if (!query) holdKeyboard();
  // A tap can come before the layout has started up on a slow phone: keep it instead of losing it.
  if (ready) window.dispatchEvent(new CustomEvent<string>(FIND_EVENT, { detail: query }));
  else waiting = query;
}

/** Called by FindHost once it listens. Returns the words of a tap that came too early, or null. */
export function findReady(on: boolean): string | null {
  ready = on;
  const q = waiting;
  waiting = null;
  return on ? q : null;
}

/** Where the focus goes back to when the search closes. */
export const findOpener = () => opener;
