/**
 * Product categories and products. Edit this file to update catalog.
 * All images are local files in /public/products/
 * Prices are not here: they come from content/prices.json, which the owner's price sheet fills (docs/price-sheet/README.md).
 */

import type { BrandId } from "@/content/brands";
import prices from "./prices.json" with { type: "json" };

export type ProductSpec = { label: string; value: string };

export type BrandVariant = {
  brandId: BrandId;
  images: string[];
  /** Optional video paths in /public/products/ (e.g. /products/demo.mp4) */
  videos?: string[];
  specs?: ProductSpec[];
  sizes?: string[];
  materials?: string[];
  useCases?: string[];
  notes: string;
};

export type Product = {
  slug: string;
  name: string;
  shortDesc: string;
  categorySlug: string;
  /** Other category slugs this product is also listed under (e.g. angle posts in fencing). */
  alsoIn?: string[];
  specs?: ProductSpec[];
  /** @deprecated Use images array instead */
  image?: string;
  imageAlt?: string;
  /** Array of local image paths in /public/products/ */
  images?: string[];
  /** Optional video paths in /public/products/ (e.g. /products/demo.mp4) */
  videos?: string[];
  useCases?: string[];
  variants?: string[];
  sizes?: string[];
  materials?: string[];
  notes?: string;
  /** Whether Tata products are available for this item (authorised dealer) */
  tataAvailable?: boolean;
  /** Official Tata distributor/retailer for this product (steel only; show badge + logo) */
  tataOfficial?: boolean;
  /** Brand-specific variants (CM, Border) with images and range */
  brandVariants?: BrandVariant[];
  /** Short size / range line for cards and ledger rows. Overrides the tag derived from the first spec. */
  cardTag?: string;
  /** Optional indicative rate range for catalog email (e.g. "Approx. ₹55–65 per kg") when API rates not used */
  indicativeRate?: string;
};

export type Category = {
  slug: string;
  name: string;
  description: string;
  icon: string; // lucide icon name
  image?: string;
  imageAlt?: string;
  products: Product[];
};

/** Up to `max` thumbnails from the category; uses multiple images from the same product to fill slots. */
export function getCategoryThumbnails(
  cat: Category,
  max = 6
): { src: string; alt: string }[] {
  const out: { src: string; alt: string }[] = [];
  for (const p of cat.products) {
    if (out.length >= max) break;
    const urls = (p.images?.length ? p.images : p.image ? [p.image] : []) as string[];
    const alt = p.imageAlt || `${p.name} – ${p.shortDesc}`;
    for (const src of urls) {
      if (out.length >= max) break;
      out.push({ src, alt });
    }
  }
  return out;
}

type PriceRow = { low: number | null; high: number | null; unit: string; note?: string };

/** "Approx. ₹52–62 per kg (varies by size). Confirm for current price.", from content/prices.json. */
function rateLine(slug: string): string {
  const rows = ((prices.products as Record<string, PriceRow[]>)[slug] ?? []).filter((r) => r.low !== null && r.high !== null);
  if (!rows.length) return "Contact us for the price.";
  const n = (x: number | null) => (x ?? 0).toLocaleString("en-IN");
  const parts = rows.map((r) => `₹${n(r.low)}${r.low === r.high ? "" : `–${n(r.high)}`} per ${r.unit}${r.note ? ` (${r.note})` : ""}`);
  return `Approx. ${parts.join(" / ")}. Confirm for current price.`;
}

