/**
 * Brands the shop stocks. Tata Wiron is worded as stocked, available or stockist (owner, 28 Dec 2026).
 * Guarded by tests/seo.test.mjs.
 */

export type StockedBrand = {
  name: string;
  specialty: string;
  note?: string;
  categoryTags?: string[];
  location?: string;
};

export const stockedBrands: StockedBrand[] = [
  {
    name: "Tata",
    specialty: "Steel products, TMT bars",
    note: "Tata steel products available on request. Tata Wiron wire and fencing kept in stock.",
    categoryTags: ["structural-items", "tmt-bars"],
  },
  {
    name: "Bansal Wire",
    specialty: "Industrial wire and mesh range",
    note: "Available; contact for availability.",
    categoryTags: ["wiremesh", "wires"],
  },
  {
    name: "H D Wires Pvt Ltd",
    specialty: "Welded wire mesh and galvanised cables",
    categoryTags: ["wiremesh", "wires"],
  },
  {
    name: "STALCO",
    specialty: "Steel wire mesh",
    note: "Est. 1963. Polo Ground industrial area.",
    location: "Polo Ground industrial area",
    categoryTags: ["wiremesh", "wires"],
  },
  {
    name: "Bokadia Wires",
    specialty: "Fencing wire, GI wire, and mesh varieties",
    note: "Est. 1978.",
    categoryTags: ["wiremesh", "wires"],
  },
];
