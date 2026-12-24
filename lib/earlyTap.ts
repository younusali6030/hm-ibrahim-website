/**
 * The header is on screen before its buttons work. On a slow phone a tap in that gap was simply lost.
 * EARLY_TAP_SCRIPT runs with the HTML and notes the tap (`data-early` on the button); the header acts on it once it has started.
 */
type EarlyWindow = Window & { hmEarly?: string; hmUp?: boolean };

export const EARLY_TAP_SCRIPT =
  "addEventListener('click',function(e){if(window.hmUp)return;var b=e.target.closest&&e.target.closest('[data-early]');if(b)window.hmEarly=b.dataset.early},true)";

/** The header is running: stop noting taps and return the last one, if any. */
export function takeEarlyTap(): string | undefined {
  const w = window as EarlyWindow;
  const tap = w.hmEarly;
  w.hmUp = true;
  w.hmEarly = undefined;
  return tap;
}

/** The button handled the tap itself, so it must not be acted on twice. */
export function clearEarlyTap() {
  (window as EarlyWindow).hmEarly = undefined;
}
