# Trade reference: sources and what was left out

Collected 13 Oct 2026 for the "Trade reference" block on product pages (`content/productReference.ts`).

## Method and limits

- The shop's own IndiaMART listing (`content/site.ts`, `indiamartUrl`) returned HTTP 429 (Too Many Requests) to both the in-app
  browser and Chrome, so it could not be read. It is the best source for the shop's own pack and size details. Open it in a signed-in
  browser, copy the specifications it lists per item, and add them to `specs` in `content/products.ts`.
- Other suppliers' listings were used only for figures that belong to the product family (standards, gauge tables, common
  constructions). Coil weights, roll lengths and pack sizes differ from maker to maker (for example GI wire coils range from 0.5 kg
  to 1000 kg across listings), so none were copied into the shop's spec rows. Doing so would state something about this shop's stock
  that nobody at the counter confirmed.
- No text was copied from listings. Prices on those pages were ignored.

## Sources by product

| Product | Reference added | Source |
|---|---|---|
| GI wire | SWG to mm table; zinc coating by class; 50 to 80 kg coils in utility tenders | Gujarat utility GI wire spec (pgvcl.com); WBSEDCL GI stay wire spec |
| Binding wire, jhatka wire, barbed wire | SWG to mm | Standard Wire Gauge table |
| Concertina wire | BTO-22 blade 22 x 15 mm, 34 mm spacing; 2.5 mm core; 450 to 960 mm coils; 8 to 14 m opened; 5 to 14 kg | Globalsources spec PDF; Inchalam table; vidaXL listings |
| Chain link | 2 x 2 in mesh in 8 to 12 gauge up to 10 ft; sold by weight or area | Bokadia Wires; Bhansali Wire Industries |
| Wire rope (MS, GI, SS) | 6x19 and 6x37, FC and IWRC; SS 304 and 316 | Fortune Rope; Lexco Cable catalogues |
| Bright bars | 3 m and 6 m lengths; h9 (DIN 671) and h11 (ASTM A 484) | Bhansali Bright Bars trade listing |
| MS and GI pipes | IS 1239 Part 1 classes, 4 to 7 m random length, wall thickness by NB | IS 1239 table circulated online (indicative, not the BIS text); L&T-SuFin listings |
| SS fine mesh | 304 and 316; mesh count; 36 / 40 / 48 / 60 in widths | Newark Wire Cloth; Cronin; IndiaMART listings |
| Mosquito net | 18 x 16 count; 0.17 to 0.33 mm wire; colours | Fibreglass insect mesh listings (UK, Italy, India) |
| Pigeon net | 1, 1.5, 2 in mesh; knotted HDPE; 12 and 15 ply | IndiaMART bird-net listings; aajjo.com |
| Pigeon spikes | Polycarbonate base with 304 pins; 33 and 50 cm strips | Killgerm, Mast Digital, ManoMano listings |
| Safety net | IS 11057 named; 70 mm or less mesh in one tender; ask for certificate | NTPC tender job_39979; InfraLens IS 8769 summary |
| Weldmesh | 30 m rolls, 0.6 to 1.5 m widths, 1.6 to 5 mm wire, 40 to 120 GSM | Tradeindia and IndiaMART GI mesh listings |
| Chicken mesh | Gauge direction; 1 in and 2 in openings | Hex netting listings |

## Left out on purpose

- Roll length and roll weight for chain link, wiremesh, poultry and plastic meshes: supplier-specific.
- Wire rope breaking strength and working load: must come from the maker's certified table. The weight tables added on 24 Dec 2026 say so.
- Cost per sq ft for weld mesh, crimped mesh and wiremesh, and cost per kg for GI pipe: each published rate is one range for every wire thickness or pipe size, so no cost is worked out from it. Same for concertina, whose rate can be read per metre of coil or of wall.
- Clutch wire, shikanja, sponge, perforated-sheet pack: no reliable family-level figure found. These
  need the counter's own values (see `audit-implementation-2026-10-12.md`, section 5).
