"use client";

import { useSyncExternalStore } from "react";
import { enquiryMessage, quoteHrefFor, type EnquiryItem } from "./enquiry";
import { addItem } from "./quoteList";

/**
 * What the page on screen is about. A product page publishes the item as chosen so far; a guide, a range or a brand page
 * publishes the question it raises. The header and the phone bar read it, so their links always fit the page.
 */
export type EnquiryContext =
  | { item: EnquiryItem; categorySlug: string; town?: string; ask?: undefined }
  | { ask: { en: string; hi: string; quoteHref: string }; item?: undefined };

let current: EnquiryContext | null = null;
let barYields = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function setEnquiryContext(c: EnquiryContext | null): void {
  current = c;
  emit();
}
/** True while the page's own ask buttons are on screen, so the phone bar does not repeat them. */
export function setBarYields(v: boolean): void {
  if (v === barYields) return;
  barYields = v;
  emit();
}
export function subscribeEnquiry(l: () => void): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}
export function getEnquiryContext(): EnquiryContext | null {
  return current;
}

export function useBarYields(): boolean {
  return useSyncExternalStore(subscribeEnquiry, () => barYields, () => false);
}

/*
 * Next.js leaves the scroll where it was when "#…" names nothing on the new page, so a quote link tapped far down a page
 * would open the form half-way. The link notes that it was followed; the form then starts at the top. Back and Forward
 * leave no note, so they keep their place.
 */
let followed = false;
export function noteQuoteLink(href: string): void {
  if (!/\/contact(#|$)/.test(href)) return;
  followed = true;
  // From a product page the form opens with exactly what was chosen, already on the list.
  if (current?.item && new URLSearchParams(href.split("#")[1]).get("product") === current.item.slug) addItem(current.item, "quote_link");
}
export function takeQuoteLinkNote(): boolean {
  const was = followed;
  followed = false;
  return was;
}

/** Client hook: the quote link and WhatsApp text for the page on screen. */
export function useEnquiryLinks(lang: "en" | "hi"): { quoteHref: string; waText: string; item: EnquiryItem | null } {
  const ctx = useSyncExternalStore(subscribeEnquiry, getEnquiryContext, () => null);
  if (ctx?.item) return { quoteHref: quoteHrefFor(ctx.item, ctx.categorySlug), waText: enquiryMessage([ctx.item], lang, { town: ctx.town }), item: ctx.item };
  if (ctx?.ask) return { quoteHref: ctx.ask.quoteHref, waText: ctx.ask[lang], item: null };
  return { quoteHref: "/contact", waText: enquiryMessage([], lang), item: null };
}
