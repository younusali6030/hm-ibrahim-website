/**
 * What the shop suggests beside each product. Edit by hand: this is the one place to change it.
 *
 *   accessories   other things the same job usually needs. Shown as "You may also need".
 *   alternatives  other ways to do the same job. Shown first under "Not this one?".
 *
 * Only products in content/products.ts. A line here says "the same buyers may need this", never that two items were
 * tested together or are often bought together: the shop has no sales figures that would show it.
 * tests/relatedProducts.test.mjs checks that every slug exists and that nothing is listed twice.
 */
export type Related = { accessories: string[]; alternatives: string[] };

const cutAndWeld = ["welding-rods", "cutting-discs-grinding-wheels"];

export const relatedProducts: Record<string, Related> = {
  "ms-angles": { accessories: cutAndWeld, alternatives: ["ms-flats", "ms-channels", "ms-pipes"] },
  "ms-flats": { accessories: cutAndWeld, alternatives: ["ms-angles", "bright-bars", "ms-round-bars"] },
  "bright-bars": { accessories: ["cutting-discs-grinding-wheels"], alternatives: ["ms-round-bars", "ms-flats"] },
  "tmt-bars": { accessories: ["binding-wire", "concrete-cover-block", "cutting-discs-grinding-wheels"], alternatives: ["ms-round-bars", "frp-bars"] },
  "ms-round-bars": { accessories: cutAndWeld, alternatives: ["bright-bars", "tmt-bars", "ms-flats"] },
  "ms-channels": { accessories: cutAndWeld, alternatives: ["ms-i-beams-joists", "ms-angles"] },
  "ms-i-beams-joists": { accessories: cutAndWeld, alternatives: ["ms-channels", "ms-angles"] },
  "gi-pipes": { accessories: ["ms-holepass", "cutting-discs-grinding-wheels"], alternatives: ["ms-pipes"] },
  "ms-pipes": { accessories: [...cutAndWeld, "ms-holepass"], alternatives: ["gi-pipes", "ms-angles"] },
  "ms-holepass": { accessories: ["gi-pipes", "ms-pipes"], alternatives: ["ms-angles", "ms-flats"] },
  "frp-bars": { accessories: ["concrete-cover-block"], alternatives: ["tmt-bars", "fiber-mesh"] },
  "fiber-mesh": { accessories: ["sponge"], alternatives: ["chicken-net", "expanded-metal-mesh"] },

  "chain-link-fencing": { accessories: ["concrete-fencing-poles", "ms-angles", "barbed-wire", "gi-wire"], alternatives: ["gi-weldmesh", "pvc-coated-weldmesh", "barbed-wire"] },
  "barbed-wire": { accessories: ["concrete-fencing-poles", "ms-angles", "gi-wire"], alternatives: ["chain-link-fencing", "rbt-wire", "jhatka-machine-fencing-wire"] },
  "concertina-wire": { accessories: ["ms-angles", "gi-wire"], alternatives: ["rbt-wire", "barbed-wire"] },
  "jhatka-machine-fencing-wire": { accessories: ["fencing-insulators", "frp-bars", "ms-angles"], alternatives: ["jhatka-dori", "barbed-wire", "gi-wire"] },
  "rbt-wire": { accessories: ["ms-angles", "gi-wire"], alternatives: ["concertina-wire", "barbed-wire"] },
  "jhatka-dori": { accessories: ["fencing-insulators", "frp-bars"], alternatives: ["jhatka-machine-fencing-wire", "barbed-wire"] },
  "fencing-insulators": { accessories: ["jhatka-dori", "jhatka-machine-fencing-wire", "frp-bars"], alternatives: [] },
  "concrete-fencing-poles": { accessories: ["barbed-wire", "chain-link-fencing", "gi-wire"], alternatives: ["ms-angles", "frp-bars"] },

  "ms-wiremesh": { accessories: ["ms-angles", "binding-wire"], alternatives: ["ms-weldmesh", "gi-wiremesh", "crimp-wiremesh"] },
  "gi-wiremesh": { accessories: ["gi-wire", "ms-angles"], alternatives: ["gi-weldmesh", "ms-wiremesh", "crimp-wiremesh"] },
  "aluminium-wiremesh": { accessories: [], alternatives: ["mosquito-net", "ss-fine-mesh"] },
  "crimp-wiremesh": { accessories: ["ms-angles", "ms-flats"], alternatives: ["ms-weldmesh", "expanded-metal-mesh", "gi-wiremesh"] },
  "expanded-metal-mesh": { accessories: ["ms-angles", "ms-flats", "welding-rods"], alternatives: ["ms-perforated-sheet", "crimp-wiremesh", "ms-weldmesh"] },
  "mosquito-net": { accessories: [], alternatives: ["ss-fine-mesh", "aluminium-wiremesh"] },
  "ss-fine-mesh": { accessories: [], alternatives: ["mosquito-net", "aluminium-wiremesh"] },
  "chicken-net": { accessories: ["gi-wire", "binding-wire", "ms-angles"], alternatives: ["plastic-hexagonal-poultry-mesh", "gi-weldmesh"] },
  "plastic-hexagonal-poultry-mesh": { accessories: ["gi-wire", "binding-wire"], alternatives: ["chicken-net", "square-mesh"] },
  "square-mesh": { accessories: ["gi-wire", "binding-wire"], alternatives: ["plastic-hexagonal-poultry-mesh", "chicken-net"] },

  "gi-weldmesh": { accessories: ["ms-angles", "binding-wire", "gi-wire"], alternatives: ["pvc-coated-weldmesh", "ms-weldmesh", "chain-link-fencing"] },
  "ms-weldmesh": { accessories: ["ms-angles", "binding-wire", "welding-rods"], alternatives: ["gi-weldmesh", "ms-wiremesh", "expanded-metal-mesh"] },
  "pvc-coated-weldmesh": { accessories: ["ms-angles", "binding-wire"], alternatives: ["gi-weldmesh", "chain-link-fencing"] },

  "gi-perforated-sheet": { accessories: ["ms-angles", "cutting-discs-grinding-wheels"], alternatives: ["ms-perforated-sheet", "expanded-metal-mesh"] },
  "ms-perforated-sheet": { accessories: ["ms-angles", ...cutAndWeld], alternatives: ["gi-perforated-sheet", "expanded-metal-mesh"] },

  "gi-wire": { accessories: ["chain-link-fencing", "ms-angles"], alternatives: ["binding-wire", "jhatka-machine-fencing-wire", "gi-wire-rope"] },
  "binding-wire": { accessories: ["tmt-bars", "concrete-cover-block"], alternatives: ["gi-wire"] },
  "clutch-wire": { accessories: [], alternatives: ["ss-wire-rope", "gi-wire-rope"] },
  "ms-wire-rope": { accessories: ["wire-rope-clamp"], alternatives: ["gi-wire-rope", "ss-wire-rope"] },
  "ss-wire-rope": { accessories: ["wire-rope-clamp"], alternatives: ["gi-wire-rope", "ms-wire-rope"] },
  "gi-wire-rope": { accessories: ["wire-rope-clamp"], alternatives: ["ss-wire-rope", "ms-wire-rope"] },
  "wire-rope-clamp": { accessories: ["gi-wire-rope", "ss-wire-rope", "ms-wire-rope"], alternatives: [] },

  "sr-crowbar": { accessories: ["sr-pickaxe-geti", "sr-hoe-faurdha-with-handle", "sr-sledge-hammer"], alternatives: [] },
  "sr-sledge-hammer": { accessories: ["sr-crowbar", "sr-pickaxe-geti"], alternatives: [] },
  "sr-hoe-faurdha": { accessories: ["sr-pickaxe-geti", "sr-crowbar"], alternatives: ["sr-hoe-faurdha-with-handle", "shovel-d-handle"] },
  "sr-hoe-faurdha-with-handle": { accessories: ["sr-pickaxe-geti", "sr-crowbar"], alternatives: ["sr-hoe-faurdha", "shovel-d-handle"] },
  "shovel-d-handle": { accessories: ["sr-pickaxe-geti", "sr-crowbar"], alternatives: ["sr-hoe-faurdha-with-handle", "sr-hoe-faurdha"] },
  "sr-pickaxe-geti": { accessories: ["sr-hoe-faurdha-with-handle", "sr-crowbar"], alternatives: [] },
  "santing-shikanja": { accessories: ["fasteners-nails", "binding-wire", "tmt-bars"], alternatives: [] },
  "concrete-cover-block": { accessories: ["tmt-bars", "binding-wire"], alternatives: [] },
  "welding-rods": { accessories: ["cutting-discs-grinding-wheels", "ms-angles", "ms-flats"], alternatives: [] },
  sponge: { accessories: ["fiber-mesh"], alternatives: [] },
  "cutting-discs-grinding-wheels": { accessories: ["welding-rods", "ms-angles", "tmt-bars"], alternatives: [] },

  "fasteners-nails": { accessories: ["santing-shikanja", "binding-wire"], alternatives: ["roofing-nail"] },
  "roofing-nail": { accessories: [], alternatives: ["fasteners-nails"] },

  "pigeon-nets": { accessories: ["pigeon-spikes"], alternatives: ["safety-net"] },
  "pigeon-spikes": { accessories: ["pigeon-nets"], alternatives: [] },
  "safety-net": { accessories: [], alternatives: ["pigeon-nets"] },
};