- Sheet sizes for perforated sheet (6 x 3 ft and 8 x 4 ft appear in one supplier's list): one source only.
- IS 11057 text itself was not found. Only the name of the standard is stated, with a prompt to check the current text.

## Size, weight and quantity tables (24 Dec 2026, `lib/sizeTables.ts` and the guides)

Weights were read from the Indian Standards themselves (public copies) and checked against plain geometry at 7,850 kg/m³.
Costs are worked out only from the shop's own per-kg, per-metre or per-piece rate in `content/prices.json`, and disappear when
that rate or its unit changes. `tests/sizeTables.test.mjs` and `tests/guideTables.test.mjs` hold tables and guides together.

| Table | Source |
|---|---|
| MS angle, channel (ISMC), I-beam (ISMB) | [IS 808:1989](https://archive.org/download/gov.in.is.808.1989/is.808.1989.pdf). Older charts differ slightly (beam 100: 11.5, beam 200: 25.4 kg/m); the standard has no 75 mm medium beam |
| Flat, round, bright bar | Geometry |
| TMT rod weights, mass tolerance | IS 1786:2008, Tables 1 and 2. Batch tolerance: up to 10 mm ±7 %, over 10 to 16 mm ±5 %, over 16 mm ±3 % |
| Rods in a bundle (10, 7, 5, 3, 2) | [Shyam Steel](https://shyamsteel.com/?p=3649), [Housing.com](https://housing.com/news/tmt-bars-a-comprehensive-guide-to-12mm-rod-weight), [SteelOnCall](https://steeloncall.com/blog/8mm-tmt-rods-bundle-count) |
| Sariya for slab, beam, column; ring spacing; cover | [IS 456:2000](https://archive.org/download/gov.in.is.456.2000/is.456.2000.pdf), clauses 26.4 and 26.5. The scan prints 16 mm as the least ring size; Amendment 1 corrects it to **6 mm** |
| GI and MS pipe by class | [IS 1239 Part 1:2004](https://law.resource.org/pub/in/bis/S10/is.1239.1.2004.pdf). Sizes above 150 NB are outside it and are not given |
| Barbed wire g/m, metres in a coil | [IS 278:2009](https://archive.org/download/gov.in.is.278.2009/is.278.2009.pdf) |
| Chain link | Geometry, checked with [IS 2721:2003](https://archive.org/download/gov.in.is.2721.2003/is.2721.2003.pdf) |
| Weld mesh | Geometry, checked with [IS 4948:2002](https://archive.org/download/gov.in.is.4948.2002/is.4948.2002.pdf) |
| Wire rope kg per 100 m | [IS 3459:2004](https://archive.org/download/gov.in.is.3459.2004/is.3459.2004.pdf) (3 to 6 mm), [IS 2266:2002](https://archive.org/download/gov.in.is.2266.2002/is.2266.2002.pdf) (8 to 20 mm) |
| Rope clamps: number and spacing | [IS 2361:2002](https://archive.org/download/gov.in.is.2361.2002/is.2361.2002.pdf) |
| Nails in a kilo | Geometry x 0.95 for the head, sizes from [IS 723:1972](https://archive.org/download/gov.in.is.723.1972/is.723.1972.pdf) |
| Welding rod lengths and current | Lengths: [IS 814:2004](https://archive.org/download/gov.in.is.814.2004/is.814.2004.pdf), Table 4. E6013 current: [Ador 2.5 mm](https://lntsufin.com/product/ador-wcemn0032503-2-5-mm-welding-electrodes-350-mm-c-mn-steel-60-90-a/16305-124), [Ador 3.15 mm](https://lntsufin.com/product/ador-wcegn0063154-3-15-mm-welding-electrodes-350-mm-c-mn-steel-100-130-a/16305-121), [Cromwell](https://www.cromwell.co.uk/shop/welding-brazing-and-soldering/arc-welding-electrodes/e6013-welding-electrodes-medium-coated/f/7403), [Böhler](https://issuu.com/unitedwlding/docs/bohler_aws6013) |
| Highest disc speed | 80 m/s and geometry, checked with [Bosch 100 mm](https://lntsufin.com/product/bosch-100-mm-cutting-wheels-en12413-16-mm-15300-rpm/16517-7133), [Bosch 125 mm](https://www.moglix.com/bosch-125x16x2223mm-a60-t-bf-metal-straight-cutting-disc-2608603165/mp/msnekpqp348y52) |
| Barbed wire names in Hindi (कांटा तार, कटीला तार) | IndiaMART city pages, [Kolhapur](https://m.indiamart.com/city/kolhapur/barbed-wires.html) and [Aligarh](https://m.indiamart.com/city/aligarh/fencing-wire.html) |

**For the owner to check:** the record for cutting discs says "Bore = 22 mm standard", but 100 mm discs usually have a 16 mm bore
(Bosch 100 mm above).
