/**
 * Product-page copy. Resolution order in getProductSeoContent():
 *   1. hand-written entries in contentMap below (the six highest-volume products),
 *   2. entries in content/productCopy.ts (one per remaining product),
 *   3. a last-resort generator that only restates catalog data.
 *
 * Prices are never typed here. The approximate rate comes from content/prices.json through lib/sizeTables.ts, both in
 * the sentence under "Specifications" (getProductAnswer) and in the first question, which is the one buyers type.
 * That answer also carries pricingFactors, so what moves a price is said once per page.
 */

export type ProductSeoFaq = { question: string; answer: string };

export type ProductSeoContent = {
  overview: string;
  usesInIndore: string;
  buyingGuide: string;
  /** What moves the price. Shown inside the answer to the rate question. */
  pricingFactors: string;
  /** One line per category about buying at the shop, then where orders go. */
  buying: string;
  faqs: ProductSeoFaq[];
  /** Override related product slugs; otherwise same-category is used */
  relatedProductSlugs?: string[];
  /** Blog post slugs to link (Read next) */
  relatedBlogSlugs?: string[];
};

import type { ProductWithCategory } from "./products";
import { productCopy } from "./productCopy";
import { marketSizes } from "./marketSizes";
import { productAnswers } from "./productAnswers";
import { site } from "./site";
import type { Lang } from "@/lib/locale";
import { ratePhrase, sizeTable } from "@/lib/sizeTables";
import { productCopyHi } from "@/content/hi/productCopy";
import { contentMapHi, buyingByCategoryHi, buyingDefaultHi, reachHi } from "@/content/hi/productSeo";

type HandWritten = Omit<ProductSeoContent, "buying">;