const ownCategories: Category[] = [
  {
    slug: "structural-items",
    name: "Structural Items",
    description:
      "Angles, flats, channels, beams, TMT and round bars, pipes, FRP bars and fibre mesh for construction, fabrication and reinforcement.",
    icon: "Box",
    image: "/products/ms-angle.png",
    imageAlt: "Industrial steel sections, including MS angles, pipes and bars",
    products: [
      {
        slug: "ms-angles",
        name: "MS Angles",
        shortDesc: "Mild steel angles in various sizes for fabrication and structural use.",
        categorySlug: "structural-items",
        alsoIn: ["fencing-material"],
        specs: [
          { label: "Common sizes", value: "20 x 20 to 100 x 100 mm" },
          { label: "Thickness", value: "3 mm to 10 mm" },
          { label: "Lengths", value: "6m / 12m" },
          { label: "Grades", value: "Commonly IS 2062 / mild steel" },
        ],
        images: ["/products/front/ms-angles.webp", "/products/ms-angle-1.png", "/products/ms-angle-2.png"],
        image: "/products/front/ms-angles.webp",
        imageAlt: "MS angles stacked in long lengths, ends showing the L shape",
        useCases: ["Fabrication", "Structural frames", "Support brackets"],
        variants: ["Equal angles", "Unequal angles"],
        sizes: ["20 x 20 mm", "25 x 25 mm", "30 x 30 mm", "40 x 40 mm", "50 x 50 mm", "65 x 65 mm", "75 x 75 mm", "100 x 100 mm"],
        materials: ["Mild steel (MS)", "IS 2062 grade"],
        notes: "Available in different sizes and thicknesses; availability depends on stock. Commonly requested sizes include 25 x 25 mm, 40 x 40 mm, 50 x 50 mm, and 75 x 75 mm.",
        tataAvailable: true,
        tataOfficial: true,
        indicativeRate: rateLine("ms-angles"),
      },
      {
        slug: "ms-flats",
        name: "MS Flat Bars",
        shortDesc: "Mild steel flat bars for welding and fabrication.",
        categorySlug: "structural-items",
        images: ["/products/front/ms-flats.webp", "/products/v2/ms-flats-1.webp", "/products/v2/ms-flats-2.webp", "/products/ms-flat.png"],
        image: "/products/front/ms-flats.webp",
        imageAlt: "Bundles of MS flat bars in five widths",
        specs: [
          { label: "Width", value: "12 mm to 150 mm" },
          { label: "Thickness", value: "3 mm to 12 mm" },
          { label: "Lengths", value: "6m / 12m" },
        ],
        useCases: ["Grills", "Base plates", "Brackets"],
        variants: ["Black MS flats", "Bright MS flats"],
        sizes: ["12 mm x 3 mm", "20 mm x 5 mm", "25 mm x 5 mm", "30 mm x 6 mm", "40 mm x 6 mm", "50 mm x 6 mm", "75 mm x 8 mm", "100 mm x 10 mm", "150 mm x 12 mm"],
        materials: ["Mild steel"],
        notes: "Available in multiple sizes and weights; availability depends on stock. Commonly used for fabrication, grills, and structural supports.",
        tataAvailable: true,
        tataOfficial: true,
        indicativeRate: rateLine("ms-flats"),
      },
      {
        slug: "bright-bars",
        name: "Bright Bars",
        shortDesc: "Cold-drawn bright bars for precision applications.",
        categorySlug: "structural-items",
        specs: [
          { label: "Diameter/Size", value: "8 mm to 40 mm" },
          { label: "Finish", value: "Bright drawn" },
          { label: "Length", value: "6 m" },
        ],
        images: ["/products/bright-bars.png"],
        image: "/products/bright-bars.png",
        imageAlt: "Bright steel round bars for machining",
        useCases: ["Precision parts", "Shafts", "Machining"],
        variants: ["Round bright bars", "Flat bright bars", "Square bright bars"],
        sizes: ["8 mm", "10 mm", "12 mm", "16 mm", "20 mm", "25 mm", "32 mm", "40 mm"],
        materials: ["Cold-drawn mild steel"],
        notes: "Cold-drawn mild steel bars with a smooth surface and a tight size tolerance, for shafts and machined parts.",
        tataAvailable: true,
        tataOfficial: true,
        indicativeRate: rateLine("bright-bars"),
      },
      {
        slug: "tmt-bars",
        cardTag: "6 mm to 32 mm",
        name: "TMT Bars",
        shortDesc: "Thermo-mechanically treated bars for reinforced concrete.",
        categorySlug: "structural-items",
        images: ["/products/v2/tmt-bars-1.webp", "/products/v2/tmt-bars-2.webp", "/products/v2/tmt-bars-3.webp"],
        image: "/products/v2/tmt-bars-1.webp",
        imageAlt: "TMT bars with a ribbed surface stacked in long lengths",
        specs: [
          { label: "Diameter", value: "6 mm, 8 mm, 10 mm, 12 mm, 16 mm, 20 mm, 25 mm, 32 mm" },
          { label: "Length", value: "Typically 12m" },
          { label: "Grades", value: "Commonly Fe 500 / Fe 550" },
        ],
        useCases: ["RCC construction", "Columns", "Beams", "Slabs"],
        variants: ["Fe 500", "Fe 550", "Fe 500D"],
        sizes: ["6 mm", "8 mm", "10 mm", "12 mm", "16 mm", "20 mm", "25 mm", "32 mm"],
        materials: ["Thermo-mechanically treated steel"],
        notes: "Available in different sizes and grades; availability depends on stock. Commonly requested sizes include 8 mm, 10 mm, 12 mm, 16 mm, and 20 mm for RCC work.",
        tataAvailable: true,
        tataOfficial: true,
        indicativeRate: rateLine("tmt-bars"),
      },
      {
        slug: "ms-round-bars",
        name: "MS Round Bars / Rods",
        shortDesc: "Mild steel round bars in various diameters.",
        categorySlug: "structural-items",
        specs: [
          { label: "Diameter", value: "6 mm to 50 mm" },
          { label: "Lengths", value: "6m / 12m" },
          { label: "Finish", value: "Black / Bright (if applicable)" },
        ],
        images: ["/products/ms-round-bar.png"],
        image: "/products/ms-round-bar.png",
        imageAlt: "Bundles of MS round bars stacked in a warehouse",
        useCases: ["Machining", "Anchors", "General fabrication"],
        variants: ["Black MS round bars", "Bright MS round bars"],
        sizes: ["6 mm", "8 mm", "10 mm", "12 mm", "16 mm", "20 mm", "25 mm", "32 mm", "40 mm", "50 mm"],
        materials: ["Mild steel"],
        notes: "Available in different sizes and lengths; availability depends on stock. Commonly used for fabrication, anchors, and general construction purposes.",
        tataAvailable: true,
        tataOfficial: true,
        indicativeRate: rateLine("ms-round-bars"),
      },
      {
        slug: "ms-channels",
        name: "MS Channels",
        shortDesc: "Mild steel channel sections for structural and fabrication use.",
        categorySlug: "structural-items",
        images: ["/products/v2/ms-channels-1.webp", "/products/v2/ms-channels-plate.webp"],
        image: "/products/v2/ms-channels-1.webp",
        imageAlt: "Structural steel sections stacked in long lengths",
        specs: [
          { label: "Sizes", value: "75 mm to 300 mm (ISMC)" },
          { label: "Thickness", value: "As per standard section" },
          { label: "Lengths", value: "6m / 12m" },
        ],
        useCases: ["Structural frames", "Purlins", "Support channels", "Fabrication"],
        variants: ["Equal flange", "Unequal flange"],
        sizes: ["75 mm", "100 mm", "125 mm", "150 mm", "200 mm", "250 mm", "300 mm"],
        materials: ["Mild steel (MS)", "IS 2062"],
        notes: "Available in standard channel sizes; availability depends on stock. Used for structural support, purlins, and fabrication.",
        tataAvailable: true,
        tataOfficial: true,
        indicativeRate: rateLine("ms-channels"),
      },
      {
        slug: "ms-i-beams-joists",
        name: "MS I-Beams & Joists",
        shortDesc: "Mild steel I-beams and joists for heavy structural support.",
        categorySlug: "structural-items",
        images: ["/products/v2/ms-i-beams-joists-1.webp"],
        image: "/products/v2/ms-i-beams-joists-1.webp",
        imageAlt: "Section-profile drawing of an I-beam (illustration, not a photograph)",
        specs: [
          { label: "Sizes", value: "75 mm to 300 mm (ISMB / ISJB)" },
          { label: "Lengths", value: "6m / 12m" },
          { label: "Grades", value: "IS 2062 mild steel" },
        ],
        useCases: ["Beams", "Columns", "Industrial sheds", "Bridges"],
        variants: ["I-beams (ISMB)", "Joists (ISJB)"],
        sizes: ["75 mm", "100 mm", "125 mm", "150 mm", "200 mm", "250 mm", "300 mm"],
        materials: ["Mild steel"],
        notes: "Available in standard I-section sizes; availability depends on stock. Contact us for specific sizes and load requirements.",
        tataAvailable: true,
        tataOfficial: true,
        indicativeRate: rateLine("ms-i-beams-joists"),
      },
      {
        slug: "gi-pipes",
        cardTag: "15 mm to 150 mm NB",
        name: "GI Pipes",
        shortDesc: "Galvanised iron pipes for water and general use.",
        categorySlug: "structural-items",
        specs: [
          { label: "NB sizes", value: "15 mm (1/2\") to 150 mm (6\") commonly" },
          { label: "Length", value: "6m standard" },
          { label: "Classes", value: "Light / Medium / Heavy (as per requirement)" },
        ],
        images: ["/products/gi-pipes.png"],
        image: "/products/gi-pipes.png",
        imageAlt: "Shiny galvanised iron pipes (GI pipes) stacked in an industrial environment",
        useCases: ["Water lines", "Structure", "Fencing"],
        variants: ["Light class", "Medium class", "Heavy class"],
        sizes: ["15 mm (1/2\")", "20 mm (3/4\")", "25 mm (1\")", "32 mm (1.25\")", "40 mm (1.5\")", "50 mm (2\")", "65 mm (2.5\")", "80 mm (3\")", "100 mm (4\")", "125 mm (5\")", "150 mm (6\")"],
        materials: ["Galvanised iron (GI)"],
        notes: "Available in different sizes and classes; availability depends on stock. Commonly used for water supply, fencing, and structural applications.",
        indicativeRate: rateLine("gi-pipes"),
      },
      {
        slug: "ms-pipes",
        name: "MS Pipes",
        shortDesc: "Mild steel pipes for structural and industrial applications.",
        categorySlug: "structural-items",
        images: ["/products/v2/ms-pipes-1.webp", "/products/gi-pipes.png"],
        image: "/products/v2/ms-pipes-1.webp",
        imageAlt: "Stacked square and rectangular hollow steel sections at the Siyaganj shop (round pipes are specified by nominal bore below)",
        specs: [
          { label: "NB range (round pipe)", value: "15 mm to 300 mm" },
          { label: "Length", value: "6 m" },
          { label: "Square and rectangular tube", value: "Hollow sections are also stocked; width, depth and wall thickness are confirmed with the rate" },
        ],
        useCases: ["Structural", "Handrails", "Conduit"],
        variants: ["Black MS pipes", "Galvanised MS pipes"],
        sizes: ["15 mm", "20 mm", "25 mm", "32 mm", "40 mm", "50 mm", "65 mm", "80 mm", "100 mm", "125 mm", "150 mm", "200 mm", "250 mm", "300 mm"],
        materials: ["Mild steel"],
        notes: "Black and galvanised mild steel pipes in 6 m lengths, cut to length at the counter.",
        tataAvailable: true,
        tataOfficial: true,
        indicativeRate: rateLine("ms-pipes"),
      },
      {
        slug: "ms-holepass",
        cardTag: "L-bracket, galvanised",
        name: "MS Holepass",
        shortDesc: "Galvanised MS L-shaped brackets with pre-drilled holes for pipe support, cable pass-through, and mounting.",
        categorySlug: "structural-items",
        specs: [
          { label: "Type", value: "L-shaped angle bracket" },
          { label: "Holes", value: "Central large hole with smaller fastener holes" },
          { label: "Finish", value: "Galvanised / zinc-coated" },
          { label: "Material", value: "Mild steel (MS)" },
        ],
        images: ["/products/front/ms-holepass.webp", "/products/ms-holepass.png"],
        image: "/products/front/ms-holepass.webp",
        imageAlt: "Bundles of galvanised MS holepass brackets, with three loose ones in front",
        useCases: ["Pipe support", "Cable pass-through", "Mounting brackets", "Structural support", "Fabrication"],
        materials: ["Mild steel", "Galvanised"],
        notes: "MS holepass brackets available in bulk. L-shaped with pre-drilled holes for secure mounting and pass-through. Contact us for sizes and quantity.",
      },
      {
        slug: "frp-bars",
        name: "FRP Bars",
        shortDesc: "Fibre-reinforced polymer bars for concrete reinforcement, fencing and construction.",
        categorySlug: "structural-items",
        alsoIn: ["fencing-material"],
        specs: [
          { label: "Diameter", value: "6 mm to 20 mm (commonly 8 mm, 10 mm, 12 mm, 16 mm)" },
          { label: "Rod length", value: "4 ft, 5 ft and 6 ft" },
          { label: "Weight by rod length", value: "4 ft: 530 g, 5 ft: 660 g, 6 ft: 790 g. These belong to a particular diameter and model, confirmed with the rate; they do not apply across 6 mm to 20 mm." },
          { label: "Material", value: "Glass fibre reinforced polymer" },
        ],
        images: ["/products/front/frp-bars.webp", "/products/frp-bars-1.png", "/products/frp-bars-2.png", "/products/frp-bars-3.png", "/videos/frp-bar.jpg"],
        imageAlt: "Bundles of green FRP bars, stacked",
        videos: ["/videos/frp-bar.mp4", "/videos/frp-pipe.mp4"],
        useCases: ["RCC", "Fencing", "Marine structures", "Bridges"],
        sizes: ["4 ft", "5 ft", "6 ft", "6 mm", "8 mm", "10 mm", "12 mm", "16 mm", "20 mm diameter"],
        materials: ["Glass fibre reinforced polymer (GFRP)"],
        notes: "Corrosion-resistant alternative to steel TMT, for designs that specify it. Available in 4 ft / 5 ft / 6 ft lengths and diameters 6 mm–20 mm; weight depends on the diameter and model.",
        indicativeRate: rateLine("frp-bars"),
      },
      {
        slug: "fiber-mesh",
        name: "Fibermesh",
        shortDesc: "Fibreglass reinforcement mesh for plaster, render and construction, to resist cracking.",
        categorySlug: "structural-items",
        specs: [
          { label: "Material", value: "Fiberglass" },
          { label: "Width", value: "4\", 6\", 8\", 1 m" },
        ],
        images: ["/products/front/fiber-mesh.webp", "/products/fiber-mesh-main.png", "/products/fiber-mesh-1.png", "/products/fiber-mesh-2.png", "/products/fiber-mesh-3.png", "/videos/fiber-mesh.jpg"],
        imageAlt: "Fibermesh rolls in several widths",
        videos: ["/videos/fiber-mesh.mp4"],
        useCases: ["Plaster reinforcement", "Wall plastering", "Crack prevention", "Construction"],
        sizes: ["4\"", "6\"", "8\"", "1 m"],
        materials: ["Fiberglass"],
        notes: "Fibre mesh for embedding in plaster or render. Available in widths of 4\", 6\", 8\" and 1 m.",
        indicativeRate: rateLine("fiber-mesh"),
      },
    ],
  },
  {
    slug: "fencing-material",
    name: "Fencing Material",
    description: "Chain link, barbed and concertina wire, jhatka wire, weld mesh and angle posts for boundaries, farms and security.",
    icon: "Box",
    image: "/products/brands/boarder/barbed-1.png",
    imageAlt: "Barbed wire and chain link fencing",
    products: [
      {
        slug: "chain-link-fencing",
        cardTag: "1 to 4 in mesh",
        name: "Chain Link Fencing",
        shortDesc: "Galvanised chain link mesh for compound fencing.",
        videos: ["/reels/chainlink-walkthrough.mp4"],
        categorySlug: "fencing-material",
        specs: [
          { label: "Chain link mesh opening", value: "1\" to 4\"" },
          { label: "Wire size", value: "1.5 mm to 4 mm" },
          { label: "Roll height", value: "3 ft to 10 ft" },
          { label: "Finish", value: "GI / PVC coated" },
          { label: "Roll length", value: "15 m, CM and Border" },
          { label: "Sold by", value: "Weight (kg), CM and Border" },
          { label: "Packing", value: "Rolls (CM and Border); compacted bundles (Tata Wiron)" },
        ],
        images: [
          "/products/front/chain-link-fencing.webp",
          "/products/brands/cm/chainlink-1.png",
          "/products/tata-chainlink-1.png",
          "/products/chain-link-wire.png",
          "/products/v2/chain-link-fencing-stock-1.webp",
        ],
        image: "/products/front/chain-link-fencing.webp",
        imageAlt: "Chain link rolls in Border, Tata Wiron D-Fence and CM",
        useCases: ["Fencing", "Boundaries"],
        variants: ["GI chain link", "PVC coated chain link"],
        sizes: ["Mesh: 1\"", "2\"", "3\"", "4\"", "Height: 3 ft", "4 ft", "5 ft", "6 ft", "8 ft", "10 ft"],
        materials: ["Galvanised iron", "PVC coated"],
        notes:
          "We manufacture chain link fencing under our CM and Border brands, for compound fencing, sports grounds and industrial boundaries. Tata Wiron D-Fence chain link is also supplied.",
        tataAvailable: true,
        tataOfficial: true,
        brandVariants: [
          {
            brandId: "cm",
            images: ["/products/brands/cm/chainlink-1.png", "/products/brands/cm/chainlink-2.png"],
            specs: [
              { label: "Chain link mesh opening", value: "1\" to 4\"" },
              { label: "Wire size", value: "1.5 mm to 4 mm" },
              { label: "Roll height", value: "3 ft to 10 ft" },
              { label: "Finish", value: "GI / PVC coated" },
              { label: "Roll length", value: "15 m" },
              { label: "Pack", value: "Roll" },
              { label: "Sold by", value: "Weight (kg)" },
            ],
            sizes: ["Mesh: 1\"", "2\"", "3\"", "4\"", "Height: 3 ft", "4 ft", "5 ft", "6 ft", "8 ft", "10 ft"],
            materials: ["Galvanised iron", "PVC coated"],
            useCases: ["Boundary fencing", "Sports grounds", "Industrial", "Farm"],
            notes: "CM brand chain link fencing (jali), made by us.",
          },
          {
            brandId: "border",
            images: [
              "/products/brands/boarder/chainlink-1.png",
              "/products/brands/boarder/chainlink-2.png",
              "/products/brands/boarder/barbed-chainlink-stack.png",
              "/products/brands/boarder/chainlink-3.png",
            ],
            specs: [
              { label: "Chain link mesh opening", value: "1\" to 4\"" },
              { label: "Wire size", value: "1.5 mm to 4 mm" },
              { label: "Roll height", value: "3 ft to 10 ft" },
              { label: "Finish", value: "GI / PVC coated" },
              { label: "Roll length", value: "15 m" },
              { label: "Pack", value: "Roll" },
              { label: "Sold by", value: "Weight (kg)" },
            ],
            sizes: ["Mesh: 1\"", "2\"", "3\"", "4\"", "Height: 3 ft", "4 ft", "5 ft", "6 ft", "8 ft", "10 ft"],
            materials: ["Galvanised iron", "PVC coated"],
            useCases: ["Boundary fencing", "Sports grounds", "Industrial", "Farm"],
            notes: "Border brand chain link fencing (jali), made by us.",
          },
          {
            brandId: "tata",
            images: ["/products/tata-chainlink-1.png"],
            specs: [
              { label: "Brand", value: "Tata Wiron D-Fence chain link" },
              { label: "Stocked configuration", value: "4 x 4 in mesh, 2.5 mm wire, 5 ft height, 15 m bundle" },
              { label: "Chain link mesh opening", value: "2 x 2 in (51 mm), 3 x 3 in (76 mm), 4 x 4 in (102 mm)" },
              { label: "Wire size", value: "2.5 mm, 2.64 mm, 3.0 mm" },
              { label: "Height", value: "4 ft, 5 ft, 6 ft" },
              { label: "Bundle length", value: "15 m and 30 m" },
              { label: "Pack", value: "Compacted bundle" },
              { label: "Finish", value: "Galvanised (GI)" },
            ],
            sizes: ["Mesh: 2 x 2 in", "3 x 3 in", "4 x 4 in", "Height: 4 ft", "5 ft", "6 ft"],
            materials: ["Galvanised iron"],
            useCases: ["High-quality boundary fencing", "Industrial and residential compounds"],
            notes: "Tata Wiron D-Fence chain link, made by Tata in 15 m and 30 m compacted bundles.",
          },
        ],
        indicativeRate: rateLine("chain-link-fencing"),
      },
      {
        slug: "barbed-wire",
        cardTag: "12 x 14 gauge, 2.5 mm",
        name: "Barbed Wire",
        shortDesc: "Barbed wire for boundary and security fencing, in CM, Border and Tata Wiron.",
        categorySlug: "fencing-material",
        specs: [
          { label: "Wire diameter", value: "Common: 12 x 14 gauge / 2.5 mm" },
          { label: "Types", value: "Single / Double strand" },
          { label: "Packing", value: "Coils up to 25 kg (varies by type and stock)" },
        ],
        images: [
          "/products/front/barbed-wire.webp",
          "/products/brands/boarder/barbed-1.png",
          "/products/tata-barbed-wire.png",
          "/products/barbed-wire.png",
        ],
        image: "/products/front/barbed-wire.webp",
        imageAlt: "Barbed wire coils in CM, Tata Wiron and Border",
        useCases: ["Security fencing", "Boundary fencing"],
        variants: ["Single strand", "Double strand", "2-point", "4-point"],
        sizes: ["Standard coils: 5 kg", "10 kg", "20 kg", "25 kg", "Packing: coils up to 25 kg (varies by type and stock)"],
        materials: ["Galvanised iron"],
        notes:
          "Available in different types and packing sizes; availability depends on stock. CM, Border, and Tata Wiron barbed wire. Packing: coils up to 25 kg (varies by type and stock).",
        tataAvailable: true,
        tataOfficial: true,
        brandVariants: [
          {
            brandId: "cm",
            images: ["/products/brands/cm/barbed-1.png"],
            specs: [
              { label: "Type", value: "Single strand / Double strand" },
              { label: "Common gauges", value: "12 x 14, 14 x 14 (commonly available)" },
              { label: "Coils", value: "Up to 25 kg" },
              { label: "Finish", value: "GI" },
            ],
            sizes: ["5 kg", "10 kg", "20 kg", "25 kg coils"],
            materials: ["Galvanised iron"],
            useCases: ["Farm fencing", "Boundary", "Security"],
            notes: "CM brand barbed wire. Available in single/double strand; gauges and coil sizes as per stock.",
          },
          {
            brandId: "border",
            images: [
              "/products/brands/boarder/barbed-1.png",
              "/products/brands/boarder/barbed-chainlink-stack.png",
              "/products/brands/boarder/chainlink-3.png",
            ],
            specs: [
              { label: "Type", value: "Single strand / Double strand" },
              { label: "Common gauges", value: "12 x 14, 14 x 14 (commonly available)" },
              { label: "Coils", value: "Up to 25 kg" },
              { label: "Finish", value: "GI / coated (as per stock)" },
            ],
            sizes: ["5 kg", "10 kg", "20 kg", "25 kg coils"],
            materials: ["Galvanised iron"],
            useCases: ["Farm fencing", "Boundary", "Security"],
            notes: "Border brand barbed wire. Available in single/double strand; gauges and coil sizes as per stock.",
          },
          {
            brandId: "tata",
            images: ["/products/tata-barbed-wire.png"],
            specs: [
              { label: "Brand", value: "Tata Wiron barbed wire" },
              { label: "Coating", value: "Patented coating technology (Tashiel-1000 type, as available)" },
              { label: "Packing", value: "Branded coils as per stock" },
            ],
            sizes: ["Standard coils as per Tata Wiron specification"],
            materials: ["Galvanised iron"],
            useCases: ["High durability security fencing", "Farm boundaries", "Perimeter fencing"],
            notes: "Tata Wiron barbed wire for long life and corrosion resistance. Availability as per Tata stock.",
          },
        ],
        indicativeRate: rateLine("barbed-wire"),
      },
    ],
  },
  {
    slug: "wiremesh",
    name: "Wiremesh",
    description: "MS, GI, aluminium and crimp wire mesh, mosquito net, SS fine mesh, chicken mesh and plastic hexa mesh for screening, poultry and garden fencing.",
    icon: "Grid3X3",
    image: "/products/gi-wire.png",
    imageAlt: "Wire mesh products",
    products: [
      {
        slug: "ms-wiremesh",
        name: "MS Wiremesh",
        shortDesc: "Mild steel wire mesh for reinforcement and screening.",
        categorySlug: "wiremesh",
        images: ["/products/v2/ms-wiremesh-1.webp", "/products/v2/ms-wiremesh-2.webp"],
        image: "/products/v2/ms-wiremesh-1.webp",
        imageAlt: "MS wiremesh, square-grid mild steel mesh",
        specs: [
          { label: "Mesh opening", value: "15 x 15 mm to 150 x 150 mm" },
          { label: "Supplied as", value: "Rolls and panels, cut to size at the counter" },
          { label: "Wire diameter", value: "1.2 mm on 15 x 15 mm; 1.6 mm on 25 x 25 mm; 2.5 mm on 50 x 50 mm" },
          { label: "Roll width", value: "1.2 m (about 3.94 ft)" },
          { label: "Roll length", value: "15 m" },
          { label: "Panel size", value: "1.2 x 2.4 m" },
        ],
        sizes: ["15 mm x 15 mm", "25 x 25 mm", "50 x 50 mm", "75 x 75 mm", "100 x 100 mm", "150 x 150 mm"],
        materials: ["Mild steel"],
        notes: "Square-grid mild steel mesh for indoor or painted use.",
        indicativeRate: rateLine("ms-wiremesh"),
      },
      {
        slug: "gi-wiremesh",
        name: "GI Wiremesh",
        shortDesc: "Galvanised iron wire mesh for corrosion-resistant screening and reinforcement.",
        categorySlug: "wiremesh",
        specs: [
          { label: "Mesh opening", value: "15 x 15 mm to 100 x 100 mm" },
          { label: "Supplied as", value: "Rolls, cut to size at the counter" },
          { label: "Wire diameter", value: "1.2 mm on 15 x 15 mm; 1.6 mm on 25 x 25 mm; 2.5 mm on 50 x 50 mm" },
          { label: "Roll width", value: "1.2 m (about 3.94 ft)" },
          { label: "Roll length", value: "15 m" },
        ],
        images: ["/products/gi-wiremesh.png"],
        image: "/products/gi-wiremesh.png",
        imageAlt: "GI wiremesh — galvanised iron woven wire mesh with uniform square openings",
        sizes: ["15 mm x 15 mm", "25 x 25 mm", "50 x 50 mm", "75 x 75 mm", "100 x 100 mm"],
        materials: ["Galvanised iron"],
        notes: "Zinc-coated wire mesh for outdoor and damp places.",
        indicativeRate: rateLine("gi-wiremesh"),
      },
      {
        slug: "aluminium-wiremesh",
        name: "Aluminium Wiremesh",
        shortDesc: "Aluminium wire mesh for lightweight, non-rust screening and filtration.",
        categorySlug: "wiremesh",
        images: ["/products/front/aluminium-wiremesh.webp", "/products/v2/aluminium-wiremesh-2.webp", "/products/v2/aluminium-wiremesh-3.webp", "/products/v2/aluminium-wiremesh-stock-1.webp"],
        image: "/products/front/aluminium-wiremesh.webp",
        imageAlt: "Rolls of fine woven wire cloth",
        specs: [
          { label: "Also called", value: "Aluminium jali" },
          { label: "Supplied as", value: "Cut to size at the counter" },
          { label: "Mesh count", value: "18 x 16 per inch" },
          { label: "Roll width", value: "3 ft and 4 ft" },
        ],
        materials: ["Aluminium"],
        notes: "Light aluminium mesh that does not rust. Mesh count is wires per inch, not an opening size; wire diameter is confirmed with the rate.",
        indicativeRate: rateLine("aluminium-wiremesh"),
      },
      {
        slug: "crimp-wiremesh",
        name: "Crimp Wiremesh",
        shortDesc: "Crimped wire mesh with pre-bent wires for stable square openings; screening, sifting, and reinforcement.",
        categorySlug: "wiremesh",
        specs: [
          { label: "Weave", value: "Crimped (pre-bent wires)" },
          { label: "Mesh opening", value: "15 x 15 mm to 150 x 150 mm" },
          { label: "Supplied as", value: "Rolls, cut to size at the counter" },
          { label: "Wire diameter", value: "2.5 mm on 25 x 25 mm; 3.0 mm on 50 x 50 mm" },
          { label: "Roll width", value: "1.2 m (about 3.94 ft)" },
          { label: "Roll length", value: "15 m" },
        ],
        images: ["/products/front/crimp-wiremesh.webp", "/products/crimp-wiremesh-1.png", "/products/crimp-wiremesh-2.png", "/products/crimp-wiremesh-3.png"],
        image: "/products/front/crimp-wiremesh.webp",
        imageAlt: "Crimped wire mesh rolls in several mesh sizes, one partly unrolled",
        sizes: ["15 mm x 15 mm", "25 x 25 mm", "50 x 50 mm", "75 x 75 mm", "100 x 100 mm", "150 x 150 mm"],
        materials: ["Mild steel", "Galvanised iron"],
        useCases: ["Screening", "Sifting", "Reinforcement", "Partitioning", "Security"],
        notes: "Crimped wire mesh holds its wires firmly at every crossing, so the openings stay square under load.",
        indicativeRate: rateLine("crimp-wiremesh"),
      },
      {
        slug: "expanded-metal-mesh",
        name: "Expanded Metal Mesh",
        shortDesc: "Diamond-pattern mesh slit and stretched from a single steel sheet: rigid, one piece, no welds. For gates, grills, guards, plaster and walkways.",
        categorySlug: "wiremesh",
        alsoIn: ["fencing-material"],
        specs: [
          { label: "Pattern", value: "Diamond pattern, slit and stretched from a single sheet" },
          { label: "Finish", value: "Plain, painted or galvanised" },
          { label: "Strand thickness", value: "0.5, 1.0 and 1.5 mm" },
          { label: "Diamond pitch", value: "10 x 20 mm and 20 x 40 mm, short way x long way (a pitch, not a clear opening)" },
          { label: "Supplied as", value: "1.2 x 2.4 m sheets; 0.5 mm material also in rolls 1 m wide x 10 m long" },
        ],
        images: ["/products/front/expanded-metal-mesh.webp", "/videos/expanded-mesh-closeup.jpg", "/videos/expanded-mesh.jpg"],
        videos: ["/videos/expanded-mesh.mp4", "/videos/expanded-mesh-closeup.mp4"],
        imageAlt: "Expanded metal mesh in rolls and flat sheets",
        useCases: ["Gates and grills", "Machine guards", "Plaster reinforcement", "Walkways and steps", "Fence panels"],
        materials: ["Mild steel", "Galvanised steel"],
        notes: "Rigid one-piece mesh with no welds, in mild steel and galvanised steel.",
      },
      {
        slug: "mosquito-net",
        cardTag: "Fibreglass, Al, GI, SS",
        name: "Mosquito Net",
        shortDesc: "Mosquito mesh (machhar jali) in rolls: fibreglass, aluminium, GI and stainless steel, cut to your window size.",
        categorySlug: "wiremesh",
        specs: [
          { label: "Also called", value: "Machhar jali, mosquito mesh, window jali" },
          { label: "Material options", value: "Fibreglass, aluminium, GI, stainless steel" },
          { label: "Form", value: "Rolls, cut to size at the counter" },
          { label: "Sold by", value: "Square foot" },
          { label: "Mesh count", value: "Fibreglass 18 x 16, aluminium 18 x 16, GI 16 x 16, SS 20 x 20, per inch" },
          { label: "Roll width", value: "3 ft and 4 ft, each material" },
        ],
        images: ["/products/front/mosquito-net.webp", "/videos/mosquito-net.jpg", "/videos/mosquito-net-cutting.jpg"],
        videos: ["/videos/mosquito-net-cutting.mp4", "/videos/mosquito-net.mp4"],
        image: "/products/front/mosquito-net.webp",
        imageAlt: "Fine metallic mosquito net mesh in rolls",
        useCases: ["Mosquito screening", "Insect barriers", "Ventilation", "Doors and windows"],
        materials: ["Fibreglass", "Aluminium", "Galvanised iron", "Stainless steel"],
        notes: "Mosquito mesh in fibreglass, aluminium, GI and stainless steel, cut from the roll at the counter and sold by the square foot. Mesh count is wires per inch, not an opening size; wire or thread diameter depends on the material and is confirmed with the rate.",
        indicativeRate: rateLine("mosquito-net"),
      },
      {
        slug: "ss-fine-mesh",
        name: "SS Fine Mesh",
        shortDesc: "Stainless steel fine mesh (SS mosquito mesh) for insect screens, filtration and sieving; supplied in rolls.",
        categorySlug: "wiremesh",
        specs: [
          { label: "Weave", value: "Woven wire cloth" },
          { label: "Form", value: "Rolls, cut to size at the counter" },
          { label: "Sold by", value: "Square foot" },
          { label: "Mesh count", value: "20, 40 and 60 per inch" },
          { label: "Roll width", value: "1 m" },
        ],
        images: ["/products/front/ss-fine-mesh.webp", "/products/ss-fine-mesh.png", "/products/ss-fine-mesh-1.png"],
        image: "/products/front/ss-fine-mesh.webp",
        imageAlt: "SS fine mesh rolls, with mesh samples in front",
        useCases: ["Screening", "Filtration", "Mosquito net", "Insect barriers", "Ventilation"],
        materials: ["Stainless steel, SS 304"],
        notes: "Woven SS 304 stainless steel mesh in rolls, cut to size at the counter and sold by the square foot. Mesh count is wires per inch; wire diameter and aperture are confirmed with the rate, since the count alone does not fix them.",
        indicativeRate: rateLine("ss-fine-mesh"),
      },
      {
        slug: "chicken-net",
        name: "GI Chicken Mesh (Poultry Mesh)",
        shortDesc: "Hexagonal galvanised wire net for poultry, enclosures, and light fencing.",
        categorySlug: "wiremesh",
        alsoIn: ["fencing-material"],
        specs: [
          { label: "Also called", value: "Murga jali" },
          { label: "Mesh opening", value: "Hexagonal, 25 mm nominal (about 1 in)" },
          { label: "Wire diameter", value: "0.7 mm" },
          { label: "Roll width", value: "1 m" },
          { label: "Roll length", value: "30 m" },
          { label: "Supplied as", value: "Rolls, cut by the metre" },
        ],
        images: ["/products/front/chicken-net.webp", "/products/chicken-net-1.png", "/products/v2/chicken-net-stock-1.webp"],
        imageAlt: "Three rolls of galvanised chicken net",
        useCases: ["Poultry enclosures", "Bird cages", "Light fencing"],
        materials: ["Galvanised iron"],
        notes: "Hexagonal galvanised wire net, sold off the roll and cut by the metre.",
        indicativeRate: rateLine("chicken-net"),
      },
      {
        slug: "plastic-hexagonal-poultry-mesh",
        name: "Plastic Hexa Mesh",
        shortDesc: "Plastic hexagonal mesh for poultry, garden fencing, and light barriers.",
        categorySlug: "wiremesh",
        alsoIn: ["fencing-material"],
        specs: [
          { label: "Also called", value: "PVC hexa mesh" },
          { label: "Mesh opening", value: "Hexagonal, 25 mm nominal" },
          { label: "Roll height", value: "1.2 m (about 3.94 ft)" },
          { label: "Roll length", value: "25 m" },
          { label: "Colours", value: "Blue, white, green, black, orange" },
          { label: "Supplied as", value: "Rolls" },
        ],
        images: ["/products/front/plastic-hexa-mesh-range.webp", "/products/front/plastic-hexagonal-poultry-mesh.webp", "/products/hexa-mesh-1.png", "/products/hexa-mesh-2.png"],
        image: "/products/front/plastic-hexa-mesh-range.webp",
        imageAlt: "Plastic hexa mesh rolls in blue, white, green, black and orange",
        useCases: ["Poultry", "Garden fencing", "Pet enclosures"],
        materials: ["Plastic"],
        notes: "Light plastic hexagonal mesh in blue, white, green, black and orange rolls.",
        indicativeRate: rateLine("plastic-hexagonal-poultry-mesh"),
      },
      {
        slug: "square-mesh",
        name: "Plastic Square Mesh",
        shortDesc: "Plastic square-hole mesh in five colours, in rolls for gardens and light barriers.",
        categorySlug: "wiremesh",
        alsoIn: ["fencing-material"],
        specs: [
          { label: "Mesh opening", value: "Square, 10 x 10 mm" },
          { label: "Roll height", value: "1 m (about 3.28 ft)" },
          { label: "Roll length", value: "25 m" },
          { label: "Colours", value: "Blue, white, green, black, orange" },
          { label: "Supplied as", value: "Rolls" },
        ],
        images: ["/products/front/square-mesh.webp", "/products/square-mesh-1.png", "/products/square-mesh-2.png"],
        image: "/products/front/square-mesh.webp",
        imageAlt: "Plastic square mesh rolls in blue, white, green, black and orange",
        materials: ["Plastic"],
        useCases: ["Poultry", "Garden fencing", "Screening", "Light barriers"],
        notes: "Light, rust-free plastic net with square holes, in blue, white, green, black and orange rolls.",
        indicativeRate: rateLine("square-mesh"),
      },
    ],
  },
  {
    slug: "welded-mesh",
    name: "Welded Mesh",
    description: "GI weldmesh, MS weldmesh, and PVC coated weldmesh for reinforcement and partitioning.",
    icon: "Grid3X3",
    products: [
      {
        slug: "gi-weldmesh",
        cardTag: "15 to 150 mm openings",
        name: "GI Weldmesh",
        shortDesc: "Galvanised iron welded wire mesh for reinforcement, partitioning, and corrosion-resistant use.",
        categorySlug: "welded-mesh",
        alsoIn: ["fencing-material"],
        specs: [
          { label: "Openings supplied", value: "15 x 15, 25 x 25, 50 x 50, 75 x 75, 100 x 100 and 150 x 150 mm" },
          { label: "Roll", value: "1.5 m wide x 15 m long: 25 x 25 mm clear opening, 2.5 mm wire" },
          { label: "Panel", value: "1.2 x 2.4 m: 50 x 50 mm clear opening, 3 mm wire" },
          { label: "Other openings", value: "Wire diameter and roll or panel size are confirmed with the rate" },
          { label: "Supplied as", value: "Rolls and panels, cut to size at the counter" },
          { label: "Finish", value: "Galvanised (GI)" },
        ],
        images: ["/products/front/gi-weldmesh.webp", "/products/gi-weldmesh-main.png", "/products/gi-weldmesh-1.png", "/videos/weldmesh.jpg", "/videos/weldmesh-cutting.jpg", "/products/v2/gi-weldmesh-stock-1.webp"],
        videos: ["/videos/weldmesh.mp4", "/videos/weldmesh-cutting.mp4"],
        image: "/products/front/gi-weldmesh.webp",
        imageAlt: "GI weldmesh roll",
        useCases: ["RCC slabs", "Partition", "Cages", "Fencing", "Reinforcement"],
        sizes: ["15 mm x 15 mm", "25 x 25 mm", "50 x 50 mm", "75 x 75 mm", "100 x 100 mm", "150 x 150 mm"],
        materials: ["Galvanised iron wire"],
        notes: "Galvanised welded mesh in rolls and panels, cut to size. Used for partitions, cages, fencing and RCC slab reinforcement.",
        indicativeRate: rateLine("gi-weldmesh"),
      },
      {
        slug: "ms-weldmesh",
        cardTag: "15 to 150 mm openings",
        name: "MS Weldmesh",
        shortDesc: "Mild steel welded wire mesh for reinforcement and partitioning.",
        categorySlug: "welded-mesh",
        specs: [
          { label: "Openings supplied", value: "15 x 15, 25 x 25, 50 x 50, 75 x 75, 100 x 100 and 150 x 150 mm" },
          { label: "Roll", value: "1.5 m wide x 15 m long: 25 x 25 mm clear opening, 2.5 mm wire" },
          { label: "Panel", value: "1.2 x 2.4 m: 50 x 50 mm clear opening, 3 mm wire" },
          { label: "Other openings", value: "Wire diameter and roll or panel size are confirmed with the rate" },
          { label: "Supplied as", value: "Rolls and panels, cut to size at the counter" },
          { label: "Finish", value: "Plain, uncoated" },
        ],
        images: ["/products/front/ms-weldmesh.webp", "/products/ms-weldmesh-1.png", "/videos/weldmesh.jpg"],
        videos: ["/videos/weldmesh.mp4", "/videos/weldmesh-cutting.mp4"],
        image: "/products/front/ms-weldmesh.webp",
        imageAlt: "Stacked weldmesh rolls",
        useCases: ["RCC slabs", "Partition", "Cages", "Reinforcement"],
        sizes: ["15 mm x 15 mm", "25 x 25 mm", "50 x 50 mm", "75 x 75 mm", "100 x 100 mm", "150 x 150 mm"],
        materials: ["Mild steel wire"],
        notes: "Uncoated mild steel welded mesh in rolls and panels, cut to size. Used for partitions, cages and RCC slab reinforcement.",
        indicativeRate: rateLine("ms-weldmesh"),
      },
      {
        slug: "pvc-coated-weldmesh",
        cardTag: "25 x 25 mm, 3 ft x 15 m",
        name: "PVC Coated Weldmesh",
        shortDesc: "PVC coated welded wire mesh in rolls for fencing, partitions, and corrosion-resistant applications.",
        categorySlug: "welded-mesh",
        alsoIn: ["fencing-material"],
        specs: [
          { label: "Coating", value: "PVC coated" },
          { label: "Form", value: "Rolls, cut to size at the counter" },
          { label: "Mesh opening", value: "Square grid, 25 x 25 mm finished opening" },
          { label: "Roll height", value: "3 ft" },
          { label: "Roll length", value: "15 m" },
          { label: "Colour", value: "Green" },
        ],
        images: ["/products/front/pvc-coated-weldmesh.webp", "/products/pvc-coated-weldmesh.png", "/products/v2/pvc-coated-weldmesh-stock-1.webp"],
        videos: ["/videos/weldmesh.mp4"],
        image: "/products/front/pvc-coated-weldmesh.webp",
        imageAlt: "Green PVC coated weldmesh rolls",
        useCases: ["Fencing", "Partitions", "Cages", "Boundary", "Corrosion-resistant screening"],
        materials: ["Steel wire", "PVC coating"],
        notes: "Welded steel wire mesh with a green PVC coat over the wire, in rolls.",
        indicativeRate: rateLine("pvc-coated-weldmesh"),
      },
    ],
  },
  {
    slug: "perforated-sheets",
    name: "Perforated Sheets",
    description: "GI and MS perforated sheets (chaddar jali) for screening and filtration. SS and aluminium sheet on request.",
    icon: "Grid3X3",
    products: [
      {
        slug: "gi-perforated-sheet",
        name: "GI Perforated Sheet",
        shortDesc: "Galvanised iron perforated sheet (chaddar jali) for screening, ventilation, and filtration.",
        categorySlug: "perforated-sheets",
        specs: [
          { label: "Material", value: "Galvanised iron (GI)" },
          { label: "Thickness", value: "0.5 mm to 3 mm" },
          { label: "Hole pattern", value: "Round, square, slot, hexagonal" },
          { label: "Also called", value: "Chaddar jali, punched sheet" },
          { label: "Sheet size", value: "1,220 x 2,440 mm (4 x 8 ft)" },
          { label: "Round hole diameters", value: "2, 3, 5 and 6 mm in 1 mm sheet (catalogue series)" },
          { label: "Hole pitch and open area", value: "Set by the manufacturer's specification, confirmed per order" },
        ],
        images: ["/products/front/gi-perforated-sheet.webp", "/products/gi-perforated-1.png", "/products/gi-perforated-2.png", "/products/gi-perforated-3.png", "/videos/perforated-sheet.jpg", "/videos/perforated-cutting.jpg", "/products/v2/gi-perforated-sheet-stock-1.webp"],
        videos: ["/videos/perforated-sheet.mp4", "/videos/perforated-cutting.mp4"],
        image: "/products/front/gi-perforated-sheet.webp",
        imageAlt: "Perforated sheet in rolls and flat sheets, with several hole sizes",
        useCases: ["Screens", "Ventilation", "Filtration", "Architectural"],
        variants: ["Round holes", "Square holes", "Slot holes", "Hexagonal"],
        materials: ["Galvanised iron"],
        notes: "Galvanised perforated sheet in round, square, slot and hexagonal patterns, cut to your size.",
        indicativeRate: rateLine("gi-perforated-sheet"),
      },
      {
        slug: "ms-perforated-sheet",
        name: "MS Perforated Sheet",
        shortDesc: "Mild steel perforated sheet (chaddar jali) for screening and filtration.",
        categorySlug: "perforated-sheets",
        specs: [
          { label: "Material", value: "Mild steel (MS)" },
          { label: "Thickness", value: "0.5 mm to 3 mm" },
          { label: "Hole pattern", value: "Round, square, slot" },
          { label: "Also called", value: "Chaddar jali, punched sheet" },
          { label: "Sheet size", value: "1,220 x 2,440 mm (4 x 8 ft)" },
          { label: "Round hole diameters", value: "2, 3, 5 and 6 mm in 1 mm sheet (catalogue series)" },
          { label: "Hole pitch and open area", value: "Set by the manufacturer's specification, confirmed per order" },
        ],
        images: ["/products/front/ms-perforated-sheet.webp", "/products/perforated-sheet.png", "/products/perforated-sheet-2.png", "/videos/perforated-sheet.jpg", "/products/v2/ms-perforated-sheet-stock-1.webp"],
        videos: ["/videos/perforated-sheet.mp4", "/videos/perforated-cutting.mp4"],
        image: "/products/front/ms-perforated-sheet.webp",
        imageAlt: "Three perforated sheets with small, medium and large round holes",
        useCases: ["Screens", "Ventilation", "Filtration"],
        variants: ["Round holes", "Square holes", "Slot holes"],
        materials: ["Mild steel"],
        notes: "Mild steel perforated sheet in round, square and slot patterns, cut to your size. For indoor use or for painting.",
        indicativeRate: rateLine("ms-perforated-sheet"),
      },
    ],
  },
  {
    slug: "wires",
    name: "Wires",
    description: "MS and GI wire, binding wire, jhatka wire, clutch wire, wire rope, and concertina wire.",
    icon: "Grid3X3",
    image: "/products/gi-wire.png",
    products: [
      {
        slug: "gi-wire",
        name: "GI Wire",
        shortDesc: "Galvanised iron wire for binding, fencing, and general use. Tata Wiron available.",
        categorySlug: "wires",
        alsoIn: ["fencing-material"],
        specs: [
          { label: "Gauge", value: "8 SWG to 18 SWG (4.06 mm to 1.22 mm)" },
          { label: "Sold by", value: "Weight (kg)" },
          { label: "Packing", value: "Loose wire in 5, 10 and 25 kg packs, weighed from bulk coils" },
        ],
        /** Local wire first, then Tata. */
        images: [
          "/products/front/gi-wire.webp",
          "/products/gi-wire-local-1.png",
          "/products/gi-wire-local-2.png",
          "/products/tata-gi-wire-1.png",
          "/products/tata-gi-wire-2.png",
        ],
        image: "/products/front/gi-wire.webp",
        imageAlt: "GI wire coils",
        sizes: ["8 SWG", "10 SWG", "12 SWG", "14 SWG", "16 SWG", "18 SWG"],
        materials: ["Galvanised iron"],
        useCases: ["Binding", "Fencing", "General purpose", "Agricultural use"],
        notes: "GI wire in coils, sold by weight. Tata Wiron GI wire in stock.",
        tataAvailable: true,
        tataOfficial: true,
        brandVariants: [
          {
            brandId: "tata",
            images: ["/products/tata-gi-wire-1.png", "/products/tata-gi-wire-2.png"],
            specs: [
              { label: "Brand", value: "Tata Wiron GI farming wire" },
              { label: "Stocked configuration", value: "10 kg bundle of 4.0 mm GI farming wire" },
              { label: "Pack", value: "10 kg bundle" },
              { label: "Tata catalogue range", value: "2.0, 2.5, 3.0 and 4.0 mm in 10 kg bundles (other sizes only on request)" },
            ],
            sizes: ["4.0 mm (stocked)", "2.0 mm", "2.5 mm", "3.0 mm"],
            materials: ["Galvanised iron"],
            useCases: ["Binding", "General purpose tying", "Light fencing"],
            notes: "Tata Wiron GI farming wire. The 4.0 mm 10 kg bundle is the pack on the shelf; the other diameters are Tata's catalogue range.",
          },
        ],
        indicativeRate: rateLine("gi-wire"),
      },
      {
        slug: "binding-wire",
        name: "Binding Wire",
        shortDesc: "Annealed binding wire for RCC work.",
        categorySlug: "wires",
        alsoIn: ["structural-items"],
        specs: [
          { label: "Gauge", value: "16–18 SWG" },
          { label: "Finish", value: "Black, annealed" },
          { label: "Packing", value: "Coils up to 50 kg (varies by gauge and stock)" },
        ],
        images: ["/products/front/binding-wire.webp", "/products/binding-wire-main.png", "/products/binding-wire.png", "/videos/binding-wire.jpg", "/videos/binding-wire-closeup.jpg"],
        videos: ["/videos/binding-wire.mp4", "/videos/binding-wire-closeup.mp4"],
        image: "/products/front/binding-wire.webp",
        imageAlt: "Black binding wire coils beside Tata Wiron bundles",
        useCases: ["RCC binding", "Reinforcement tying"],
        variants: ["Annealed binding wire"],
        sizes: ["16 SWG", "18 SWG", "Packing: coils up to 50 kg (varies by gauge and stock)"],
        materials: ["Annealed mild steel"],
        notes: "Available in different pack sizes; availability depends on stock. Specifically designed for RCC reinforcement tying work. Packing: coils up to 50 kg (varies by gauge and stock).",
        tataAvailable: true,
        indicativeRate: rateLine("binding-wire"),
      },
      {
        slug: "jhatka-machine-fencing-wire",
        name: "Jhatka Wire",
        shortDesc: "Jhatka machine wire for fencing and agricultural use; quality wire for boundaries and farm applications.",
        categorySlug: "wires",
        alsoIn: ["fencing-material"],
        specs: [
          { label: "Type", value: "GI steel fencing wire" },
          { label: "Wire diameter", value: "1.5 mm" },
          { label: "Packing", value: "100 m cut-length coils" },
          { label: "Use", value: "Fencing, agricultural boundaries, jhatka machines" },
        ],
        images: ["/products/front/jhatka-machine-fencing-wire.webp", "/products/nylon-jhatka-wire.png", "/products/jhatka-machine-fencing-wire-1.png", "/products/jhatka-machine-fencing-wire-2.png"],
        videos: ["/videos/jhatka-machine.mp4"],
        image: "/products/front/jhatka-machine-fencing-wire.webp",
        imageAlt: "Red jhatka cord coils and GI jhatka wire on reels",
        useCases: ["Farm fencing", "Boundary wire", "Jhatka machine use", "Agricultural fencing"],
        variants: ["Jhatka wire", "Fencing wire coils"],
        materials: ["Galvanised steel", "GI wire"],
        notes: "GI steel fencing wire, 1.5 mm, in 100 m cut-length coils, for jhatka machine lines and farm boundaries.",
        indicativeRate: rateLine("jhatka-machine-fencing-wire"),
      },
      {
        slug: "clutch-wire",
        name: "Clutch Wire",
        shortDesc: "Clutch wire for automotive and machinery applications; supplied in spools.",
        categorySlug: "wires",
        specs: [
          { label: "Gauge", value: "As per requirement (thin gauge for clutch cables)" },
          { label: "Packing", value: "Spools / coils" },
          { label: "Finish", value: "Galvanised / coated as per stock" },
        ],
        images: ["/products/clutch-wire-1.png", "/products/clutch-wire-2.png"],
        image: "/products/clutch-wire-1.png",
        imageAlt: "Clutch wire spools for automotive and machinery use",
        useCases: ["Clutch assemblies", "Automotive cables", "Machinery linkages", "Control cables"],
        variants: ["Clutch cable wire", "Control wire spools"],
        sizes: ["Spool sizes and lengths as per stock"],
        materials: ["Steel", "Galvanised"],
        notes: "Available in spools; used for clutch cables and similar applications. Contact us for gauge, length, and quantity.",
        indicativeRate: rateLine("clutch-wire"),
      },
      {
        slug: "ms-wire-rope",
        name: "MS Wire Rope",
        shortDesc: "Mild steel wire rope for lifting, rigging, tying, and industrial use.",
        categorySlug: "wires",
        images: ["/products/front/ms-wire-rope.webp", "/products/v2/ms-wire-rope-1.webp", "/products/v2/ms-wire-rope-2.webp", "/products/ms-wire-rope-2.png"],
        image: "/products/front/ms-wire-rope.webp",
        imageAlt: "Wire rope on wooden drums and in coils, with rope clamps",
        specs: [{ label: "Diameter", value: "2 mm to 20+ mm" }, { label: "Supplied", value: "By the metre, cut to your length, or by the full reel (500 m)" }],
        useCases: ["Hoisting", "Rigging", "Pulling", "Lifting", "Tying"],
        materials: ["Mild steel (MS)"],
        notes: "Plain steel wire rope for dry or protected use.",
        indicativeRate: rateLine("ms-wire-rope"),
      },
      {
        slug: "ss-wire-rope",
        name: "SS Wire Rope",
        shortDesc: "Stainless steel wire rope for lifting, rigging, and industrial use with corrosion resistance.",
        categorySlug: "wires",
        specs: [{ label: "Diameter", value: "2 mm to 20+ mm" }, { label: "Supplied", value: "By the metre, cut to your length, or by the full reel (305 m)" }],
        images: ["/products/front/ss-wire-rope.webp", "/products/ss-wire-rope.png", "/products/ss-wire-rope-2.png"],
        image: "/products/front/ss-wire-rope.webp",
        imageAlt: "Wire rope on wooden spools",
        useCases: ["Hoisting", "Rigging", "Pulling", "Lifting", "Tying", "Marine and corrosive environments"],
        materials: ["Stainless steel (SS)"],
        notes: "Stainless steel wire rope for damp, marine and corrosive places.",
        indicativeRate: rateLine("ss-wire-rope"),
      },
      {
        slug: "gi-wire-rope",
        name: "GI Wire Rope",
        shortDesc: "Galvanised iron wire rope for lifting, rigging, and industrial use with corrosion resistance.",
        categorySlug: "wires",
        specs: [{ label: "Diameter", value: "2 mm to 20+ mm" }, { label: "Supplied", value: "By the metre, cut to your length, or by the full reel (500 m)" }],
        images: ["/products/front/gi-wire-rope.webp"],
        image: "/products/front/gi-wire-rope.webp",
        imageAlt: "GI wire rope coil",
        useCases: ["Hoisting", "Rigging", "Pulling", "Lifting", "Tying", "Outdoor applications"],
        materials: ["Galvanised iron (GI)"],
        notes: "Zinc-coated steel wire rope for outdoor work.",
        indicativeRate: rateLine("gi-wire-rope"),
      },
      {
        slug: "wire-rope-clamp",
        name: "Wire Rope Clamp",
        shortDesc: "U-bolt wire rope clips for securing eyes, loops, and connections in wire rope.",
        categorySlug: "wires",
        specs: [
          { label: "Type", value: "U-bolt wire rope clip" },
          { label: "Finish", value: "Galvanised" },
        ],
        images: ["/products/front/wire-rope-clamp.webp"],
        image: "/products/front/wire-rope-clamp.webp",
        imageAlt: "Galvanised U-bolt wire rope clamp",
        useCases: ["Rigging", "Eye splicing", "Wire rope connections", "Securing loops"],
        materials: ["Galvanised steel"],
        notes: "Wire rope clamps for forming eyes and securing wire rope connections. Each size fits a rope-diameter range given by the maker; we confirm the range for the size you ask for. No lifting rating is stated here. Contact us for size and quantity.",
        indicativeRate: rateLine("wire-rope-clamp"),
      },
      {
        slug: "concertina-wire",
        name: "Concertina Wire",
        shortDesc: "Coiled barbed wire for high-security perimeter fencing.",
        categorySlug: "wires",
        alsoIn: ["fencing-material"],
        specs: [
          { label: "Type", value: "Single coil / Double coil" },
          { label: "Coil diameter", value: "450 mm and 600 mm" },
          { label: "Opened length per coil", value: "450 mm coil: 8 m; 600 mm coil: 9 m, as supplied. Do not stretch a coil past its length." },
        ],
        images: ["/products/front/concertina-wire.webp", "/products/concertina-wire-main.png", "/products/concertina-wire-1.png", "/videos/concertina-wire.jpg", "/videos/concertina-closeup.jpg"],
        videos: ["/videos/concertina-wire.mp4", "/videos/concertina-closeup.mp4"],
        image: "/products/front/concertina-wire.webp",
        imageAlt: "Concertina wire coils in four sizes",
        useCases: ["Security fencing", "Perimeter", "Industrial boundaries"],
        materials: ["Galvanised steel"],
        notes: "Galvanised concertina wire in single and double coil, for walls, posts and the top of chain link fencing.",
        indicativeRate: rateLine("concertina-wire"),
      },
    ],
  },
  {
    slug: "construction-tools",
    name: "Construction Tools",
    description: "Crowbar, sledge hammer, shovel (faurdha), pickaxe (geti), shikanja, cover blocks, welding rods, sponge and cutting discs.",
    icon: "Wrench",
    products: [
      {
        slug: "sr-crowbar",
        name: "Crowbar",
        shortDesc: "Heavy-duty SR crowbar (sabbal) for demolition, prying and digging on site.",
        categorySlug: "construction-tools",
        specs: [{ label: "Brand", value: "SR" }, { label: "Also called", value: "Sabbal" }],
        images: ["/products/front/sr-crowbar.webp", "/products/sr-crowbar-1.png", "/products/sr-crowbar-2.png"],
        image: "/products/front/sr-crowbar.webp",
        imageAlt: "Crowbars (sabbal) in bundles, black with orange tips",
        useCases: ["Demolition", "Digging", "Prying"],
        indicativeRate: rateLine("sr-crowbar"),
      },
      {
        slug: "sr-sledge-hammer",
        name: "Sledge Hammer",
        shortDesc: "Heavy-duty SR sledgehammer heads for demolition, driving stakes, and construction.",
        categorySlug: "construction-tools",
        specs: [
          { label: "Brand", value: "SR" },
          { label: "Size marking", value: "5M, 10M, 15M (maker's marking). Head weight in kg is read from the supplier label and confirmed with the rate." },
          { label: "Also called", value: "Ghan" },
        ],
        images: ["/products/front/sr-sledge-hammer.webp", "/products/sr-sledge-hammer.png"],
        image: "/products/front/sr-sledge-hammer.webp",
        imageAlt: "SR sledgehammer heads in blue — 5M, 10M, 15M sizes",
        useCases: ["Demolition", "Driving stakes", "Breaking concrete", "Construction", "Blacksmithing"],
        sizes: ["5M", "10M", "15M"],
        materials: ["Steel"],
        notes: "SR brand sledgehammer heads in multiple sizes. Contact us for availability and handle options.",
        indicativeRate: rateLine("sr-sledge-hammer"),
      },
      {
        slug: "sr-hoe-faurdha",
        name: "Shovel (Faurdha)",
        shortDesc: "SR shovel (faurdha, phawda) blade for farm, garden and site digging; handle fitted after purchase.",
        categorySlug: "construction-tools",
        specs: [{ label: "Brand", value: "SR" }, { label: "Type", value: "Blade only; handle fitted after purchase" }, { label: "Also called", value: "Faurdha, phawda" }],
        images: [
          "/products/front/sr-hoe-faurdha-range.webp",
          "/products/front/sr-hoe-faurdha.webp",
          "/products/front/sr-hoe-faurdha-red-square.webp",
          "/products/front/sr-hoe-faurdha-blue.webp",
          "/products/front/sr-hoe-faurdha-red.webp",
          "/products/front/sr-hoe-faurdha-orange.webp",
          "/products/v2/sr-hoe-faurdha-stock-1.webp",
        ],
        image: "/products/front/sr-hoe-faurdha-range.webp",
        imageAlt: "Shovel (faurdha) blades in several colours, with separate handles",
        useCases: ["Agriculture", "Gardening", "Digging"],
        indicativeRate: rateLine("sr-hoe-faurdha"),
      },
      {
        // No indicativeRate and no sizes yet: the owner has not given them, so the page says "Ask for the rate".
        slug: "shovel-d-handle",
        name: "Shovel with D Handle",
        shortDesc: "Square-mouth shovel with a D handle, for lifting and moving sand, gravel, soil and concrete mix. Tata and SR.",
        categorySlug: "construction-tools",
        specs: [
          { label: "Brand", value: "Tata, SR" },
          { label: "Type", value: "Square blade with D handle (complete tool)" },
          { label: "Finish", value: "Black (Tata), blue (SR)" },
        ],
        images: ["/products/front/shovel-d-handle.webp"],
        image: "/products/front/shovel-d-handle.webp",
        imageAlt: "Square-mouth shovels with D handles: Tata in black, SR in blue",
        useCases: ["Loading sand and gravel", "Moving soil", "Concrete mixing", "Site work"],
        variants: ["Tata, black", "SR, blue"],
      },
      {
        slug: "sr-pickaxe-geti",
        name: "Pickaxe (Geti)",
        shortDesc: "SR pickaxe (geti) heads for breaking hard ground, trench work and demolition.",
        categorySlug: "construction-tools",
        specs: [{ label: "Brand", value: "SR" }, { label: "Also called", value: "Geti" }],
        images: [
          "/products/front/sr-pickaxe-geti.webp",
          "/products/sr-pickaxe-geti-1.png",
          "/products/sr-pickaxe-geti-2.png",
          "/products/sr-pickaxe-geti-3.png",
          "/products/sr-pickaxe-geti-4.png",
          "/products/sr-pickaxe-geti-5.png",
          "/products/v2/sr-pickaxe-geti-stock-1.webp",
        ],
        image: "/products/front/sr-pickaxe-geti.webp",
        imageAlt: "Pickaxe (geti) heads in four colours, with separate handles",
        useCases: ["Breaking ground", "Rock and soil", "Construction"],
        indicativeRate: rateLine("sr-pickaxe-geti"),
      },
      {
        slug: "santing-shikanja",
        name: "Shikanja",
        shortDesc: "Heavy-duty construction clamps for formwork and shuttering.",
        categorySlug: "construction-tools",
        images: ["/products/front/santing-shikanja.webp", "/products/santing-shikanja-1.png"],
        image: "/products/front/santing-shikanja.webp",
        imageAlt: "Santing / shikanja shuttering clamps, stacked",
        specs: [
          { label: "Also called", value: "Santing, shuttering clamp" },
          { label: "Sold by", value: "Piece" },
          { label: "Overall length", value: "600 mm (23.6 in) and 900 mm (35.4 in)" },
        ],
        materials: ["Steel flat bar"],
        useCases: ["RCC slab casting", "Beam formwork", "Shuttering"],
        indicativeRate: rateLine("santing-shikanja"),
      },
      {
        slug: "concrete-cover-block",
        name: "Concrete Cover Blocks",
        shortDesc: "Concrete cover blocks (spacers) for RCC rebar cover.",
        categorySlug: "construction-tools",
        alsoIn: ["structural-items"],
        images: ["/products/front/concrete-cover-block.webp", "/products/concrete-cover-block-1.png", "/products/concrete-cover-block-2.png", "/products/concrete-cover-block-3.png"],
        image: "/products/front/concrete-cover-block.webp",
        imageAlt: "Concrete cover blocks, stacked, with three in front",
        useCases: ["RCC slabs", "Beams", "Columns"],
        sizes: ["20 mm", "25 mm", "30 mm", "40 mm", "50 mm cover"],
        indicativeRate: rateLine("concrete-cover-block"),
      },
      {
        slug: "welding-rods",
        name: "Welding Rods",
        shortDesc: "Arc welding electrodes in various grades.",
        categorySlug: "construction-tools",
        specs: [
          { label: "Types", value: "E6013, E7018 commonly requested" },
          { label: "Sizes", value: "2.5 mm, 3.15 mm, 4.0 mm" },
          { label: "Packing", value: "1 kg / 5 kg boxes (varies by brand)" },
        ],
        images: ["/products/front/welding-rods.webp"],
        image: "/products/front/welding-rods.webp",
        imageAlt: "Assortment of welding rods with different coloured coatings",
        useCases: ["MS fabrication", "Repair work"],
        variants: ["E6013", "E7018", "E7024", "E6010"],
        sizes: ["2.5 mm", "3.15 mm", "4.0 mm"],
        materials: ["Coated electrodes"],
        notes: "Available in different types and sizes; availability depends on stock. Commonly requested types include E6013 and E7018 for general fabrication and repair work.",
        indicativeRate: rateLine("welding-rods"),
      },
      {
        slug: "sponge",
        name: "Construction Sponge",
        shortDesc: "Sponge for cleaning, finishing, and site work.",
        categorySlug: "construction-tools",
        images: ["/products/front/sponge.webp", "/products/v2/sponge-1.webp"],
        image: "/products/front/sponge.webp",
        imageAlt: "Badshah sponge packs in several colours",
        specs: [
          { label: "Sizes", value: "Small, medium, and large (as available)" },
          { label: "Density", value: "Soft / medium / firm (subject to stock)" },
          { label: "Packing", value: "Single pieces or packs (as available)" },
        ],
        useCases: ["Tiling cleanup", "Grouting", "Surface wiping", "General site cleaning"],
        sizes: [
          "Available in small, medium, and large sizes",
          "Multiple thickness and density options (soft/medium/firm), subject to stock",
          "Sold as single pieces or packs (as available)",
        ],
        notes: "Call or WhatsApp us for the exact size and type you need.",
        indicativeRate: rateLine("sponge"),
      },
      {
        slug: "cutting-discs-grinding-wheels",
        name: "Cutting Disc & Grinding Wheels",
        shortDesc: "Abrasive cutting and grinding discs for metal and fabrication.",
        categorySlug: "construction-tools",
        specs: [
          { label: "Diameter", value: "4\" to 7\" (100 mm to 180 mm) common" },
          { label: "Thickness", value: "1 mm to 3 mm (cutting); 6 mm (grinding)" },
          { label: "Bore", value: "22 mm standard" },
        ],
        images: ["/products/front/cutting-discs-grinding-wheels.webp", "/products/grinding-disc-main.png", "/products/grinding-disc-1.png"],
        image: "/products/front/cutting-discs-grinding-wheels.webp",
        imageAlt: "Cutting and grinding discs in stacks",
        useCases: ["Metal cutting", "Grinding", "Fabrication", "Site work"],
        variants: ["Cutting discs", "Grinding wheels", "Flexible discs"],
        sizes: ["100 mm (4\")", "115 mm", "125 mm (5\")", "150 mm (6\")", "180 mm (7\")"],
        materials: ["Abrasive"],
        notes: "Available in various sizes and grades; availability depends on stock. Contact us for bulk or specific requirements.",
        indicativeRate: rateLine("cutting-discs-grinding-wheels"),
      },
      {
        slug: "sr-hoe-faurdha-with-handle",
        name: "Shovel (Faurdha) with Handle",
        shortDesc: "SR shovel (faurdha, phawda) with handle: carbon steel blade and fitted handle, ready to use on the farm, in the garden and on site.",
        categorySlug: "construction-tools",
        specs: [
          { label: "Brand", value: "SR" },
          { label: "Material", value: "Carbon steel blade" },
          { label: "Type", value: "Shovel with handle (complete tool)" },
          { label: "Finish", value: "Green, black, or as per stock" },
          { label: "Also called", value: "Faurdha, phawda" },
        ],
        images: [
          "/products/front/sr-hoe-faurdha-with-handle-range.webp",
          "/products/sr-hoe-faurdha-with-handle-2.png",
          "/products/sr-hoe-faurdha-with-handle-1.png",
          "/products/v2/sr-hoe-faurdha-with-handle-1.webp",
          "/products/v2/sr-hoe-faurdha-with-handle-2.webp",
        ],
        videos: ["/videos/sr-hoe.mp4"],
        image: "/products/front/sr-hoe-faurdha-with-handle-range.webp",
        imageAlt: "Shovels (faurdha) with built-in handles, in blue, black, green and red",
        useCases: ["Agriculture", "Gardening", "Digging", "Weeding", "Site work"],
        variants: ["Green with handle", "Black with handle", "Other colours as per stock"],
        sizes: ["Standard; handle length and blade size as per stock"],
        materials: ["Carbon steel", "Handle (wood/metal as supplied)"],
        notes: "SR brand shovel (faurdha) supplied with handle. Carbon steel blade, ready to use. Available in green, black, and other colours. Contact us for availability.",
        indicativeRate: rateLine("sr-hoe-faurdha-with-handle"),
      },
    ],
  },
  {
    slug: "nails",
    name: "Nails",
    description: "Wire nails (1 inch to 6 inch) and roofing nails (1.5 inch to 6 inch).",
    icon: "Wrench",
    products: [
      {
        slug: "fasteners-nails",
        name: "Wire Nails (1\" to 6\")",
        shortDesc: "Wire nails for construction — 1 inch to 6 inch.",
        categorySlug: "nails",
        specs: [{ label: "Sizes", value: "1\" to 6\"" }],
        images: ["/products/front/fasteners-nails.webp", "/products/wire-nail-1.png", "/videos/wire-nails-sorting.jpg"],
        imageAlt: "Wire nails in trays, with six lengths laid out",
        videos: ["/videos/wire-nails.mp4", "/videos/wire-nails-sorting.mp4"],
        sizes: ["1\"", "2\"", "3\"", "4\"", "5\"", "6\""],
        useCases: ["Structural", "Roofing", "Carpentry", "Fencing"],
        materials: ["Mild steel", "Galvanised"],
        notes: "Wire nails in lengths from 1 inch to 6 inch. Specify size and quantity.",
        indicativeRate: rateLine("fasteners-nails"),
      },
      {
        slug: "roofing-nail",
        name: "Roofing Nails (1.5\" to 6\")",
        shortDesc: "Roofing nails with wide flat head — 1.5 inch to 6 inch.",
        categorySlug: "nails",
        specs: [{ label: "Sizes", value: "1.5\" to 6\"" }],
        images: ["/products/front/roofing-nail.webp", "/products/roofing-nail-1.png"],
        imageAlt: "Roofing nails with wide flat heads, seven lengths laid out",
        videos: ["/videos/wire-nails-sorting.mp4"],
        sizes: ["1.5\"", "2\"", "2.5\"", "3\"", "4\"", "5\"", "6\""],
        useCases: ["Roofing", "Shingles", "Sheet fixing"],
        materials: ["Mild steel", "Galvanised"],
        notes: "Roofing nails with wide flat head. Available from 1.5 inch to 6 inch.",
        indicativeRate: rateLine("roofing-nail"),
      },
    ],
  },
  {
    slug: "safety-nets-equipments",
    name: "Safety Nets & Equipment",
    description: "Pigeon net, pigeon spikes (bird spikes) and safety net.",
    icon: "Box",
    products: [
      {
        slug: "pigeon-nets",
        name: "Pigeon Net",
        shortDesc: "Knotted nylon and HDPE pigeon nets for balconies, windows and shafts.",
        categorySlug: "safety-nets-equipments",
        specs: [
          { label: "Width", value: "3 ft to 20 ft" },
          { label: "Mesh opening", value: "50 x 50 mm (about 2 x 2 in)" },
          { label: "Cut", value: "To the length you need, at the counter" },
        ],
        images: ["/products/front/pigeon-nets.webp", "/products/pigeon-net.png", "/videos/pigeon-net.jpg"],
        imageAlt: "White knotted pigeon net, folded in packs",
        videos: ["/videos/pigeon-net.mp4"],
        useCases: ["Balconies", "Windows", "Shafts"],
        materials: ["Nylon", "HDPE"],
        notes: "Knotted pigeon net (kabootar jali) for balconies, windows and shafts.",
        indicativeRate: rateLine("pigeon-nets"),
      },
      {
        slug: "pigeon-spikes",
        name: "Pigeon Spikes / Bird Spikes",
        shortDesc: "Plastic and SS pigeon spikes for ledges, parapets, and sign boards.",
        categorySlug: "safety-nets-equipments",
        images: ["/products/front/pigeon-spikes.webp", "/products/pigeon-spike-1.png", "/videos/pigeon-net.jpg"],
        imageAlt: "Pigeon spikes in clear, white and black",
        useCases: ["Window ledges", "Parapet walls", "Sign boards"],
        specs: [
          { label: "Form", value: "Strips" },
          { label: "Sold by", value: "Running metre" },
          { label: "Strip length", value: "30 cm" },
          { label: "Retail pack", value: "10 strips, 3 m in total" },
        ],
        variants: ["Plastic spikes", "SS wire spikes"],
        materials: ["Plastic", "Stainless steel"],
        notes: "Pigeon spikes to prevent birds from sitting on ledges and beams.",
        indicativeRate: rateLine("pigeon-spikes"),
      },
      {
        slug: "safety-net",
        name: "Safety Net",
        shortDesc: "Debris containment net, not personnel fall protection: nylon and polyethylene, 5 x 10 m with 50 x 50 mm mesh, for construction sites and scaffolding.",
        categorySlug: "safety-nets-equipments",
        specs: [
          { label: "Type", value: "Construction site and scaffolding net" },
          { label: "Net size", value: "5 x 10 m" },
          { label: "Mesh opening", value: "50 x 50 mm" },
          { label: "Test certificate", value: "None claimed. We do not offer this net as personnel fall protection." },
        ],
        images: ["/products/front/safety-net.webp", "/products/safety-net-1.png"],
        imageAlt: "Safety nets in green and black",
        useCases: ["Scaffolding", "Debris containment", "Construction sites"],
        materials: ["Nylon", "Polyethylene"],
        notes: "Debris containment net in nylon and polyethylene for construction sites and scaffolding. Supplied as 5 x 10 m nets; cut sizes are confirmed with the rate.",
        indicativeRate: rateLine("safety-net"),
      },
    ],
  }
];

