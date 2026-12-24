"use client";

import { useSyncExternalStore } from "react";
import { enquiryMessage, quoteHrefFor, type EnquiryContext } from "./enquiry";

/* A tiny external store: the product page publishes the current selection, the header and the phone bar read it. */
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
  if (/\/contact#/.test(href)) followed = true;
}
export function takeQuoteLinkNote(): boolean {
  const was = followed;
  followed = false;
  return was;
}

/** Client hook: the quote link and WhatsApp text for the current page (generic when no product is open). */
export function useEnquiryLinks(lang: "en" | "hi", fallbackWa: string): { quoteHref: string; waText: string; hasContext: boolean } {
  const ctx = useSyncExternalStore(subscribeEnquiry, getEnquiryContext, () => null);
  if (!ctx) return { quoteHref: "/contact", waText: fallbackWa, hasContext: false };
  return { quoteHref: quoteHrefFor(ctx), waText: enquiryMessage(ctx, lang), hasContext: true };
}
