/**
 * Brands the shop stocks. The shop is an authorised Tata Wiron dealer (owner, Phase 3A brief, Dec 2026).
 * That covers Tata Wiron only: no exclusivity, territory or award is claimed, and Tata steel stays "on request".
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
    note: "Authorised Tata Wiron dealer: wire and fencing kept in stock. Tata steel products available on request.",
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