/** Categories with cross-listed products added. A product's own category is `categorySlug`; `alsoIn` adds it elsewhere. */
export const categories: Category[] = ownCategories.map((c) => ({
  ...c,
  products: [
    ...c.products,
    ...ownCategories.flatMap((o) => o.products.filter((p) => p.categorySlug !== c.slug && p.alsoIn?.includes(c.slug))),
  ],
}));

export type ProductWithCategory = Product & { categoryName: string };

/** All products flattened for search and detail pages (each product once, under its own category) */
export const allProducts: ProductWithCategory[] = ownCategories.flatMap((c) =>
  c.products.map((p) => ({ ...p, categoryName: c.name }))
);

export function getProductBySlug(slug: string): ProductWithCategory | null {
  const found = allProducts.find((p) => p.slug === slug);
  return found ?? null;
}

export function getCategoryBySlug(slug: string): Category | null {
  return categories.find((c) => c.slug === slug) ?? null;
}

/** Featured product slugs for homepage (subset) */
export const featuredProductSlugs: string[] = [
  "ms-angles",
  "tmt-bars",
  "gi-pipes",
  "gi-wire",
  "gi-weldmesh",
  "gi-perforated-sheet",
  "chain-link-fencing",
  "fasteners-nails",
  "ms-flats",
  "barbed-wire",
];