const contentMap: Partial<Record<string, HandWritten>> = {
  "ms-angles": {
    overview: `Mild steel (MS) angles are L-shaped structural sections used widely in fabrication, frames, and support work across Indore and the region. At HM Ibrahim & Co we stock equal and unequal angles in sizes from 20 x 20 mm to 100 x 100 mm, with thicknesses from 3 mm to 10 mm and standard lengths of 6 m and 12 m. Contractors and fabricators in Siyaganj, Loha Mandi and New Siyaganj buy them for industrial sheds, grills and structural frames. We commonly supply angles to IS 2062 mild steel, which welds and fabricates well.`,
    usesInIndore: `In Indore and nearby areas, MS angles are used for building frames, support brackets, industrial shed purlins, and fabrication of gates and grills. Construction and fabrication units in Siyaganj and Loha Mandi use angles for RCC formwork support, machinery bases, and boundary structures. Farm and industrial projects in Dewas, Pithampur and Ujjain also buy angles for shed frames and equipment supports. We supply retail and wholesale to contractors and fabricators across these areas.`,
    buyingGuide: `Choose size and thickness based on load and design. Equal angles (e.g. 50 x 50 mm) are common for symmetric frames; unequal angles suit specific connections. Check for straightness and consistent thickness. For outdoor use, consider galvanising or paint. Specify length (6 m or 12 m) and quantity; bulk orders from Loha Mandi or Siyaganj often get better rates.`,
    pricingFactors: `Price depends on size, thickness, quantity, and market rates. Heavier sections and larger sizes cost more per metre. Wholesale and repeat orders typically get better rates. Send the size, the thickness and the quantity.`,
    faqs: [
      { question: "What sizes of MS angles do you stock in Indore?", answer: "We stock MS angles from 20 x 20 mm to 100 x 100 mm, thickness 3 mm to 10 mm, in 6 m and 12 m lengths. Common sizes include 25 x 25, 40 x 40, 50 x 50, and 75 x 75 mm. Availability varies; contact us for current stock in Siyaganj." },
      { question: "Do you supply MS angles for wholesale in Siyaganj?", answer: "Yes. We supply both retail and wholesale to contractors and fabricators in Siyaganj, Loha Mandi, and Indore. Quote with quantity for better rates." },
      { question: "Are MS angles suitable for outdoor use?", answer: "Black MS angles can rust if exposed. For outdoor or humid use, consider galvanised angles or paint. We can guide on availability." },
      { question: "What grade are your MS angles?", answer: "We commonly supply angles as per IS 2062 / mild steel. Specify if you need a particular grade or test certificate." },
      { question: "Can I get cut-to-length angles?", answer: "We primarily supply standard lengths. Cut-to-length may be possible in some cases; ask when requesting a quote." },
    ],
    relatedProductSlugs: ["ms-channels", "ms-i-beams-joists", "ms-pipes", "welding-rods"],
    relatedBlogSlugs: ["common-mistakes-buying-steel-sections", "how-bulk-buyers-save-cost-loha-mandi-indore"],
  },
  "ms-flats": {
    overview: `MS flats are flat mild steel bars used for grills, base plates, brackets, and fabrication across Indore and the region. We stock widths from 12 mm to 150 mm and thicknesses from 3 mm to 12 mm in 6 m and 12 m lengths. Fabricators and contractors in Siyaganj, Loha Mandi and New Siyaganj buy black and bright MS flats for structural and decorative work. HM Ibrahim & Co has supplied flats and other structural items in Indore since 1939.`,
    usesInIndore: `In Indore, MS flats are widely used for window and gate grills, base plates for columns and machinery, and support brackets. Units in Siyaganj and Loha Mandi use flats for fabrication of frames, stair stringers, and industrial fixtures. Construction and fabrication demand in Dewas, Pithampur, and Ujjain also drives regular orders. We supply retail and wholesale to meet local and nearby demand.`,
    buyingGuide: `Select width and thickness as per design and load. Bright flats give a cleaner finish for visible applications. Check for flatness and consistent dimensions. Specify length and quantity; mention if you need a specific finish (black or bright).`,
    pricingFactors: `The rate moves with the width, the thickness, the finish (black or bright), the quantity and the market. Send the width, the thickness and the kilos.`,
    faqs: [
      { question: "What sizes of MS flats are available in Indore?", answer: "We stock widths from 12 mm to 150 mm and thickness 3 mm to 12 mm, in 6 m and 12 m lengths. Common sizes include 20 x 5, 25 x 5, 40 x 6, 50 x 6, 75 x 8, and 100 x 10 mm. Contact us for current stock in Siyaganj." },
      { question: "Do you have bright MS flats?", answer: "Yes. We have both black and bright MS flats. Specify your requirement when requesting a quote." },
      { question: "Are MS flats suitable for welding?", answer: "Yes. Mild steel flats are commonly used for welding and fabrication. Confirm the grade if you have specific weld requirements." },
      { question: "Do you deliver flats to Dewas or Pithampur?", answer: "We serve Indore and nearby areas including Dewas and Pithampur. Orders accepted across India; delivery arrangements confirmed with each quotation." },
    ],
    relatedProductSlugs: ["ms-angles", "ms-round-bars", "cutting-discs-grinding-wheels", "ms-channels"],
    relatedBlogSlugs: ["common-mistakes-buying-steel-sections", "top-hardware-contractors-buy-siyaganj", "how-bulk-buyers-save-cost-loha-mandi-indore"],
  },
  "tmt-bars": {
    overview: `TMT (thermo-mechanically treated) bars are the standard reinforcement for RCC construction in Indore and across India. We supply TMT bars in diameters from 6 mm to 32 mm (commonly 8, 10, 12, 16, 20, 25 mm) in grades such as Fe 500 and Fe 550, typically in 12 m length. Contractors and builders in Siyaganj, Loha Mandi and New Siyaganj buy them for columns, beams, slabs and foundations. HM Ibrahim & Co has been supplying TMT bars and other construction steel in Indore since 1939.`,
    usesInIndore: `In Indore, TMT bars are used for residential and commercial RCC work: columns, beams, slabs, and foundations. Construction activity in Siyaganj, Loha Mandi, and New Siyaganj keeps demand high. Projects in Dewas, Pithampur, and Ujjain also source TMT bars for industrial and civil structures. We supply retail and wholesale to builders, contractors, and RCC suppliers across these areas.`,
    buyingGuide: `Choose grade (Fe 500, Fe 550, Fe 500D) and diameter as per structural design. Fe 500 is common for most buildings; Fe 550 where higher strength is needed. Check for proper rib pattern and absence of surface defects. Specify diameter, grade, and quantity; bulk orders get better rates.`,
    pricingFactors: `The price moves with the steel market, the grade, the brand and the quantity. Thin rods of 6 and 8 mm usually cost more per kg than 12 mm and above. Our sariya rate page for Indore gives the cost of one 12 m rod in every size, with the date of the rate.`,
    faqs: [
      { question: "What grades of TMT bars do you supply in Indore?", answer: "We supply Fe 500, Fe 550, and Fe 500D in various diameters. Specify grade and size when requesting a quote." },
      { question: "Which TMT bar sizes are most commonly used?", answer: "8 mm, 10 mm, 12 mm, 16 mm, and 20 mm are commonly used for columns, beams, and slabs. Contact us for stock in Siyaganj." },
      { question: "Do you deliver TMT bars to construction sites?", answer: "Orders accepted across India; delivery arrangements confirmed with each quotation. Mention your site location when requesting a quote." },
      { question: "Can I get a small quantity for a home project?", answer: "Yes. We serve both retail and wholesale. Minimum order may vary by product; contact us for details." },
      { question: "Are your TMT bars from branded manufacturers?", answer: "We stock TMT bars in several grades; Tata and other brands may be available on request. Ask for current availability." },
      { question: "How much does a TMT bar weigh per metre?", answer: "Weight per metre is the diameter squared divided by 162. A 12 mm bar is 0.889 kg per metre, so a 12 m bar is about 10.7 kg. The full chart for 6 to 32 mm is in our TMT bar weight chart guide." },
      { question: "What is the difference between Fe 500, Fe 500D and Fe 550?", answer: "Fe 500 is the common grade for houses and small buildings. Fe 500D has higher ductility and is specified where the structure must flex before it fails, including earthquake zones. Fe 550 carries more load per bar. Use the grade on your structural drawing." },
    ],
    relatedProductSlugs: ["binding-wire", "concrete-cover-block", "ms-round-bars", "frp-bars"],
    relatedBlogSlugs: ["how-to-choose-tmt-bars-indore", "tmt-bar-weight-chart-size-guide-indore", "frp-bars-vs-tmt-bars-where-each-belongs"],
  },
  "gi-pipes": {
    overview: `Galvanised iron (GI) pipes are used for water lines, fencing, and structural applications in Indore and the region. We supply GI pipes in NB sizes from 15 mm (1/2") to 150 mm (6") in light, medium, and heavy classes, typically 6 m length. Plumbers, contractors, and industries in Siyaganj, Loha Mandi, and New Siyaganj source GI pipes for water supply, boundary fencing, and support structures. HM Ibrahim & Co has supplied pipes and hardware in Indore since 1939.`,
    usesInIndore: `In Indore, GI pipes are used for domestic and commercial water supply, overhead tanks, and distribution lines. In Siyaganj and Loha Mandi, contractors use GI pipes for fencing, gates, and structural supports. Farm and industrial projects in Dewas, Pithampur and Ujjain also use GI pipes for water and fencing. We supply retail and wholesale across these areas.`,
    buyingGuide: `Choose NB size and class (light/medium/heavy) as per pressure and use. For water supply, class and joint type matter. For fencing, consider diameter and wall thickness. Specify size, class, and quantity for an accurate quote.`,
    pricingFactors: `The bore and the class change it most: a heavy-class pipe has more steel in every metre than a light one of the same size. Send the bore, the class and the metres.`,
    faqs: [
      { question: "What GI pipe sizes do you stock in Indore?", answer: "We stock from 15 mm (1/2\") to 150 mm (6\") NB in light, medium, and heavy classes. Contact us for current availability in Siyaganj." },
      { question: "Are GI pipes suitable for drinking water?", answer: "Yes. GI pipes are commonly used for potable water supply. Check that the class and joints suit your application." },
      { question: "Do you supply GI pipes for fencing?", answer: "Yes. GI pipes are used for boundary fencing and gate frames. Specify diameter and length required." },
      { question: "What is the standard length of GI pipes?", answer: "Standard length is 6 m. Other lengths may be available; ask when ordering." },
    ],
    relatedProductSlugs: ["ms-pipes", "ms-holepass", "ms-channels", "welding-rods"],
    relatedBlogSlugs: ["how-to-estimate-material-quantity-fencing", "top-hardware-contractors-buy-siyaganj"],
  },
  "chain-link-fencing": {
    overview: `Chain link fencing (jali) is widely used for compound boundaries, sports grounds, and industrial sites in Indore and the region. We manufacture galvanised and PVC-coated chain link in mesh sizes from 1" to 4", wire thickness 1.5 mm to 4 mm, and heights from 3 ft to 10 ft in rolls. Contractors and property owners in Siyaganj, Loha Mandi, and New Siyaganj source chain link for residential, commercial, and industrial fencing. HM Ibrahim & Co sells chain link under its own CM and Border brands, is an authorised Tata Wiron dealer, and has been supplying fencing material in Indore since 1939.`,
    usesInIndore: `In Indore, chain link is used for residential compound walls, school and sports grounds, factories, and warehouses. In Siyaganj and Loha Mandi, bulk buyers and contractors order chain link for boundary and security fencing. Projects in Dewas, Pithampur, and Ujjain also use chain link for industrial and farm boundaries. We supply retail and wholesale across these areas.`,
    buyingGuide: `Choose mesh size (1" to 4") and wire gauge based on security and cost. Smaller mesh and thicker wire are stronger but cost more. PVC-coated lasts longer in exposed conditions. Specify height, length, mesh size, and finish (GI or PVC) for a quote.`,
    pricingFactors: `The mesh size, the wire thickness, the finish (GI or PVC) and the quantity move it. Compare quotes by the kilos in a roll, not by the roll. Send the height, the length, the mesh and the wire.`,
    faqs: [
      { question: "Are you a chain link fencing manufacturer, and do you supply across India?", answer: "Yes, we manufacture chain link fencing and sell it from our shop on Siyaganj Main Road, Indore. Orders accepted across India; delivery arrangements confirmed with each quotation. Tata Wiron chain link is made by Tata; we supply it as an authorised dealer." },
      { question: "What mesh sizes of chain link do you have in Indore?", answer: "We have 1\", 2\", 3\", and 4\" mesh in various heights (3 ft to 10 ft). GI and PVC coated. Contact us for stock in Siyaganj." },
      { question: "Which is better for boundary: chain link or barbed wire?", answer: "Chain link gives a full barrier and is common for compounds. Barbed wire is often used on top for extra security. We can supply both." },
      { question: "Do you have Tata Wiron chain link?", answer: "Yes. We are an authorised Tata Wiron dealer, so Tata Wiron chain link is available along with our own CM and Border brands. Ask for current availability." },
      { question: "How do I estimate how much chain link I need?", answer: "Measure the perimeter and height. We can help with quantity and roll sizes; see our blog for estimation tips." },
    ],
    relatedProductSlugs: ["barbed-wire", "gi-wire", "ms-angles", "concertina-wire"],
    relatedBlogSlugs: ["welded-wire-mesh-vs-chain-link", "how-to-estimate-material-quantity-fencing", "farm-fencing-madhya-pradesh-posts-wire-angle-plan"],
  },
  "barbed-wire": {
    overview: `Barbed wire is used for security and boundary fencing across Indore and the region. We manufacture single- and double-strand barbed wire in common gauges (e.g. 12 x 14), in coils up to 25 kg. CM and Border are our own brands, and we are an authorised dealer for Tata Wiron barbed wire, for contractors and farmers in Siyaganj, Loha Mandi, and New Siyaganj. HM Ibrahim & Co has been supplying fencing material in Indore since 1939.`,
    usesInIndore: `In Indore, barbed wire is used for boundary fencing, farm boundaries, and perimeter security. Contractors in Siyaganj and Loha Mandi order barbed wire for residential, industrial, and agricultural projects. Dewas, Pithampur, and Ujjain also see demand for farm and boundary fencing. We supply retail and wholesale.`,
    buyingGuide: `Choose single or double strand and gauge as per security needs. Double strand and thicker gauge last longer. Specify coil size and quantity for a quote.`,
    pricingFactors: `The gauge, single or double strand, the make and the number of coils move it. Send the gauge and the metres of boundary and we work out the coils.`,
    faqs: [
      { question: "Are you a barbed wire manufacturer, and do you supply across India?", answer: "Yes, we manufacture barbed wire and sell it from our shop on Siyaganj Main Road, Indore. Orders accepted across India; delivery arrangements confirmed with each quotation. Tata Wiron barbed wire is made by Tata; we supply it as an authorised dealer." },
      { question: "What does 12 x 14 mean on barbed wire?", answer: "The first number is the gauge of the main line wire and the second is the gauge of the barb wire wound round it. A smaller gauge number is thicker wire. On the SWG scale 12 is about 2.64 mm and 14 is about 2.03 mm. Ask us to confirm the diameter of the coil you are buying." },
      { question: "What types of barbed wire do you stock in Indore?", answer: "We have single and double strand, 2-point and 4-point, in coils up to 25 kg. CM, Border, and Tata Wiron available. Contact us for Siyaganj stock." },
      { question: "Barbed wire vs concertina: which for high security?", answer: "Concertina (coiled) is used for high-security perimeters. Barbed wire is common for boundaries. We supply both." },
      { question: "Do you deliver barbed wire?", answer: "Orders accepted across India; delivery arrangements confirmed with each quotation. Mention your location when requesting a quote." },
    ],
    relatedProductSlugs: ["chain-link-fencing", "concertina-wire", "ms-angles", "jhatka-machine-fencing-wire"],
    relatedBlogSlugs: ["barbed-wire-vs-concertina-wire", "farm-fencing-madhya-pradesh-posts-wire-angle-plan", "wire-gauge-chart-swg-bwg-mm-guide"],
  },
};

