"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { pageType, trackCallClick, trackDirectionsClick, trackEvent, trackOnce, trackQuoteCtaClick, trackWhatsAppClick } from "@/lib/analytics";
import { getEnquiryContext } from "@/lib/enquiryStore";
import { stripLocale } from "@/lib/locale";

/** Which kind of contact link is this href, if any? Plain WhatsApp share links (no shop number) are not leads. */
function classify(href: string): "call" | "whatsapp" | "directions" | "quote" | null {
  const h = href.trim().toLowerCase();
  if (h.startsWith("tel:")) return "call";
  // Any internal link to the quote form (/contact or /hi/contact, with or without #product=...).
  if (/^\/(hi\/)?contact([?#]|$)/.test(h)) return "quote";
  try {
    const u = new URL(h, "https://x.invalid");
    if (u.hostname === "wa.me") return /^\/\d{8,}/.test(u.pathname) ? "whatsapp" : null;
    if (u.hostname.endsWith("whatsapp.com")) return u.searchParams.get("phone") ? "whatsapp" : null;
    if ((u.hostname.endsWith("google.com") || u.hostname === "maps.app.goo.gl") && /\/maps|goo\.gl/.test(h)) return "directions";
  } catch {
    /* not a URL we understand */
  }
  return null;
}

/**
 * Google's script reports every outside link by itself and copies the whole address. For WhatsApp that address holds the
 * message: the customer's list, and from the quote form their name and number too. So while a click passes through the
 * page the link shows only the shop's number, and it is whole again before the browser follows it.
 */
function hideMessageFromScripts(): () => void {
  let link: HTMLAnchorElement | null = null;
  let whole = "";
  const restore = () => {
    if (link && !link.getAttribute("href")?.includes("?")) link.setAttribute("href", whole);
    link = null;
  };
  const before = (e: Event) => {
    restore();
    const a = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href*="wa.me/"], a[href*="whatsapp.com/"]') : null;
    const href = a?.getAttribute("href") ?? "";
    if (!a || !href.includes("?")) return;
    link = a;
    whole = href;
    a.setAttribute("href", href.slice(0, href.indexOf("?")));
    // If something stops the click on its way, the link must not stay cut.
    window.setTimeout(restore, 0);
  };
  const kinds = ["click", "auxclick"] as const;
  kinds.forEach((k) => {
    window.addEventListener(k, before, true);
    window.addEventListener(k, restore);
  });
  return () =>
    kinds.forEach((k) => {
      window.removeEventListener(k, before, true);
      window.removeEventListener(k, restore);
    });
}

/** Where on the page: the nearest data-track, else the page. */
const placeOf = (el: Element) => el.closest("[data-track]")?.getAttribute("data-track") || stripLocale(window.location.pathname).path;

function onLink(a: HTMLAnchorElement): void {
  const href = a.getAttribute("href") ?? "";
  const kind = classify(href);
  const item = getEnquiryContext()?.item?.slug;
  if (kind) {
    const source = placeOf(a);
    const extra = { item_id: item };
    if (kind === "quote") {
      if (a.dataset.bulk !== undefined) trackEvent("bulk_quote_click", { source, item_id: item });
      else trackQuoteCtaClick(source, extra);
    } else if (kind === "call") trackCallClick(source, extra);
    else if (kind === "whatsapp") {
      if (a.dataset.bulk !== undefined) trackEvent("bulk_quote_click", { source, item_id: item });
      if (a.dataset.visit !== undefined) trackEvent("store_visit_intent", { source });
      trackWhatsAppClick(source, extra);
    } else trackDirectionsClick(source, extra);
    return;
  }
  // A file to keep: a plan, a sheet, a drawing or a logo. Google's own file_download covers only some of them.
  if (a.hasAttribute("download") && href.startsWith("/")) {
    const file = href.split("/").pop()!;
    trackEvent("resource_download", { item_id: file, catalogue_format: file.split(".").pop(), source: placeOf(a) });
    return;
  }
  const product = stripLocale(href.split(/[?#]/)[0]).path.match(/^\/products\/([a-z0-9-]+)$/)?.[1];
  if (!product) return;
  const list = a.closest("[data-list]")?.getAttribute("data-list") ?? pageType(window.location.pathname);
  if (list.startsWith("related_")) trackEvent("related_product_click", { item_id: product, item_list_id: list, source: item });
  else trackEvent("select_item", { item_id: product, item_list_id: list });
}

/** A question the visitor opens. Named by its place, so both languages count as the same question. */
function onQuestion(summary: Element): void {
  const box = summary.parentElement;
  const section = summary.closest("section[aria-labelledby]");
  if (!(box instanceof HTMLDetailsElement) || box.open || !section || summary.closest(".barcalc")) return;
  const n = [...section.querySelectorAll("details")].indexOf(box) + 1;
  trackEvent("faq_open", { faq_id: `${section.getAttribute("aria-labelledby")}-${n}`, page_path: stripLocale(window.location.pathname).path });
}

const PERCENTS = [25, 50, 75];

/** Videos marked data-video: started, each quarter, finished. Once per page, however often it is replayed. */
function onVideo(e: Event): void {
  const v = e.target;
  if (!(v instanceof HTMLVideoElement) || !v.dataset.video) return;
  const video_id = v.dataset.video;
  if (e.type === "play") trackOnce(`video-${video_id}`, "video_start", { video_id });
  else if (e.type === "ended") trackOnce(`video-${video_id}-end`, "video_complete", { video_id });
  else if (v.duration > 0) {
    const done = (v.currentTime / v.duration) * 100;
    for (const percent of PERCENTS) if (done >= percent) trackOnce(`video-${video_id}-${percent}`, "video_progress", { video_id, percent });
  }
}

/**
 * One set of listeners for the whole site: whichever component drew a phone, WhatsApp, map, quote or product link, a tap
 * on it is reported once (lib/analytics.ts drops the second report when the link also reports itself).
 * Mounted from the Footer so it needs no layout change.
 */
export function ClickTracker() {
  const pathname = usePathname();

  useEffect(() => {
    const showAgain = hideMessageFromScripts();
    const onClick = (e: MouseEvent) => {
      if (!(e.target instanceof Element)) return;
      const a = e.target.closest<HTMLAnchorElement>("a[href]");
      if (a) return onLink(a);
      const summary = e.target.closest("summary");
      if (summary) onQuestion(summary);
    };
    document.addEventListener("click", onClick);
    const kinds = ["play", "timeupdate", "ended"] as const;
    kinds.forEach((k) => document.addEventListener(k, onVideo, true));
    return () => {
      showAgain();
      document.removeEventListener("click", onClick);
      kinds.forEach((k) => document.removeEventListener(k, onVideo, true));
    };
  }, []);

  // Per page: product lists that came into view, and how far down the visitor read.
  useEffect(() => {
    const lists = new IntersectionObserver((seen) => {
      for (const s of seen) {
        if (!s.isIntersecting) continue;
        lists.unobserve(s.target);
        const id = (s.target as HTMLElement).dataset.list!;
        trackOnce(`list-${id}`, "view_item_list", { item_list_id: id, item_count: s.target.querySelectorAll('a[href*="/products/"]').length });
      }
    });
    document.querySelectorAll("main [data-list]").forEach((el) => lists.observe(el));
    // How far down the visitor read. Looked at no more than twice a second, and not at all once both marks are passed.
    const marks = [50, 90];
    let timer = 0;
    const look = () => {
      timer = 0;
      const all = document.documentElement.scrollHeight;
      if (all < window.innerHeight * 2) return;
      const seen = ((window.scrollY + window.innerHeight) / all) * 100;
      while (marks.length && seen >= marks[0]) {
        const percent = marks.shift()!;
        trackOnce(`depth-${percent}`, "scroll_depth", { percent });
      }
      if (!marks.length) window.removeEventListener("scroll", onScroll);
    };
    const onScroll = () => {
      if (!timer) timer = window.setTimeout(look, 500);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      lists.disconnect();
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);

  return null;
}