export function getFeaturedProducts(): ProductWithCategory[] {
  return featuredProductSlugs
    .map((slug) => allProducts.find((p) => p.slug === slug))
    .filter((p): p is ProductWithCategory => !!p);
}

/**
 * Get product images array with backward compatibility.
 * If brandId is provided and product has brandVariants for that brand, returns brand images.
 */
export function getProductImages(
  product: Product,
  category?: Category | null,
  brandId?: BrandId
): string[] {
  if (brandId && product.brandVariants) {
    const variant = product.brandVariants.find((v) => v.brandId === brandId);
    if (variant?.images?.length) return variant.images;
  }
  if (product.images && product.images.length > 0) {
    return product.images;
  }
  if (product.image) {
    return [product.image];
  }
  if (category?.image) {
    return [category.image];
  }
  return ["/placeholder-product.svg"];
}

/** Get product videos (brand variant or product-level). */
export function getProductVideos(
  product: Product,
  brandId?: BrandId
): string[] {
  if (brandId && product.brandVariants) {
    const variant = product.brandVariants.find((v) => v.brandId === brandId);
    if (variant?.videos?.length) return variant.videos;
  }
  return product.videos ?? [];
}

/** Media item for gallery: image or video. */
export type ProductMediaItem = { type: "image"; src: string } | { type: "video"; src: string };

/** Get combined images + videos for product gallery (images first, then videos). */
export function getProductMedia(
  product: Product,
  category?: Category | null,
  brandId?: BrandId
): ProductMediaItem[] {
  const images = getProductImages(product, category, brandId);
  const videos = getProductVideos(product, brandId);
  const imageItems: ProductMediaItem[] = images.map((src) => ({ type: "image", src }));
  const videoItems: ProductMediaItem[] = videos.map((src) => ({ type: "video", src }));
  return [...imageItems, ...videoItems];
}

/** Get brand variant for a product by brandId */
export function getBrandVariant(product: Product, brandId: BrandId): BrandVariant | undefined {
  return product.brandVariants?.find((v) => v.brandId === brandId);
}

/** Others in the same range, from the one after this product and round again, so every product is linked about equally. */
export function getRelatedProducts(productSlug: string, limit = 4): ProductWithCategory[] {
  const product = getProductBySlug(productSlug);
  if (!product) return [];
  const range = allProducts.filter((p) => p.categorySlug === product.categorySlug);
  const at = range.findIndex((p) => p.slug === productSlug);
  return [...range.slice(at + 1), ...range.slice(0, at)].slice(0, limit);
}