/** Buying at the shop, one line per category. Facts only: counter, brands, retail and wholesale. */
const buyingByCategory: Record<string, string> = {
  "structural-items":
    "We have sold steel sections and bars across the Siyaganj counter since 1939. Retail or wholesale, cut lists welcome, and Tata steel is available on request.",
  "fencing-material":
    "CM and Border are our own fencing brands, and we are an authorised Tata Wiron dealer. We have sold fencing wire and mesh across the Siyaganj counter since 1939, by the coil or by the truckload.",
  wiremesh:
    "Customers say the range of jali is the reason they come. We keep many meshes in stock at Siyaganj, cut from the roll to your size, retail and wholesale.",
  "welded-mesh":
    "We stock welded mesh in rolls and panels at Siyaganj and cut it to size. Factories, farms and builders buy it here retail and wholesale.",
  "perforated-sheets":
    "Choose the thickness and hole pattern at the counter and we cut the sheet to size. We have sold sheet and mesh at Siyaganj since 1939.",
  wires:
    "Wire is the heart of this shop. GI and binding wire, wire rope and fencing wire are kept in coils at Siyaganj, and we are an authorised Tata Wiron dealer.",
  "construction-tools":
    "Site tools and consumables from one counter in Siyaganj, bought singly or by the carton, since 1939.",
  nails: "Nails are sorted by length in bins at the counter and sold by weight. Siyaganj, since 1939.",
  "safety-nets-equipments": "Nets are cut to your opening at the counter in Siyaganj, retail and wholesale.",
};

