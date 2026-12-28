/**
 * Product-page copy for the products without a hand-written entry in productSeoContent.ts.
 * Shop-counter voice. Facts come from content/products.ts or from standard practice (formulae, IS codes).
 * No prices: the pricing paragraph names what moves the rate and what to send. content/productSeoContent.ts puts it in
 * the answer to the price question, after the rate from content/prices.json.
 * Compact tuple: [overview, uses, buying, pricing, faqs, blogSlugs, relatedProductSlugs?]
 */
export type FaqPair = [question: string, answer: string];
export type ProductCopy = {
  overview: string;
  usesInIndore: string;
  buyingGuide: string;
  pricingFactors: string;
  faqs: FaqPair[];
  blogs: string[];
  related?: string[];
};

const c = (
  overview: string,
  usesInIndore: string,
  buyingGuide: string,
  pricingFactors: string,
  faqs: FaqPair[],
  blogs: string[] = [],
  related?: string[]
): ProductCopy => ({ overview, usesInIndore, buyingGuide, pricingFactors, faqs, blogs, related });

export const productCopy: Record<string, ProductCopy> = {
  // ---------------------------------------------------------------- Structural
  "bright-bars": c(
    "Bright bars are round, flat or square bars that have been cold drawn, so the surface is smooth and the diameter is held to a tighter tolerance than a hot-rolled bar. We stock round bright bars from 8 mm to 40 mm for machining and shaft work.",
    "Machine shops and workshops use bright bar for shafts, pins, spindles and bushes. Fabricators use it where a clean, true surface matters, such as rails, handles and display frames.",
    "Say the diameter and the job. If the bar will be turned on a lathe, tell us so we can give you a bar that machines cleanly. For plain fabrication a hot-rolled MS round bar is cheaper and does the same work. Weight per metre of a round bar is d x d / 162 kg, with d in mm.",
    "The rate depends on the diameter, the shape (round, flat, square), the grade and the quantity, and it follows the steel market. Ask for the rate with the size and the weight you need.",
    [
      ["What is the difference between a bright bar and an MS round bar?", "A bright bar is cold drawn. It has a smoother surface and a tighter size tolerance. An MS round bar is hot rolled and has a darker, rougher surface."],
      ["Which sizes of bright bar do you keep?", "Round bright bars from 8 mm to 40 mm: 8, 10, 12, 16, 20, 25, 32 and 40 mm. Flat and square bright bars can be asked for."],
    ],
    ["common-mistakes-buying-steel-sections"],
    ["ms-round-bars", "ms-flats", "ms-angles"]
  ),
  "ms-round-bars": c(
    "MS round bars, also called rods, are plain mild steel bars sold in 6 m and 12 m lengths. We stock diameters from 6 mm to 50 mm, in black finish and, on request, bright.",
    "Fabricators use round bar for gates, grills, railings, anchors and hooks. Workshops cut it for pins, rollers and fasteners. It is not a reinforcement bar: for RCC use ribbed TMT bars instead.",
    "Weight per metre is d x d / 162 kg. A 12 mm bar is about 0.89 kg per metre, so a 12 m length is about 10.7 kg. Use that to check what is delivered. If your drawing says reinforcement, you want TMT, not plain round.",
    "Rates move with the diameter, the length, the quantity and the day's steel market. Bulk and repeat orders get a better per-kg rate. Ask us with the diameters and the total weight.",
    [
      ["Can I use MS round bar instead of TMT bar in a slab?", "No. TMT bars have ribs that grip the concrete and a tested yield strength. Plain round bar is for fabrication, not reinforcement."],
      ["How do I work out the weight of a round bar?", "Weight in kg per metre is the diameter in mm squared, divided by 162. A 16 mm bar is about 1.58 kg per metre."],
    ],
    ["tmt-bar-weight-chart-size-guide-indore", "common-mistakes-buying-steel-sections"],
    ["tmt-bars", "bright-bars", "ms-flats"]
  ),
  "ms-channels": c(
    "MS channels are C-shaped structural sections used where a beam or a purlin is needed without the cost of an I-beam. We stock sizes from 75 mm to 300 mm in 6 m and 12 m lengths, to IS 2062 mild steel.",
    "Channels carry roof purlins in sheds, frame gates and staircases, support machinery bases and form the legs of trolleys and racks. Two channels welded back to back make a stiff column or beam.",
    "Pick the size from the span and the load in your drawing. If you do not have a drawing, ask your fabricator or engineer, not the counter. Look for straight sections with even flanges, and ask for the length that wastes the least in cutting.",
    "The rate depends on the section size, the length and the quantity, and it follows steel prices. Sections are sold by weight, so the heavier the section the more it costs per metre. Ask with the size and the running metres.",
    [
      ["What sizes of MS channel do you stock?", "75, 100, 125, 150, 200, 250 and 300 mm, in 6 m and 12 m lengths. Ask us what is in stock today."],
      ["Do you cut channels to length?", "We mostly sell standard lengths. Cut-to-length may be possible for some sizes. Ask when you request the rate."],
    ],
    ["common-mistakes-buying-steel-sections", "how-bulk-buyers-save-cost-loha-mandi-indore"],
    ["ms-angles", "ms-i-beams-joists", "ms-flats"]
  ),
  "ms-i-beams-joists": c(
    "I-beams and joists are the heavy sections for beams and columns in sheds, mezzanine floors and platforms. We stock ISMB and ISJB sections from 75 mm to 300 mm in 6 m and 12 m lengths, in IS 2062 mild steel.",
    "Industrial sheds, mezzanine floors, crane gantries, bridge girders on small spans and equipment platforms all use I-sections. Joists are the lighter sections used for floors and roof framing.",
    "The section and the length come from the structural drawing. Do not swap a section at the counter to save money. Tell us the section, the length and the number of pieces, and bring the cutting list if the lengths are odd.",
    "I-sections are priced by weight. The rate depends on the section, the length, the quantity and the steel market that week. Ask for the rate with the section and the tonnage.",
    [
      ["What is the difference between ISMB and ISJB?", "ISMB is the medium weight beam. ISJB is the lighter joist section. Your drawing names the one it needs."],
      ["Can you deliver long beams to a site outside Indore?", "Orders accepted across India; delivery arrangements confirmed with each quotation. Give us the site location when you ask for the rate."],
    ],
    ["common-mistakes-buying-steel-sections", "siyaganj-market-guide-buying-iron-hardware-indore"],
    ["ms-channels", "ms-angles", "tmt-bars"]
  ),
  "ms-pipes": c(
    "MS pipes are black mild steel pipes, round and plain, for structure and conduit. We stock sizes from 15 mm to 300 mm nominal bore, black or galvanised, in the schedule or class you ask for.",
    "Handrails, gate frames, scaffolding, shed trusses and water or air lines in plants all use MS pipe. Black pipe is painted after fabrication. Galvanised pipe is chosen where it stays outdoors.",
    "Ask for the nominal bore, the wall thickness or class, and whether it is black or galvanised. A pipe used as a structural member is chosen by wall thickness, not just diameter. For potable water see our GI pipes.",
    "The rate depends on the bore, the wall thickness, the length, black or galvanised, and the steel market. Pipes are sold by weight or by length. Ask us with bore, class and metres.",
    [
      ["Is MS pipe the same as GI pipe?", "No. MS pipe is plain mild steel. GI pipe is the same steel with a zinc coating, so it rusts slowly outdoors. We stock both."],
      ["What size MS pipes do you keep?", "From 15 mm up to 300 mm nominal bore. Common sizes are 25, 40, 50 and 80 mm. Ask us for current stock."],
    ],
    ["common-mistakes-buying-steel-sections", "how-to-estimate-material-quantity-fencing"],
    ["gi-pipes", "ms-holepass", "ms-angles"]
  ),
  "ms-holepass": c(
    "Holepass is a galvanised MS L-bracket with a large central hole and smaller fixing holes. It holds a pipe or cable at a wall or a frame and lets it pass through.",
    "Plumbers and electricians use it to support pipe runs and cable trays. Fabricators use it as a cheap angle bracket for light frames and fencing.",
    "Tell us the pipe or cable diameter it must carry and the quantity. It is sold in bulk, so a sample brought to the counter settles the size fastest.",
    "The rate depends on the size, the thickness, the finish and the number of pieces. Ask with a sample or a drawing.",
    [
      ["What is holepass used for?", "It is an L-bracket with a hole for a pipe or cable to pass through, used for supports and mounting."],
      ["Is holepass galvanised?", "Yes, it is supplied galvanised, which helps it last outdoors."],
    ],
    ["top-hardware-contractors-buy-siyaganj"],
    ["ms-angles", "gi-pipes", "ms-flats"]
  ),
  "frp-bars": c(
    "FRP bars are glass-fibre reinforced polymer rods. They do not rust and they weigh a fraction of steel. We stock them as 4 ft (530 g), 5 ft (660 g) and 6 ft (790 g) pieces, and in diameters from 6 mm to 20 mm.",
    "Farmers and builders use FRP bars as fence posts and tie rods, where steel would rust. They also go into marine and chemical-plant work where corrosion is the problem.",
    "FRP is not a drop-in swap for steel in a beam or a slab. It cannot be bent on site, and its strength and stiffness are different. Use it as per an engineer's design. For fence posts, pick the length to suit the height above ground plus the depth you set.",
    "The rate depends on the diameter, the length and the number of pieces. Ask with the length you need and how many.",
    [
      ["Can FRP bars replace TMT bars in a house?", "Only where an engineer has designed for it. FRP behaves differently from steel and cannot be bent on site. For ordinary RCC, use TMT bars."],
      ["How long are FRP bars?", "We stock 4 ft, 5 ft and 6 ft pieces, weighing 530 g, 660 g and 790 g."],
      ["Does FRP rust?", "No. The glass fibre and resin do not corrode, which is the reason to choose it."],
    ],
    ["frp-bars-vs-tmt-bars-where-each-belongs", "farm-fencing-madhya-pradesh-posts-wire-angle-plan"],
    ["tmt-bars", "barbed-wire", "ms-angles"]
  ),
  "fiber-mesh": c(
    "Fibermesh is a self-adhesive or plain glass-fibre mesh tape that is pressed into plaster. It holds the surface across joints and stops hairline cracks. We stock widths of 4 inch, 6 inch, 8 inch and 1 metre.",
    "Plasterers lay it over the joint where brick meets concrete, over conduit chases and across wall corners before the coat goes on. The 1 m width covers whole patches and ceilings.",
    "Pick the width by the joint: 4 to 8 inch for joints and chases, 1 m for larger patches. Press it into the first coat and cover it fully. A mesh left proud of the plaster will show through.",
    "The rate depends on the width, the roll length and the number of rolls. Ask us with width and metres.",
    [
      ["Where should fibermesh go in plaster?", "Across the joint between brick and concrete, over chased conduit lines and at corners, bedded into the first coat of plaster."],
      ["Is it the same as chicken mesh?", "No. Fibermesh is a light glass-fibre mesh for plaster. Chicken mesh is a galvanised wire net."],
    ],
    ["fibre-mesh-plaster-cracks-guide"],
    ["expanded-metal-mesh", "chicken-net", "gi-wiremesh", "sponge"]
  ),

  // ---------------------------------------------------------------- Wiremesh
  "ms-wiremesh": c(
    "MS wiremesh is square-grid mild steel wire mesh, and we manufacture it at HM Ibrahim & Co in Indore. It is the cheapest mesh we sell and it is meant for indoor or painted use. Openings run from 15 mm to 150 mm. Whether a given roll is woven or welded is confirmed with the rate; see MS weldmesh for welded rolls and panels.",
    "Fabricators use it for guards, partitions, trays and cages inside buildings. It is also used for screening and as a base for plaster work indoors.",
    "Specify the opening, the wire thickness and the roll or panel size. If the mesh will see rain or damp, choose GI or PVC-coated mesh instead of MS, or paint it after fixing.",
    "The rate depends on the opening, the wire gauge, the roll size and the quantity. A smaller opening and a thicker wire mean more steel and a higher rate. Ask us with the grid and the area.",
    [
      ["Will MS wiremesh rust?", "Yes, if it stays wet. Use it indoors or paint it. For outdoor use choose GI or PVC-coated mesh."],
      ["What openings do you keep?", "15 x 15 mm, 25 x 25 mm, 50 x 50 mm, 75 x 75 mm, 100 x 100 mm and 150 x 150 mm, as per stock."],
      ["Do you manufacture MS wiremesh, and do you supply across India?", "Yes, we manufacture MS wiremesh and sell it from our shop on Siyaganj Main Road, Indore. Orders accepted across India; delivery arrangements confirmed with each quotation."],
    ],
    ["wire-mesh-supplier-indore-types-uses-prices", "welded-wire-mesh-vs-chain-link"],
    ["gi-wiremesh", "ms-weldmesh", "crimp-wiremesh"]
  ),
  "gi-wiremesh": c(
    "GI wiremesh is steel wire mesh with a zinc coating, so it stands up to weather. We manufacture it at HM Ibrahim & Co in Indore, in openings from 15 mm to 100 mm in rolls.",
    "It is used for compound screens, bird and animal cages, window guards, farm fencing and anywhere the mesh stays outdoors.",
    "Ask for the opening, the gauge and the roll width. GI mesh costs more than MS and lasts much longer outdoors. For a coated, softer finish on a fence, see PVC-coated weldmesh.",
    "The rate depends on the opening, the wire gauge, the zinc coating, the roll size and the quantity. Ask us with the grid and the area.",
    [
      ["What is the difference between GI and MS wiremesh?", "GI has a zinc coat and resists rust. MS is bare steel and should be used indoors or painted."],
      ["Can I use it for a poultry shed?", "Yes, GI wiremesh is common for cages and sheds. For hexagonal poultry net, see GI chicken mesh."],
      ["Do you manufacture GI wiremesh, and do you supply across India?", "Yes, we manufacture GI wiremesh and sell it from our shop on Siyaganj Main Road, Indore. Orders accepted across India; delivery arrangements confirmed with each quotation."],
    ],
    ["wire-mesh-supplier-indore-types-uses-prices", "mosquito-net-types-fibreglass-ss-aluminium-indore"],
    ["ms-wiremesh", "gi-weldmesh", "chicken-net"]
  ),
  "aluminium-wiremesh": c(
    "Aluminium wiremesh is a light, non-rusting mesh. It will not stain and it does not add weight. We keep it in several openings for screening and for food and chemical use.",
    "It is used for window and door screens, filters, ventilation covers and places where rust stains or galvanising are a problem.",
    "Tell us the opening and the wire gauge. Aluminium is softer than steel, so it is not for security or load. For a stronger screen choose SS fine mesh.",
    "Aluminium costs more than MS or GI. The rate depends on the opening, the wire gauge, the width and the quantity. Ask us with the details.",
    [
      ["Is aluminium mesh stronger than GI mesh?", "No. It is lighter and rust-free, but softer. For strength, use GI or SS."],
      ["Does it work as mosquito net?", "Yes, in a fine opening. See our mosquito net page for the options."],
    ],
    ["mosquito-net-types-fibreglass-ss-aluminium-indore"],
    ["mosquito-net", "ss-fine-mesh", "gi-wiremesh"]
  ),
  "crimp-wiremesh": c(
    "Crimp wiremesh is woven from wires that are pre-bent, so they lock at every crossing and the openings stay square. It is stiff, flat and dependable for screening.",
    "Quarries and plants use it for sieves and screens. It is also used as a partition and as a cover over vents and drains.",
    "Say the opening and the wire gauge. Thicker wire gives a stiffer screen that lasts longer under load, such as aggregate. The mesh is cut from rolls to the size you need.",
    "The rate depends on the opening, the wire gauge, MS or GI, and the quantity. Ask us with the opening and the area.",
    [
      ["What is the benefit of crimped wires?", "The pre-bent wires lock in place, so the openings do not shift when the mesh is loaded."],
      ["Do you supply it in MS and GI?", "Yes, both. Choose GI if it will stay outdoors."],
    ],
    ["wire-mesh-supplier-indore-types-uses-prices"],
    ["ms-wiremesh", "gi-wiremesh", "expanded-metal-mesh"]
  ),
  "expanded-metal-mesh": c(
    "Expanded metal mesh is cut and stretched from a single steel sheet, so it forms a diamond pattern with no welds. It is rigid and strong for its weight. We supply it in rolls and cut sheets, plain, painted or galvanised.",
    "It is used for gates, grills, machine guards, walkways, stair treads, fence panels and as a plaster base. Interior designers and artists also buy it for screens and lamps.",
    "Choose the strand thickness and the diamond size from the job: small diamond for a guard, large for a fence or a walkway. Ask for the sheet size or roll you need. Painted or galvanised stock is better outdoors.",
    "The rate depends on the sheet thickness, the diamond size, the finish and the size of the sheet. Ask us with the use and the size.",
    [
      ["What is expanded metal used for?", "Grills, gates, machine guards, walkways, fence panels and plaster base, among other uses."],
      ["How is it different from welded mesh?", "It is one piece, stretched from a sheet, so there are no welds that can snap. Welded mesh is wire joined at the crossings."],
    ],
    ["expanded-metal-mesh-uses-types-indore", "welded-wire-mesh-vs-chain-link"],
    ["gi-weldmesh", "ms-perforated-sheet", "crimp-wiremesh"]
  ),
  "mosquito-net": c(
    "Mosquito net, also called machhar jali or mosquito mesh, is fine mesh that keeps insects out and lets air through. We sell it in rolls in fibreglass, aluminium, GI and stainless steel, and cut it at the counter to your window size.",
    "It is fixed in window and door frames, vents, balconies and kitchen openings. Fibreglass is the lightest and cheapest and does not rust. Aluminium is firmer and does not rust. GI is zinc-coated steel and holds its shape, but it rusts once the coat wears off. Stainless steel lasts longest and resists cutting by rats.",
    "Pick the material by the place: fibreglass or aluminium for ordinary windows, stainless steel for kitchens, damp rooms and rat-prone openings. Give us the frame width and height, add a little for fixing, and tell us the mesh count, which is the number of openings per inch. A higher count keeps out smaller insects but lets less air through.",
    "The rate depends on the material, the mesh count, the roll width and the length you buy. Ask us with the material, the width and the metres.",
    [
      ["Which mosquito net lasts longest?", "Stainless steel mesh lasts longest and resists rats and cuts. Aluminium and fibreglass do not rust. Fibreglass is the cheapest and easiest to fit."],
      ["Is machhar jali the same as mosquito net?", "Yes. Machhar jali, mosquito mesh and mosquito net are different names for the same window and door screen mesh."],
      ["Do you sell fibreglass, aluminium and GI mosquito mesh?", "Yes, along with stainless steel. Tell us the material and the width and we will confirm what is in stock."],
      ["Can you cut it to size?", "Yes. We cut mosquito net at the counter from the roll."],
    ],
    ["mosquito-net-types-fibreglass-ss-aluminium-indore"],
    ["ss-fine-mesh", "aluminium-wiremesh", "gi-wiremesh"]
  ),
  "ss-fine-mesh": c(
    "SS fine mesh is woven stainless steel wire in a small opening. It resists rust and heat, and it is used where a finer, tougher screen is needed than aluminium, fibreglass or GI mosquito mesh.",
    "It is used for insect screens in kitchens and damp rooms, filters, laboratories, food and chemical plants, and for sieving fine material.",
    "Tell us the aperture in mesh count or mm, the wire diameter and the width. For ordinary windows fibreglass or aluminium mosquito mesh is cheaper. Pay for stainless where corrosion, heat or rats are the problem.",
    "Stainless costs more than GI or MS. The rate depends on the grade of steel, the mesh count, the wire diameter and the width. Ask us with the mesh and the area.",
    [
      ["Is SS mesh good for mosquito screens?", "Yes, it is used for insect screens. SS 304 resists rust well in most home conditions, it is hard to cut, and it holds its shape. Life depends on the conditions."],
      ["Which grade of stainless do you supply?", "SS 304."],
    ],
    ["mosquito-net-types-fibreglass-ss-aluminium-indore"],
    ["mosquito-net", "aluminium-wiremesh", "crimp-wiremesh"]
  ),
  "chicken-net": c(
    "GI chicken mesh is a hexagonal galvanised wire net that comes in rolls. It is the usual netting for poultry runs, cages and light garden fencing.",
    "It is used for hen houses, bird cages, small animal pens, plant guards and plaster work as a light base.",
    "Check the mesh size against the animal: small hexagon for chicks and small birds, larger for adult birds and general fencing. Galvanised net lasts longer than plastic. Tell us the roll width.",
    "The rate depends on the mesh size, the wire thickness, the width and the roll length. Ask us with the width and metres.",
    [
      ["Is galvanised chicken mesh better than plastic?", "It is stronger and lasts longer against animals. Plastic hexa mesh is lighter and cheaper, for lighter work."],
      ["Do you sell it by the metre?", "Yes, we can cut from the roll. Tell us the width and the length."],
    ],
    ["wire-mesh-supplier-indore-types-uses-prices"],
    ["plastic-hexagonal-poultry-mesh", "gi-wiremesh", "square-mesh", "fiber-mesh"]
  ),
  "plastic-hexagonal-poultry-mesh": c(
    "Hexa mesh is a plastic hexagonal net. It is light, it does not rust and it is cheap, so it suits garden, poultry and light barrier work. It comes in blue, white, green, black and orange.",
    "It is used for garden fencing, plant supports, poultry runs, pet enclosures and as a temporary barrier on farms.",
    "Plastic net is for light duty. It will not stop a large animal or a determined thief. For a permanent fence choose GI chicken mesh or chain link. Tell us the height of the roll you need.",
    "The rate depends on the width, the mesh size and the length. Ask us with the width and metres.",
    [
      ["Will plastic hexa mesh last in the sun?", "Good UV-stabilised plastic lasts several seasons. Cheaper nets fade and go brittle sooner."],
      ["What colours are available?", "Blue, white, green, black and orange. Tell us the colour and the quantity when you ask for the rate."],
    ],
    ["farm-fencing-madhya-pradesh-posts-wire-angle-plan", "wire-mesh-supplier-indore-types-uses-prices"],
    ["chicken-net", "square-mesh", "pvc-coated-weldmesh"]
  ),
  "square-mesh": c(
    "Square mesh is plastic net with square holes, in different hole sizes and in blue, white, green, black and orange. It is light and does not rust.",
    "It is used for garden fencing, plant climbers, poultry, screening and light barriers.",
    "Say the hole size and the width. Plastic net is for light duty. For strength outdoors use GI wiremesh or PVC-coated weldmesh.",
    "The rate depends on the hole size, the width, the colour and the length. Ask us with the details.",
    [
      ["Where is plastic square mesh used?", "Gardens, plant climbers, poultry runs and light barriers."],
      ["Is it strong enough for a fence?", "Only for light duty. For a real boundary use chain link or welded mesh."],
    ],
    ["wire-mesh-supplier-indore-types-uses-prices"],
    ["plastic-hexagonal-poultry-mesh", "chicken-net", "pvc-coated-weldmesh"]
  ),

  // ---------------------------------------------------------------- Welded mesh
  "gi-weldmesh": c(
    "GI weldmesh is welded wire mesh with a galvanised coat, so it stays rigid and resists rust. We stock grids from 15 x 15 mm to 150 x 150 mm, in rolls and panels. Many customers call it weldmesh jali.",
    "It is used for partitions, cages, machine guards, balcony and terrace screens, farm fencing and, in the right grid, as slab mesh. Factories buy it for guards and bins.",
    "Choose the grid and the wire thickness from the job. A 50 x 50 mm grid with thick wire is stiff enough for a guard. Wider grids suit fencing. For slab reinforcement, use the grid and wire that your engineer specifies, not a guess. See our guide on welded mesh and chain link.",
    "The rate depends on the grid, the wire thickness, the roll or panel size and the quantity. Heavier wire and tighter grids cost more. Ask us with the grid and the area.",
    [
      ["What grid sizes of GI weldmesh do you stock?", "15 x 15 mm, 25 x 25 mm, 50 x 50 mm, 75 x 75 mm, 100 x 100 mm and 150 x 150 mm, as per stock."],
      ["Is GI weldmesh better than MS weldmesh?", "For outdoor use, yes, because of the zinc coat. Indoors, MS is cheaper and does the same work."],
      ["Is weldmesh the same as jali?", "Customers often call weldmesh jali at the counter. It is welded wire mesh, in a square grid."],
      ["What roll and panel sizes does GI weldmesh come in?", "Rolls are 1.5 m wide x 15 m long in a 25 x 25 mm opening with 2.5 mm wire. Panels are 1.2 x 2.4 m in a 50 x 50 mm opening with 3 mm wire. For other openings, the wire diameter and the roll or panel size are confirmed with the rate."],
    ],
    ["welded-wire-mesh-vs-chain-link", "wire-mesh-supplier-indore-types-uses-prices"],
    ["ms-weldmesh", "pvc-coated-weldmesh", "chain-link-fencing", "gi-wiremesh"]
  ),
  "ms-weldmesh": c(
    "MS weldmesh is welded mild steel wire mesh in a square grid. It is rigid and cheaper than GI. We stock grids from 15 x 15 mm to 150 x 150 mm in rolls and panels.",
    "It is used for slab and floor mesh where specified, partitions, cages, racks and machine guards. It is also welded into frames and then painted.",
    "Pick the grid and the wire from your drawing. For anything outdoors choose GI or PVC-coated mesh, or plan to paint it. Panels save cutting time on small jobs; rolls suit large areas.",
    "The rate depends on the grid, the wire thickness, the roll or panel size and the quantity. Ask us with the grid and the area.",
    [
      ["Can MS weldmesh go into a slab?", "Yes, where the structural drawing calls for it, in the grid and wire it specifies."],
      ["Will it rust?", "Bare MS rusts if it stays wet. Paint it or use GI for outdoors."],
      ["What roll and panel sizes does MS weldmesh come in?", "Rolls are 1.5 m wide x 15 m long in a 25 x 25 mm opening with 2.5 mm wire. Panels are 1.2 x 2.4 m in a 50 x 50 mm opening with 3 mm wire. For other openings, the wire diameter and the roll or panel size are confirmed with the rate."],
      ["What grid sizes of MS weldmesh do you stock?", "15 x 15 mm, 25 x 25 mm, 50 x 50 mm, 75 x 75 mm, 100 x 100 mm and 150 x 150 mm, as per stock."],
    ],
    ["welded-wire-mesh-vs-chain-link", "wire-mesh-supplier-indore-types-uses-prices"],
    ["gi-weldmesh", "ms-wiremesh", "binding-wire"]
  ),
  "pvc-coated-weldmesh": c(
    "PVC-coated weldmesh is welded wire mesh with a plastic coat over the wire. It is green or another colour as per stock, and it is sold in rolls.",
    "It is used for garden and boundary fences, play areas, pet and poultry enclosures, and places where bare wire would scratch or rust fast.",
    "Ask for the grid, the wire gauge and the roll height. The coat keeps rust off for years and softens the look. It still needs strong posts and straining wire at the top and bottom.",
    "The rate depends on the grid, the wire gauge, the coat and the roll size. Coated mesh costs more than plain GI. Ask us with the grid and the length.",
    [
      ["How is PVC-coated mesh different from GI weldmesh?", "The wire carries a plastic coat over the metal, which resists rust and looks neater. It costs more."],
      ["Which colours do you have?", "Green is common. Others as per stock."],
      ["What size is the PVC-coated weldmesh roll?", "The roll is 3 ft high x 15 m long, green, with a 25 x 25 mm finished opening. It is cut to size at the counter."],
    ],
    ["welded-wire-mesh-vs-chain-link", "how-to-estimate-material-quantity-fencing"],
    ["gi-weldmesh", "chain-link-fencing", "plastic-hexagonal-poultry-mesh"]
  ),

  // ---------------------------------------------------------------- Perforated sheets
  "gi-perforated-sheet": c(
    "GI perforated sheet, called chaddar jali in the market, is galvanised steel sheet punched with a regular pattern of holes. We supply thicknesses from 0.5 mm to 3 mm in round, square, slot and hexagonal patterns, cut to your size. Perforated sheet is punched sheet, not expanded metal.",
    "It is used for ventilation panels, speaker and machine covers, screens and partitions, cladding, filters and air-handling parts. The zinc coat helps outdoors and in damp places.",
    "Three choices matter: the thickness for strength, the hole size and pitch for flow, and the open area, which is the share of the sheet that is hole. A thicker sheet is stiffer but heavier. Our guide on hole patterns explains how to work out open area. Stainless steel and aluminium sheet are also available on request.",
    "The rate depends on the thickness, the hole pattern, the sheet size, the coat and the quantity. A fine pattern costs more to punch. Ask us with the pattern and the sheet size.",
    [
      ["Is chaddar jali the same as perforated sheet?", "Yes. Chaddar jali is the market name for sheet punched with holes. Expanded metal is a different product, made by cutting and stretching the sheet."],
      ["What hole patterns do you have?", "Round, square, slot and hexagonal. Custom patterns can be asked for."],
      ["Do you cut the sheet to size?", "Yes. Send us the size and the pattern."],
    ],
    ["perforated-sheet-hole-patterns-open-area-guide", "perforated-sheets-ms-vs-ss-applications"],
    ["ms-perforated-sheet", "expanded-metal-mesh", "gi-weldmesh", "aluminium-wiremesh"]
  ),
  "ms-perforated-sheet": c(
    "MS perforated sheet, called chaddar jali in the market, is mild steel sheet punched in round, square or slot patterns, in thicknesses from 0.5 mm to 3 mm. It is the cheaper option and is meant for indoor use or for painting.",
    "It is used for screens, machine guards, partition panels, ventilation covers and filters inside plants and workshops.",
    "Choose the thickness, the hole size and the open area for the job. For anything outside, pick GI or paint the MS sheet after cutting. If the sheet will stand in the weather or in damp air for years, stainless steel or aluminium sheet is the better choice and is available on request. Say the sheet size and the quantity.",
    "The rate depends on the thickness, the hole pattern, the sheet size and the quantity. Ask us with the pattern and the sheet size.",
    [
      ["MS or GI perforated sheet: which should I choose?", "GI for outdoors or damp places. MS for indoors, or where you will paint it."],
      ["What thicknesses are available?", "0.5 mm to 3 mm."],
      ["Do you have stainless steel or aluminium perforated sheet?", "Yes, on request. Tell us the thickness, the hole pattern and the sheet size."],
    ],
    ["perforated-sheets-ms-vs-ss-applications", "perforated-sheet-hole-patterns-open-area-guide"],
    ["gi-perforated-sheet", "expanded-metal-mesh", "ms-weldmesh", "crimp-wiremesh"]
  ),

  // ---------------------------------------------------------------- Wires
  "gi-wire": c(
    "GI wire is steel wire with a zinc coating. We sell it in coils from 8 SWG to 18 SWG, including Tata Wiron GI wire. A bigger SWG number means a thinner wire.",
    "It is used for tying and binding outdoors, for tension and tie lines on fences, for hanging and for farm work. It lasts longer outdoors than black wire because the zinc protects the steel.",
    "Pick the gauge from the job: 12 to 14 SWG for tying fence and mesh, 8 to 10 SWG for tension lines and heavy tie-downs, 16 to 18 SWG for light tying. Use our gauge chart to convert SWG to mm. For rebar tying use annealed binding wire.",
    "The rate depends on the gauge, the zinc coat, the coil weight and the market. It is sold by weight. Ask us with the gauge and the kg.",
    [
      ["What is the difference between GI wire and binding wire?", "GI wire is galvanised and hard for outdoor use. Binding wire is black annealed wire, soft and easy to twist, for tying rebar."],
      ["Do you stock Tata Wiron GI wire?", "Yes. We are an authorised Tata Wiron dealer in Indore and keep its GI wire. Ask for the size you need."],
      ["How many metres are in a kg of GI wire?", "It depends on the gauge. A 12 SWG wire is about 23 m per kg."],
    ],
    ["wire-gauge-chart-swg-bwg-mm-guide", "gi-wire-vs-ms-wire-binding-fencing", "best-practices-storing-steel-wire-warehouse"],
    ["binding-wire", "barbed-wire", "jhatka-machine-fencing-wire"]
  ),
  "binding-wire": c(
    "Binding wire is black annealed wire, soft enough to twist by hand, used to tie reinforcement bars. In the market it is called kala taar. We keep 16 and 18 SWG, in coils of up to 50 kg, and we sell Tata Wiron binding wire.",
    "Every RCC job uses it: tying bars in slabs, beams and columns, tying cover blocks and tying centering. It is also used for general tying in workshops.",
    "18 SWG is easier on the hands and fine for most ties; 16 SWG is stronger and used on heavier bars. Soft wire twists without breaking. A coil that feels stiff and springy is not binding wire. A common site budget is 8 to 10 kg per tonne of steel, but your bar schedule decides the real figure.",
    "The rate depends on the gauge, the coil weight and the market. It is sold by weight, and bulk coils are cheaper per kg. Ask us with the gauge and the kg.",
    [
      ["What gauge binding wire is used for rebar?", "16 to 18 SWG annealed wire, with 18 SWG the most common for hand tying."],
      ["How much binding wire do I need?", "Sites commonly budget 8 to 10 kg per tonne of steel. Use your bar bending schedule for the real number."],
      ["What is kala taar?", "It is the market name for black annealed binding wire."],
      ["What are 16 SWG and 18 SWG in mm?", "16 SWG is 1.63 mm and 18 SWG is 1.22 mm. A higher gauge number means thinner wire."],
    ],
    ["wire-gauge-chart-swg-bwg-mm-guide", "tmt-bar-weight-chart-size-guide-indore", "concrete-cover-blocks-why-cover-matters-slab-beam-column"],
    ["gi-wire", "tmt-bars", "concrete-cover-block"]
  ),
  "jhatka-machine-fencing-wire": c(
    "Jhatka wire is GI steel fencing wire used in jhatka (shock) machines and for farm boundaries. We supply it at 1.5 mm in 100 m cut-length coils. It is hard and springy, not meant for tying.",
    "Farmers use it to run fence lines on posts and to carry the electric charge on jhatka fencing against animals. It also works as a tension line on a boundary.",
    "Tell us the length of the fence and how many 100 m coils you need. Do not use soft binding wire for a tension line; it will stretch. For a plain physical fence, barbed wire may do the job.",
    "The rate depends on the wire diameter, the length of the coil and the market. Ask us with the length you need.",
    [
      ["What is jhatka wire used for?", "Boundary and agricultural fencing, and electrified jhatka machine lines against animals."],
      ["What diameter do you sell?", "1.5 mm GI steel fencing wire, in 100 m cut-length coils."],
    ],
    ["farm-fencing-madhya-pradesh-posts-wire-angle-plan", "wire-gauge-chart-swg-bwg-mm-guide"],
    ["barbed-wire", "gi-wire", "ms-angles"]
  ),
  "clutch-wire": c(
    "Clutch wire is thin steel wire for clutch and control cables on vehicles and machinery. It comes in spools and coils, galvanised or coated as per stock.",
    "Mechanics and cable makers use it for clutch and brake cables, control linkages and light mechanical pull lines.",
    "Tell us the gauge, the length and the spool size. If you are replacing a cable, bring a short piece so we match the diameter. It is not wire rope for lifting.",
    "The rate depends on the gauge, the finish and the weight. Ask us with the gauge and the quantity.",
    [
      ["Can clutch wire be used for lifting?", "No. Use wire rope with a known working load for lifting."],
      ["Can I bring a sample?", "Yes, a short piece lets us match the diameter at the counter."],
    ],
    ["wire-gauge-chart-swg-bwg-mm-guide"],
    ["ms-wire-rope", "gi-wire", "binding-wire"]
  ),
  "ms-wire-rope": c(
    "MS wire rope is steel wire rope in plain mild steel, sold by the metre or the coil from 2 mm to 20 mm and above. It is the cheapest rope and is for dry or protected use.",
    "It is used for hoists, pulling and towing, rigging, ties and guy lines, and in workshops and sites on the ground.",
    "Ask for the diameter and the length. Ropes are described by diameter and by construction, such as 6 x 19, which says how many strands and wires it holds. A rope for lifting needs a rated safe working load from the maker. Do not guess it.",
    "The rate depends on the diameter, the construction and the length, and it is by metre or by kg. Ask us with the diameter and the metres.",
    [
      ["What is the difference between MS, GI and SS wire rope?", "MS is plain steel. GI has a zinc coat for outdoor use. SS is stainless and is chosen for marine or corrosive places."],
      ["Do you sell wire rope clamps?", "Yes. See our wire rope clamps for forming eyes."],
    ],
    ["wire-gauge-chart-swg-bwg-mm-guide"],
    ["gi-wire-rope", "ss-wire-rope", "wire-rope-clamp"]
  ),
  "ss-wire-rope": c(
    "SS wire rope is stainless steel rope that does not rust. It is used where moisture, chemicals or a clean look matter. We supply it by the metre or by the coil, from 2 mm to 20 mm and above.",
    "It is used in marine and coastal work, kitchens and food plants, balcony railings, art installations and chemical plants.",
    "Tell us the diameter, the length and the construction. Stainless rope costs more than GI or MS; pay for it where rust, stains or corrosion are the problem. A lifting rope needs a rated working load from the maker.",
    "Stainless costs more than MS or GI. The rate depends on the diameter, the construction and the length. Ask us with the diameter and the metres.",
    [
      ["Why choose SS over GI wire rope?", "Stainless does not rust and does not stain. GI is cheaper and fine for most outdoor jobs."],
      ["Do you cut it to length?", "Yes, we sell by the metre or by the coil."],
    ],
    ["how-to-estimate-material-quantity-fencing"],
    ["gi-wire-rope", "ms-wire-rope", "wire-rope-clamp"]
  ),
  "gi-wire-rope": c(
    "GI wire rope is steel wire rope with a zinc coat for outdoor use. We supply it from 2 mm to 20 mm and above, by the metre or the coil.",
    "It is used for hoists, guy ropes, shade and net supports, cable railing, rigging and any rope that stays in the weather.",
    "Ask for the diameter and the length. Pair it with the right size of wire rope clamps for the eyes. If it takes a lift, ask the maker for the safe working load.",
    "The rate depends on the diameter, the construction and the length. Ask us with the diameter and the metres.",
    [
      ["Is GI wire rope good for outdoor use?", "Yes. The zinc coat slows rust. For coastal or chemical places choose stainless."],
      ["Which clamps do I need?", "Clamps sized to the rope diameter. See our wire rope clamps."],
    ],
    ["pigeon-net-balcony-indore-mesh-size-fixing-guide"],
    ["ms-wire-rope", "ss-wire-rope", "wire-rope-clamp"]
  ),
  "wire-rope-clamp": c(
    "Wire rope clamps are U-bolt clips that hold a wire rope back on itself to make an eye or a loop. They come in sizes to match rope diameter, galvanised.",
    "Riggers, fabricators and site crews use them to make eyes, terminations, guy lines and tie-offs on wire rope.",
    "The clamp size must match the rope diameter exactly. Use at least three on a small rope. The saddle of each clamp goes on the live, load-carrying side and the U-bolt on the short end. Check and re-tighten after the first load.",
    "The rate depends on the size and the number of pieces. Ask us with the rope diameter and the quantity.",
    [
      ["How many clamps do I need per eye?", "At least three for small ropes, and more as the rope gets thicker. Follow the maker's table for your size."],
      ["Which way round does a rope clamp go?", "The saddle on the live (load) side of the rope and the U-bolt on the short end."],
    ],
    ["how-to-estimate-material-quantity-fencing"],
    ["gi-wire-rope", "ms-wire-rope", "ss-wire-rope"]
  ),
  "rbt-wire": c(
    "RBT is short for reinforced barbed tape, often called razor tape: a thin steel strip punched into sharp blades and crimped round a core wire. It cuts, where barbed wire only pricks, so it goes on boundaries where climbing must be stopped and not just discouraged. We supply it in galvanised steel.",
    "It is run along the top of compound walls, over factory and godown gates, round solar plants and yards, and above chain link on angle arms.",
    "First decide the form. A straight roll is stretched in parallel lines, like barbed wire. A coil is opened along the wall and stands up as a round barrier. Then tell us the running length and, for a straight roll, the number of lines. Keep it out of reach of people passing by, put up a warning board, and have it fitted by someone with cut-proof gloves and eye protection.",
    "The rate depends on the form (straight roll or coil), the blade, the core wire, the zinc coating and the length. Rolls are sold by weight, by the roll or by length, so compare two quotes per metre.",
    [
      ["Is RBT wire the same as concertina wire?", "The blade strip is the same. Concertina is that strip made into a coil whose loops are clipped together so it opens like a spring. Many sellers call both of them RBT, so say straight roll or coil when you ask."],
      ["RBT or barbed wire: which one for a farm?", "Barbed wire. Razor tape can injure cattle and wild animals badly, and it costs more. Keep RBT for walls, yards and stores."],
      ["Can RBT go on an existing boundary wall?", "Yes, on angle posts or Y-shaped arms fixed to the wall. Send a photo of the wall top and its length and we work out the wire and the angles."],
    ],
    ["barbed-wire-vs-concertina-wire"],
    ["concertina-wire", "barbed-wire", "ms-angles"]
  ),
  "jhatka-dori": c(
    "Jhatka dori is a twisted plastic rope used in place of plain wire on a jhatka (electric) farm fence. The kind made for a live line has thin steel strands twisted in with the plastic; the steel carries the pulse and the plastic carries the pull. It is light, does not rust on the outside and can be wound up and used again.",
    "Farmers run it round standing crops against nilgai, wild boar and stray cattle, and use it for fences that move from field to field. The red colour also makes the line easy to see.",
    "Tell us the boundary length, the number of lines and the machine you have. Look for steel strands at the cut end: without them the dori will not carry a pulse. For a permanent fence on strong posts, GI jhatka wire lasts longer and pulls tighter. Use one insulator per line at every post, so the dori never touches the post.",
    "The rate depends on the number of plastic and steel strands, the thickness and the length of the roll. Two rolls of the same weight can differ in length, so ask for both.",
    [
      ["What is the difference between jhatka dori and jhatka wire?", "Jhatka wire is a solid GI steel wire: strong, tight and best for a fence that stays. Dori is a plastic rope with thin steel strands: light, easy to tie and best for a fence that moves."],
      ["Does every dori carry the jhatka current?", "No. Only a dori with metal strands does. A plain nylon or plastic dori looks alike but stays dead. Check the cut end, or ask us to check it."],
      ["Can I connect the dori to the house supply?", "Never. Mains current on a fence kills people and animals. Use only a proper jhatka machine (fence energiser) made to IS 302-2-76, with its own earthing, and have it installed by someone trained."],
    ],
    ["farm-fencing-madhya-pradesh-posts-wire-angle-plan"],
    ["jhatka-machine-fencing-wire", "fencing-insulators", "frp-bars"]
  ),
  "fencing-insulators": c(
    "A fencing insulator is the plastic holder between the fence wire and the post. Without it the pulse leaks through the post into the ground and the fence goes weak. A line insulator holds the wire on straight stretches; a corner insulator takes the pull where the line turns or ends.",
    "They go on jhatka and solar fences round farms, orchards, ponds and plots, on angle, FRP, concrete or wooden posts.",
    "Count the posts and multiply by the number of wires: that is your line insulators. Add corner insulators for every turn, end and gate. Take a few extra, since one cracked piece can weaken a whole line. A taller insulator keeps the wire further from the post, which helps in the rains.",
    "The rate depends on the type, the height, the plastic and the number of pieces. Ask with the count and the kind of post.",
    [
      ["How many insulators do I need?", "One for every wire at every post. A fence of 50 posts with 4 wires needs 200 line insulators, plus corner insulators at each turn, end and gate."],
      ["What is the difference between a line and a corner insulator?", "A line insulator only guides the wire past the post. A corner insulator is built to take the full pull of the wire, so it is used where the line turns or stops."],
      ["Do FRP posts need insulators?", "FRP itself does not conduct, so a clip or a tie is often enough there. Steel, concrete and wooden posts need an insulator."],
    ],
    ["farm-fencing-madhya-pradesh-posts-wire-angle-plan"],
    ["jhatka-dori", "jhatka-machine-fencing-wire", "frp-bars"]
  ),
  "concrete-fencing-poles": c(
    "A concrete fencing pole is a cement post with steel bars inside, cast in a mould and used to carry barbed wire, chain link or plain wire. It does not rust like a steel post or rot like wood, but it is heavy and can crack if it is dropped.",
    "Poles go round farms, orchards, plots, schools and godowns. Stronger posts with side supports stand at the corners, the gates and at intervals on a long line.",
    "Pick the length from the fence height you want plus about 2 ft in the ground. Then count: a post about every 10 ft on a straight line, with a braced post at each corner and gate. Check the poles before unloading for cracks and for steel showing at the surface, and lift them from two points, not from the middle.",
    "The rate depends on the length, the section, the number of poles and the distance to your site. Poles are heavy, so the carriage is a large part of the cost; ask for it with the rate.",
    [
      ["Concrete pole or MS angle: which is better for a fence?", "Concrete does not need paint and suits a long farm line where a tractor can bring the poles. MS angle is lighter, quicker to fix and easy to weld, so it suits plots, slopes and places a loaded vehicle cannot reach."],
      ["How deep should a fencing pole go?", "About 2 ft in firm ground for a 6 to 7 ft pole. Go deeper, or set the pole in concrete, in loose or black cotton soil and at the corners."],
      ["How far apart should the poles be?", "About 10 ft (3 m) for barbed wire and chain link. IS 4996, the Indian Standard for these posts, takes 3 m between line posts and a strainer post every 30 m."],
    ],
    ["farm-fencing-madhya-pradesh-posts-wire-angle-plan"],
    ["barbed-wire", "chain-link-fencing", "ms-angles"]
  ),
  "concertina-wire": c(
    "Concertina wire is barbed or razor wire formed into coils that are stretched along a boundary. It is a stronger deterrent than plain barbed wire. We supply single and double coil in galvanised steel.",
    "It is used on top of boundary walls, along industrial and warehouse perimeters, on plots and at sensitive sites where plain barbed wire is not enough.",
    "Give us the length of the perimeter and say whether it goes on a wall, on posts or on top of chain link. A coil opens out to many metres, so we can work out the number of coils from the length. Fit it with gloves and eye protection.",
    "The rate depends on the coil type (single or double), the wire gauge, the blade or barb type and the length. Ask us with the length in metres.",
    [
      ["What is the difference between barbed and concertina wire?", "Barbed wire is a strand with barbs. Concertina is a coil that opens out and gives a thicker, tougher barrier."],
      ["Can it go on top of chain link?", "Yes. It is often fixed on top of a chain link or masonry wall."],
    ],
    ["barbed-wire-vs-concertina-wire", "farm-fencing-madhya-pradesh-posts-wire-angle-plan"],
    ["barbed-wire", "chain-link-fencing", "gi-wire"]
  ),

  // ---------------------------------------------------------------- Tools
  "sr-crowbar": c(
    "The crowbar, called sabbal at the counter, is a heavy steel bar with a flat or pointed end, for prying, lifting and breaking. We sell SR and Tata Agrico crowbars for site and demolition work.",
    "It is used for demolition, lifting slabs and kerbs, prying shuttering, digging in hard ground and moving heavy objects.",
    "Pick the length and weight for the job. A long bar gives more leverage; a short one is easier to carry. Check that the ends are not chipped.",
    "The rate depends on the length, the weight and the number of pieces. Ask us with the size.",
    [["What is a sabbal called in English?", "A crowbar. Sabbal is the Hindi name for the same tool: a heavy steel bar with a flat or pointed end, for lifting, prying and breaking."], ["Which brand of crowbar do you sell?", "SR and Tata. Say which one you want when you ask for the rate."], ["Do you keep different lengths?", "Yes. Tell us the length or the job and we will show you what is in stock."]],
    ["hardware-tool-names-hindi-english", "top-hardware-contractors-buy-siyaganj"],
    ["sr-sledge-hammer", "sr-pickaxe-geti", "sr-hoe-faurdha"]
  ),
  "sr-sledge-hammer": c(
    "The sledge hammer is a long-handled heavy hammer for breaking, driving stakes and demolition. We sell SR sledge hammer heads in 5M, 10M and 15M sizes, and Tata Agrico heads by weight.",
    "Labour crews use it for breaking concrete and masonry, driving fence posts and stakes, and in smithy work.",
    "Choose the head size by the work: the lighter head is for stakes and long days; the heavy one is for breaking. Handles are fitted from the market on request. Check the head is tight on the handle before use.",
    "The rate depends on the head size and the number of pieces. Ask us with the size.",
    [["What is a ghan called in English?", "A sledge hammer. Ghan is the heavy two-handed hammer that breaks concrete and masonry and drives in posts and stakes."], ["What sizes do you stock?", "SR heads marked 5M, 10M and 15M. Tata heads are sold by weight: tell us the kilos you want."], ["Do you supply the handle?", "Ask when you request the rate; handle options depend on stock."]],
    ["hardware-tool-names-hindi-english", "top-hardware-contractors-buy-siyaganj"],
    ["sr-crowbar", "sr-pickaxe-geti", "santing-shikanja"]
  ),
  "sr-hoe-faurdha": c(
    "The shovel, called faurdha or phawda, is a digging and levelling tool with a flat steel blade. We sell SR and Tata Agrico blades, which are fitted with a handle after purchase.",
    "It is used in farms and gardens for digging, weeding and levelling, and on sites for light digging and mixing.",
    "Choose the blade size by the soil: a heavier blade for hard ground. If you want a ready tool, ask for the faurdha with handle.",
    "The rate depends on the blade size and the number of pieces. Ask us with the size.",
    [["What is a phawda called in English?", "A digging hoe, though many people call it a shovel or a spade. Phawda and faurdha are two Hindi names for the same tool: the blade sits across the handle, for digging and pulling soil."], ["Is the handle included?", "This listing is for the blade. A shovel with a fitted handle is listed separately."], ["Which brand?", "SR and Tata."]],
    ["hardware-tool-names-hindi-english", "top-hardware-contractors-buy-siyaganj"],
    ["sr-hoe-faurdha-with-handle", "sr-pickaxe-geti", "sr-crowbar"]
  ),
  "shovel-d-handle": c(
    "This is the square-mouth shovel with a long shaft and a D-shaped grip at the top. It lifts and throws loose material. We keep it in Tata (black) and SR (blue), as a complete tool.",
    "Sites use it to load sand and gravel, turn concrete and mortar mix, and clear soil and debris. It also suits yards, farms and gardens.",
    "Pick this shovel for loose material you lift and throw. For digging and pulling soil, take the faurdha (phawda) instead. Say which brand you want, Tata or SR.",
    "The rate depends on the brand and the number of pieces.",
    [["Is this the same as a faurdha?", "No. The faurdha (phawda) has its blade set across the handle, for digging and pulling. This shovel has its blade in line with the shaft, for lifting and throwing."], ["Is the handle included?", "Yes. It is a complete tool with the D handle fitted."], ["Which brands?", "Tata and SR."]],
    ["hardware-tool-names-hindi-english", "top-hardware-contractors-buy-siyaganj"],
    ["sr-hoe-faurdha", "sr-hoe-faurdha-with-handle", "sr-pickaxe-geti"]
  ),
  "sr-pickaxe-geti": c(
    "The pickaxe, called geti, has a pointed head for breaking hard ground and rock. We sell SR and Tata Agrico heads for site and trench work.",
    "It is used for trench digging, breaking soil and soft rock, and breaking old concrete and masonry.",
    "Choose by weight: a heavier head breaks harder ground but tires the user faster. Handles are fitted after purchase. Check that the head is well wedged before use.",
    "The rate depends on the head weight and the number of pieces. Ask us with the size.",
    [["What is a geti called in English?", "A pickaxe. Geti, also said gaiti, has a pointed head that breaks hard ground, soft rock and old masonry."], ["Which brand do you sell?", "SR and Tata."]],
    ["hardware-tool-names-hindi-english", "top-hardware-contractors-buy-siyaganj"],
    ["sr-crowbar", "sr-sledge-hammer", "sr-hoe-faurdha"]
  ),
  "santing-shikanja": c(
    "Shikanja, also called santing, is a heavy clamp used to hold formwork and shuttering in place when a slab or beam is cast.",
    "Contractors use it to clamp props, plates and centering in slab, beam and column shuttering. It is used again and again across jobs.",
    "Buy by the count you need per pour. Check that the thread and the hooks are not bent. Oil them after use so they open easily on the next job.",
    "The rate depends on the size and the number of pieces. Ask us with the quantity.",
    [["What is shikanja used for?", "It clamps shuttering and centering when a slab or beam is cast."], ["Is it reusable?", "Yes, with care. Clean and oil it after each pour."]],
    ["concrete-cover-blocks-why-cover-matters-slab-beam-column", "hardware-tool-names-hindi-english", "top-hardware-contractors-buy-siyaganj"],
    ["concrete-cover-block", "binding-wire", "tmt-bars"]
  ),
  "concrete-cover-block": c(
    "Concrete cover blocks, or spacers, keep the reinforcement bars the right distance from the shuttering so the bars end up covered with concrete. We stock 20, 25, 30, 40 and 50 mm cover.",
    "They go under slab bars, beside beam bars and against column bars before the pour. They are tied to the bars with binding wire.",
    "Choose the cover from the drawing. Typical mild-exposure cover is 20 mm for slabs, 25 mm for beams and 40 mm for columns; your drawing overrides this. Do not use wood or bricks as spacers.",
    "The rate depends on the cover size and the number of pieces. They are sold in bulk. Ask us with the size and the count.",
    [
      ["How much cover for a slab?", "20 mm is typical for a slab in mild exposure. Follow your drawing."],
      ["How are cover blocks fixed?", "Tied to the rebar with binding wire before the concrete goes in."],
    ],
    ["concrete-cover-blocks-why-cover-matters-slab-beam-column", "tmt-bar-weight-chart-size-guide-indore"],
    ["binding-wire", "tmt-bars", "santing-shikanja", "ms-round-bars"]
  ),
  "welding-rods": c(
    "Welding rods, or electrodes, are coated rods for arc welding. We stock the common types, E6013 and E7018, in 2.5, 3.15 and 4.0 mm sizes in 1 kg and 5 kg boxes.",
    "Fabricators and repair shops use them for MS fabrication, gates, grills, frames and general repair. E6013 is the all-round rod. E7018 is used where a stronger, cleaner weld is specified.",
    "Match the rod to the job and the current of your machine. Keep E7018 dry, as it takes up moisture. Thinner rods are for thin plate and thick rods for heavy work.",
    "The rate depends on the type, the size, the brand and the pack. Welding rods are sold by weight. Ask us with the type and size.",
    [
      ["Which welding rod for general work?", "E6013 is the common all-round rod for MS fabrication and repair."],
      ["How do I store E7018?", "Dry. Keep it in a sealed box or an oven if the shop is damp."],
    ],
    ["top-hardware-contractors-buy-siyaganj"],
    ["cutting-discs-grinding-wheels", "ms-angles", "ms-flats"]
  ),
  "sponge": c(
    "Construction sponge is a soft block used to clean and finish tiles, grout and plaster. We keep different sizes and densities.",
    "Tilers and plasterers use it to wipe grout, clean tile faces and finish plaster. Painters and cleaners use it for general site cleanup.",
    "Soft sponge is for wiping and tile cleaning, firm sponge is for finishing plaster. Tell us the size and what it is for.",
    "The rate depends on the size, the density and the pack. Ask us with the size and the count.",
    [["Which sponge for wiping grout?", "A soft to medium sponge."], ["Is it sold singly?", "Singly or in packs, as per stock."]],
    ["top-hardware-contractors-buy-siyaganj"],
    ["cutting-discs-grinding-wheels", "welding-rods", "santing-shikanja"]
  ),
  "cutting-discs-grinding-wheels": c(
    "Cutting discs and grinding wheels are abrasive wheels for angle grinders. We stock 4 inch (100 mm) to 7 inch (180 mm) discs, in cutting thickness of 1 to 3 mm and grinding thickness of 6 mm, including Yuri cutting discs. The hole is 16 mm in a 4 inch disc and 22 mm in larger ones.",
    "Fabricators use cutting discs to cut pipe, angle, bar and sheet. Grinding wheels clean welds and shape metal. Flexible discs are for finishing.",
    "The disc diameter must match the guard and the spindle speed of your grinder. Use a cutting disc to cut and a grinding wheel to grind. Do not side-grind with a cutting disc. Always wear eye protection.",
    "The rate depends on the diameter, the thickness, the type and the brand. Ask us with the size and the count.",
    [
      ["What size disc fits my grinder?", "The diameter printed on the grinder's guard. The common one is 4 inch (100 mm)."],
      ["Can I grind with a cutting disc?", "No. A cutting disc is thin and can break if used on its side."],
    ],
    ["top-hardware-contractors-buy-siyaganj"],
    ["welding-rods", "ms-angles", "sponge"]
  ),
  "sr-hoe-faurdha-with-handle": c(
    "This is the SR shovel (faurdha or phawda) with the handle already fitted, with a carbon steel blade and a green, black or other finish as per stock. It is ready to use from the shop.",
    "It is used for digging, weeding and levelling in farms and gardens, and for light site work.",
    "Choose a handle length that suits the user's height. Carbon steel holds an edge but should be wiped dry to stop rust.",
    "The rate depends on the blade size and the handle.",
    [["Is this the complete tool?", "Yes. It comes with the handle fitted."], ["What colours?", "Green and black as per stock."]],
    ["hardware-tool-names-hindi-english", "top-hardware-contractors-buy-siyaganj"],
    ["sr-hoe-faurdha", "sr-pickaxe-geti", "sr-crowbar"]
  ),

  // ---------------------------------------------------------------- Nails
  "fasteners-nails": c(
    "Wire nails are plain steel nails sold by weight, from 1 inch to 6 inch. We keep them in bins by length, in mild steel and galvanised.",
    "Carpenters use them for shuttering, framing and packing. Fencers use them to fix wire and mesh to wooden posts. Roofers use the longer sizes for battens.",
    "Pick the length at 2.5 to 3 times the thickness of the piece you are fixing. Thinner nails split less in wood. For roofing sheet, use roofing nails.",
    "Nails are sold by weight. The rate depends on the length, the gauge, the finish and the quantity. Ask us with the length and the kg.",
    [
      ["What is keel (kil) in English?", "A nail. The plain steel kind sold by the kilo is a wire nail."],
      ["What length wire nail for shuttering?", "Usually 2 to 3 inch, depending on the plank thickness."],
      ["Are nails sold by weight?", "Yes, by the kg."],
    ],
    ["nails-guide-wire-nails-roofing-nails-concrete-nails"],
    ["roofing-nail", "binding-wire", "gi-wire", "santing-shikanja"]
  ),
  "roofing-nail": c(
    "Roofing nails have a wide flat head that grips sheet and felt without tearing it. We stock lengths from 1.5 inch to 6 inch, in mild steel and galvanised.",
    "They are used to fix metal and fibre sheet, felt and shingles to wood battens, and for fixing mesh and netting.",
    "Use galvanised nails outdoors so they do not stain or rot out. Choose length to go 25 mm or more into the batten. Tell us the sheet type.",
    "Roofing nails are sold by weight. The rate depends on the length, the finish and the quantity. Ask us with the length and kg.",
    [
      ["Galvanised or plain roofing nails?", "Galvanised for outdoors. Plain nails rust and stain."],
      ["What length for a sheet roof?", "Long enough to go at least 25 mm into the batten."],
    ],
    ["nails-guide-wire-nails-roofing-nails-concrete-nails"],
    ["fasteners-nails", "gi-wire", "pigeon-nets", "binding-wire"]
  ),

  // ---------------------------------------------------------------- Safety nets
  "pigeon-nets": c(
    "Pigeon net is a knotted nylon or HDPE net that closes off a balcony, window or shaft so birds cannot get in. We cut it to size at the counter, in widths of 3 ft to 20 ft.",
    "Apartment owners fit it on balconies, duct shafts, terraces, window cut-outs and open parking. It also keeps birds out of godowns.",
    "Measure the opening and add a little for fixing. Choose the mesh by the bird: small mesh for pigeons and sparrows. Fix it on a frame of GI wire or rope, pulled taut, with no gaps. See the guide for fixing details.",
    "The rate depends on the material, the mesh and thread thickness, and the area. Ask us with the size of the opening.",
    [
      ["What size mesh for pigeons?", "A small mesh that a pigeon cannot push its head through. We will show you the options at the counter."],
      ["How is it fixed?", "On GI wire or rope round the frame, pulled tight, with fixings every 30 cm or so."],
      ["Is fitting included?", "No. We sell the net cut to your length; we do not fit it. Our guide shows how to fix it yourself or what to tell your fitter."],
    ],
    ["pigeon-net-balcony-indore-mesh-size-fixing-guide", "pigeon-spikes-netting-installation-guide"],
    ["pigeon-spikes", "gi-wire", "gi-wire-rope"]
  ),
  "pigeon-spikes": c(
    "Pigeon spikes are rows of pointed spikes that stop birds from landing on a ledge. We stock plastic and stainless steel wire spikes.",
    "They go on window ledges, parapet walls, beams, AC outdoor units and sign boards.",
    "Choose by the ledge width and the exposure. Plastic spikes are cheaper and fine for most ledges. Stainless spikes last longer in sun and rain. Clean the surface before you fix.",
    "The rate depends on the material and the running metres. Ask us with the length.",
    [
      ["Do spikes hurt birds?", "They are blunt-pointed deterrents that stop a bird from landing; they are not meant to injure."],
      ["Spikes or net?", "Spikes for ledges, net for open spaces such as balconies and shafts."],
    ],
    ["pigeon-spikes-netting-installation-guide", "pigeon-net-balcony-indore-mesh-size-fixing-guide"],
    ["pigeon-nets", "gi-wire", "fasteners-nails"]
  ),
  "safety-net": c(
    "Safety net is a heavy-duty nylon or polyethylene net used on construction sites and scaffolding to hold debris and loose material. We supply it in 5 x 10 m nets with a 50 x 50 mm mesh.",
    "Contractors fit it on scaffolding and building edges, around stairwells and over work areas where tools or material can fall.",
    "Tell us the area and how it will be fixed. We do not claim a maker's test certificate for this net, so we do not offer it as personnel fall protection. If your site needs fall-arrest netting, ask your safety officer for the standard and buy a net that carries the maker's test certificate.",
    "The rate depends on the material, the mesh, the strength and the area. Ask us with the dimensions.",
    [
      ["Is safety net the same as pigeon net?", "No. Safety net is a heavy-duty net for sites. Pigeon net is a light net for keeping birds out."],
      ["Is this a fall-arrest net?", "No. We do not claim a maker's test certificate for it, so we sell it for debris containment on scaffolding and sites, not as personnel fall protection."],
      ["Can you supply it to size?", "It comes as 5 x 10 m nets with a 50 x 50 mm mesh. Tell us the dimensions you need and we will confirm what is possible."],
    ],
    ["pigeon-spikes-netting-installation-guide"],
    ["pigeon-nets", "gi-wire-rope", "wire-rope-clamp"]
  ),
};
