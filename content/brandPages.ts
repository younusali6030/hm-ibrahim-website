/**
 * Visual and range content for the CM, Border and Tata Wiron brand pages.
 * Story text and taglines live in content/brands.ts; specs come from the product catalog (brandVariants).
 */
import type { BrandId } from "./brands";

export type BrandPageVisuals = {
  accent: string;
  logoClear: string;
  hero: { src: string; alt: string };
  /** Barbed wire and chain link for the CM / Border panels. All CM and Border photos here were supplied by the owner. */
  panel?: { src: string; alt: string }[];
  /** Photos for the range list. Falls back to the catalogue photo. */
  range?: Record<string, { src: string; alt: string }>;
  /** Rolls of different heights beside the list we keep. ratio = width / height of the photo. */
  heights?: { src: string; alt: string; ratio: number }[];
  gallery?: { src: string; alt: string }[];
  /** Facts below the hero. Only values that already appear in the product catalog. */
  facts: { big: string; small: string }[];
};

/** Feet. Same heights as the CM and Border sizes in content/products.ts. */
export const CHAIN_LINK_HEIGHTS = [3, 4, 5, 6, 8, 10] as const;

export const brandPageVisuals: Partial<Record<BrandId, BrandPageVisuals>> = {
  cm: {
    accent: "#d4202c",
    logoClear: "/brands/cm-logo-clear.png",
    panel: [
      { src: "/brands/panel-cm-barbed.jpg", alt: "CM barbed wire coils with the CM label, stacked" },
      { src: "/brands/panel-cm-chain-link.jpg", alt: "A roll of CM chain link fencing with the CM label" },
    ],
    hero: { src: "/brands/page-cm-header.jpg", alt: "Stacks of CM barbed wire coils with CM chain link rolls behind" },
    range: {
      "barbed-wire": { src: "/brands/page-cm-barbed.jpg", alt: "Close view of a wrapped CM barbed wire coil with the CM label" },
      "chain-link-fencing": { src: "/brands/page-cm-chain-link.jpg", alt: "CM chain link rolls standing side by side, with the CM label" },
    },
    heights: [
      { src: "/brands/page-cm-heights.jpg", alt: "Four CM chain link rolls in a row, from tall to short", ratio: 0.83 },
      { src: "/brands/page-cm-height-short.jpg", alt: "A single short roll of CM chain link", ratio: 0.8 },
    ],
    facts: [
      { big: "1 to 4 in", small: "Chain link mesh opening" },
      { big: "3 to 10 ft", small: "Roll heights" },
      { big: "Up to 25 kg", small: "Barbed wire coils" },
    ],
  },
  border: {
    accent: "#f26a21",
    logoClear: "/brands/border-logo-clear.png",
    panel: [
      { src: "/brands/panel-border-barbed.jpg", alt: "Border barbed wire coils with the Border label, stacked" },
      { src: "/brands/panel-border-chain-link.jpg", alt: "Rolls of Border chain link fencing in a row, with the Border label" },
    ],
    hero: { src: "/brands/page-border-header.jpg", alt: "Rows of Border barbed wire coils with Border chain link rolls behind" },
    range: {
      "barbed-wire": { src: "/brands/page-border-barbed.jpg", alt: "A Border barbed wire coil with the Border label and a carry handle" },
      "chain-link-fencing": { src: "/brands/page-border-chain-link.jpg", alt: "Border chain link rolls in a line, the Border label on the front roll" },
    },
    heights: [
      { src: "/brands/page-border-height-short.jpg", alt: "A short roll of Border chain link fencing", ratio: 0.86 },
      { src: "/brands/page-border-height-tall.jpg", alt: "A tall roll of Border chain link fencing", ratio: 0.45 },
    ],
    facts: [
      { big: "1 to 4 in", small: "Chain link mesh opening" },
      { big: "3 to 10 ft", small: "Roll heights" },
      { big: "Up to 25 kg", small: "Barbed wire coils" },
    ],
  },
  tata: {
    accent: "#1b4f9c",
    logoClear: "/brands/tata-wiron.png",
    hero: { src: "/products/tata-chainlink-1.png", alt: "Tata Wiron chain link fencing roll at the HM Ibrahim & Co shop" },
    range: {
      "sr-hoe-faurdha": { src: "/products/front/tata-hoe-1-05kg.webp", alt: "A black Tata Agrico hoe blade marked 1.05 kg, with TATA pressed into the steel" },
      "sr-pickaxe-geti": { src: "/products/front/tata-agrico-range.webp", alt: "Tata Agrico range: shovels, pickaxes, hammers, hoe blades and crowbars" },
      "shovel-d-handle": { src: "/brands/page-tata-shovels.jpg", alt: "Black Tata shovels with D handles, standing in a row" },
    },
    gallery: [
      { src: "/products/tata-barbed-wire.png", alt: "Tata Wiron barbed wire coil" },
      { src: "/products/tata-gi-wire-1.png", alt: "Tata Wiron GI wire coils" },
      { src: "/products/tata-gi-wire-2.png", alt: "Tata Wiron GI wire in stock" },
    ],
    facts: [
      { big: "8 to 18 SWG", small: "GI wire gauge" },
      { big: "2 to 4 in", small: "Chain link mesh opening" },
      { big: "2.5 to 3 mm", small: "Chain link wire size" },
    ],
  },
};