function buyingText(categorySlug: string, lang: Lang): string {
  return lang === "hi"
    ? `${buyingByCategoryHi[categorySlug] ?? buyingDefaultHi} ${reachHi}`
    : `${buyingByCategory[categorySlug] ?? "HM Ibrahim & Co has sold iron and hardware at Siyaganj, Indore since 1939."} We also supply Dewas, Ujjain, Mhow and Pithampur. ${site.orderReach}`;
}

/** The sentence under "Specifications": what the shop keeps, in which sizes, at about what rate. */
export function getProductAnswer(slug: string, lang: Lang = "en"): string | null {
  const a = productAnswers[slug];
  if (!a) return null;
  const rate = ratePhrase(slug)?.[lang];
  const first =
    lang === "hi"
      ? `सियागंज, इंदौर की दुकान एच एम इब्राहिम एंड कंपनी में ${a.stock.hi}${rate ? `, रेट लगभग ${rate}` : ""}।`
      : `HM Ibrahim & Co in Siyaganj, Indore ${a.stock.en}${rate ? `, at about ${rate}` : ""}.`;
  return a.more ? `${first} ${a.more[lang]}` : first;
}

/** The price question, first in the list: the rate, one worked cost where the unit allows it, and what moves it. */
function rateQuestion(slug: string, pricingFactors: string, lang: Lang): ProductSeoFaq | null {
  const a = productAnswers[slug];
  if (!a) return null;
  const rate = ratePhrase(slug)?.[lang];
  const example = rate ? sizeTable(slug)?.example?.[lang] : undefined;
  const parts =
    lang === "hi"
      ? [rate && `अनुमानित रेट ${rate} है।`, example, pricingFactors, `${rate ? "पक्के रेट" : "रेट"} के लिए ${site.phone} पर कॉल या व्हाट्सएप कीजिए।`]
      : [rate && `The approximate rate is ${rate}.`, example, pricingFactors, `For the ${rate ? "exact " : ""}rate, call or WhatsApp ${site.phone}.`];
  return { question: a.ask[lang], answer: parts.filter(Boolean).join(" ") };
}

/** Last resort: restates catalog data only. Every product is expected to have a productCopy entry. */
function getDefaultContent(product: ProductWithCategory, lang: Lang): HandWritten {
  const { name, shortDesc, useCases = [], sizes = [], materials = [] } = product;
  const uses = useCases.slice(0, 4).join(", ");
  return {
    overview: `${name}: ${shortDesc}`,
    usesInIndore: uses ? `Used for ${uses}.` : `Tell us the job and we will help you choose.`,
    buyingGuide: `Tell us the size, the material and the quantity. ${sizes.length ? `Sizes we list: ${sizes.slice(0, 6).join(", ")}.` : ""} ${materials.length ? `Material: ${materials.join(", ")}.` : ""}`.trim(),
    pricingFactors:
      lang === "hi" ? "रेट साइज़, मटेरियल, मात्रा और उस हफ़्ते के बाज़ार पर निर्भर है।" : "The rate depends on the size, the material, the quantity and the market that week.",
    faqs: [],
  };
}

function handWritten(product: ProductWithCategory, lang: Lang): HandWritten {
  const custom = contentMap[product.slug];
  if (custom) return { ...custom, ...(lang === "hi" ? contentMapHi[product.slug] : undefined) };
  const c = productCopy[product.slug];
  if (!c) return getDefaultContent(product, lang);
  const said = (lang === "hi" ? productCopyHi[product.slug] : undefined) ?? c;
  return {
    overview: said.overview,
    usesInIndore: said.usesInIndore,
    buyingGuide: said.buyingGuide,
    pricingFactors: said.pricingFactors,
    faqs: said.faqs.map(([question, answer]) => ({ question, answer })),
    relatedProductSlugs: c.related,
    relatedBlogSlugs: c.blogs.slice(0, 3),
  };
}

/** Get SEO content for a product, in English or Hindi. */
export function getProductSeoContent(
  slug: string,
  product: ProductWithCategory | null,
  lang: Lang = "en"
): ProductSeoContent | null {
  if (!product) return null;
  const text = handWritten(product, lang);
  const rate = rateQuestion(slug, text.pricingFactors, lang);
  const sizes = (marketSizes[slug]?.faqs ?? []).map((f) => ({ question: f.q[lang], answer: f.a[lang] }));
  return { ...text, buying: buyingText(product.categorySlug, lang), faqs: [...(rate ? [rate] : []), ...text.faqs, ...sizes] };
}

/** Get related blog slugs for a product. */
/** Guides that answer the size, weight or quantity question of a product (TASK-050). Shown before its older guides. */
const sizeGuides: Record<string, string[]> = {
  "barbed-wire": ["barbed-wire-price-per-kg-what-decides-the-rate", "barbed-wire-fencing-cost-per-acre", "zinc-coating-fencing-wire-quality-check"],
  "chain-link-fencing": ["chain-link-fencing-weight-cost-per-sq-ft", "welded-wire-mesh-vs-chain-link", "best-farm-fencing-options-compared"],
  "gi-weldmesh": ["weldmesh-weight-chart-size-guide", "welded-wire-mesh-vs-chain-link"],
  "ms-weldmesh": ["weldmesh-weight-chart-size-guide", "welded-wire-mesh-vs-chain-link"],
  "pvc-coated-weldmesh": ["weldmesh-weight-chart-size-guide"],
  "gi-perforated-sheet": ["perforated-sheet-weight-calculator", "perforated-sheet-hole-patterns-open-area-guide", "perforated-sheet-dal-mill-flour-mill-screen-guide"],
  "ms-perforated-sheet": ["perforated-sheet-weight-calculator", "perforated-sheet-dal-mill-flour-mill-screen-guide", "perforated-sheet-hole-patterns-open-area-guide"],
  "ms-angles": ["ms-angle-channel-flat-weight-chart"],
  "ms-channels": ["ms-angle-channel-flat-weight-chart"],
  "ms-flats": ["ms-angle-channel-flat-weight-chart"],
  "ms-round-bars": ["ms-angle-channel-flat-weight-chart"],
  "jhatka-machine-fencing-wire": ["jhatka-wire-clutch-wire-insulators-guide", "best-farm-fencing-options-compared"],
  "clutch-wire": ["jhatka-wire-clutch-wire-insulators-guide"],
  "fencing-insulators": ["jhatka-wire-clutch-wire-insulators-guide", "best-farm-fencing-options-compared"],
  "concrete-fencing-poles": ["best-farm-fencing-options-compared", "how-to-estimate-material-quantity-fencing"],
  "rbt-wire": ["concertina-razor-rbt-wire-security-fencing"],
  "concertina-wire": ["concertina-razor-rbt-wire-security-fencing"],
  "gi-wire": ["wire-gauge-chart-swg-bwg-mm-guide", "zinc-coating-fencing-wire-quality-check"],
  "binding-wire": ["binding-wire-per-ton-steel-quantity"],
  "ss-fine-mesh": ["wire-mesh-count-opening-selection-guide"],
  "gi-wiremesh": ["wire-mesh-count-opening-selection-guide"],
  "ms-wiremesh": ["wire-mesh-count-opening-selection-guide"],
  "crimp-wiremesh": ["wire-mesh-count-opening-selection-guide"],
};

export function getRelatedBlogSlugsForProduct(slug: string): string[] {
  const custom = contentMap[slug];
  const older = (custom ? custom.relatedBlogSlugs : productCopy[slug]?.blogs.slice(0, 3)) ?? [];
  return [...new Set([...(sizeGuides[slug] ?? []), ...older])].slice(0, 4);
}

/** Reverse map: which products should a blog post point to (used to audit internal links). */
export function productsForBlog(blogSlug: string): string[] {
  const out: string[] = [];
  for (const [slug, c] of Object.entries(productCopy)) if (c.blogs.includes(blogSlug)) out.push(slug);
  for (const [slug, c] of Object.entries(contentMap)) if (c?.relatedBlogSlugs?.includes(blogSlug)) out.push(slug);
  return out;
}
