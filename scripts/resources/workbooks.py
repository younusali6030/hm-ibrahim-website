#!/usr/bin/env python3
"""
Builds the two Excel files in public/downloads: the fence material list and the steel and mesh weight sheet.
Each has an English and a Hindi tab with live formulas. The rules are the ones in lib/calculators.ts and lib/weights.ts;
the worked examples below are the guides' own, and the script stops if a formula does not give them.

    python3 scripts/resources/workbooks.py        (needs the xlsxwriter package)
"""
import datetime, math, pathlib, re, sys
import xlsxwriter
from xlsxwriter.utility import xl_cell_to_rowcol

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / "public/downloads"
SITE = (ROOT / "content/site.ts").read_text()
phone = re.search(r'phone: "([^"]+)"', SITE).group(1)
alt = re.search(r'phoneAlt: "([^"]+)"', SITE).group(1)
DAY = datetime.datetime(2026, 12, 28)


class Tab:
    """One sheet. Keeps every value so that a formula's answer can be worked out here and stored with it."""

    def __init__(self, book, name, fonts):
        self.ws = book.add_worksheet(name)
        self.f = fonts
        self.v = {}
        self.ws.hide_gridlines(2)
        self.ws.set_paper(9)
        self.ws.fit_to_pages(1, 0)
        self.ws.set_margins(0.5, 0.5, 0.5, 0.5)

    def put(self, cell, value, style="text"):
        self.v[cell] = value
        self.ws.write(*xl_cell_to_rowcol(cell), value, self.f[style])

    def sum(self, cell, formula, style="out"):
        self.v[cell] = work_out(formula, self.v)
        self.ws.write_formula(*xl_cell_to_rowcol(cell), "=" + formula, self.f[style], self.v[cell])

    def only(self, cell, low, high, message):
        self.ws.data_validation(cell, {"validate": "decimal", "criteria": "between", "minimum": low, "maximum": high, "error_title": "Please check", "error_message": message})


def work_out(formula, cells):
    """The few Excel functions used here, worked out in Python."""
    e = re.sub(r"\$?([A-Z])\$?(\d+):\$?([A-Z])\$?(\d+)", lambda m: "[" + ",".join(f"C('{m[1]}{r}')" for r in range(int(m[2]), int(m[4]) + 1)) + "]", formula)
    e = re.sub(r"(?<!')\$?\b([A-Z])\$?(\d+)\b(?!')", r"C('\1\2')", e)
    e = e.replace("<>", "!=").replace("^", "**")
    e = re.sub(r"(?<![<>!=])=(?!=)", "==", e)
    fn = {
        "C": lambda c: cells.get(c, 0) or 0,
        "IF": lambda c, a, b: a if c else b,
        "OR": lambda *a: any(a), "AND": lambda *a: all(a),
        "ROUNDUP": lambda x, n: math.ceil(round(x * 10**n, 9)) / 10**n,
        "ROUND": lambda x, n: math.floor(x * 10**n + 0.5) / 10**n,
        "SQRT": math.sqrt, "MAX": max, "PI": lambda: math.pi,
        "SUM": lambda x: sum(v for v in x if isinstance(v, (int, float))),
        "IFERROR": lambda a, b: a,
    }
    return eval(e, {"__builtins__": {}}, fn)


def fonts(book):
    base = {"font_name": "Arial", "font_size": 11, "valign": "vcenter"}
    add = lambda **k: book.add_format({**base, **k})
    line = {"border": 1, "border_color": "#C9D0D4"}
    return {
        "title": add(bold=True, font_size=16),
        "text": add(text_wrap=True),
        "plain": add(),
        "small": add(font_size=10, font_color="#46535B", text_wrap=True, valign="top"),
        "head": add(bold=True, bg_color="#10171C", font_color="#FFFFFF", text_wrap=True, **line),
        "label": add(text_wrap=True, **line),
        "in": add(font_color="#0000FF", bg_color="#FFF6CC", num_format="#,##0.##", **line),
        "rate": add(font_color="#0000FF", bg_color="#FFF6CC", num_format='"₹"#,##0.##', **line),
        "out": add(num_format="#,##0", **line),
        "out2": add(num_format="#,##0.00", **line),
        "pct": add(num_format="0.0%", **line),
        "inpct": add(font_color="#0000FF", bg_color="#FFF6CC", num_format="0%", **line),
        "money": add(num_format='"₹"#,##0;;"-"', **line),
        "total": add(bold=True, num_format='"₹"#,##0;;"-"', top=2, bottom=1, left=1, right=1),
        "totall": add(bold=True, top=2, bottom=1, left=1, right=1),
        "link": add(font_color="#0563C1", underline=1),
    }


def near(got, want, what, slack=0.006):
    if abs(got - want) > slack:
        sys.exit(f"{what}: the sheet gives {got}, it should be {want}")


def book(name, title):
    b = xlsxwriter.Workbook(str(OUT / name))
    b.set_properties({"title": title, "author": "HM Ibrahim & Co, Siyaganj, Indore", "company": "HM Ibrahim & Co", "created": DAY, "comments": "https://www.hmibrahim.net/resources"})
    return b


# --------------------------------------------------------------------------------------------- fence material list
def fence_tab(b, f, hi):
    t = lambda en, h: h if hi else en
    s = Tab(b, t("English", "हिंदी"), f)
    s.ws.set_column("A:A", 46); s.ws.set_column("B:B", 14); s.ws.set_column("C:C", 13); s.ws.set_column("D:D", 14); s.ws.set_column("E:E", 16)
    s.put("A1", t("Fence material list", "फेंस के माल की लिस्ट"), "title")
    s.ws.merge_range("A2:E2", t("Fill the yellow cells only. The figures there now are an example: a 100 x 100 m plot with one 4 m gate. Everything else works itself out.",
                              "सिर्फ़ पीले खाने भरिए। अभी उनमें एक उदाहरण लिखा है: 100 x 100 मीटर का प्लॉट, 4 मीटर का एक गेट। बाकी सब अपने आप निकलता है।"), f["text"])
    s.ws.set_row(1, 34)
    s.put("A4", t("Your plot", "आपका प्लॉट"), "head"); s.put("B4", t("Fill in", "भरिए"), "head"); s.put("C4", t("Unit", "इकाई"), "head")
    rows = [
        (t("Length", "लंबाई"), 100, t("metres", "मीटर"), "in"),
        (t("Width", "चौड़ाई"), 100, t("metres", "मीटर"), "in"),
        (t("Full boundary, if you measured it (0 = use length and width)", "पूरी बाउंड्री, अगर नापी है (0 = लंबाई-चौड़ाई से)"), 0, t("metres", "मीटर"), "in"),
        (t("Gate openings, total width", "गेट की कुल चौड़ाई"), 4, t("metres", "मीटर"), "in"),
        (t("Distance between posts", "खंभों की दूरी"), 2.5, t("metres", "मीटर"), "in"),
        (t("Corner and gate posts to add", "कोने और गेट के अतिरिक्त खंभे"), 4, t("posts", "खंभे"), "in"),
        (t("Lines of barbed wire (0 = none)", "कांटेदार तार की लाइनें (0 = नहीं)"), 4, t("lines", "लाइनें"), "in"),
        (t("Weight of the barbed wire, grams a metre", "कांटेदार तार का वज़न, ग्राम प्रति मीटर"), 116, t("grams", "ग्राम"), "in"),
        (t("Weight of one coil", "एक कॉइल का वज़न"), 25, t("kg", "किलो"), "in"),
        (t("Chain link: roll length (0 = no chain link)", "चेन लिंक: रोल की लंबाई (0 = चेन लिंक नहीं)"), 15, t("metres", "मीटर"), "in"),
        (t("Extra for joints and tying", "जोड़ और बँधाई का अतिरिक्त"), 0.05, "", "inpct"),
        (t("Rows of GI tension wire", "जीआई टेंशन तार की कतारें"), 3, t("rows", "कतारें"), "in"),
    ]
    for i, (label, val, unit, st) in enumerate(rows):
        r = 5 + i
        s.put(f"A{r}", label, "label"); s.put(f"B{r}", val, st); s.put(f"C{r}", unit, "label")
        s.only(f"B{r}", 0, 0.5 if st == "inpct" else 100000, t("Type a number, 0 or more.", "0 या उससे बड़ा नंबर लिखिए।"))
    h = 18
    for c, w in zip("ABCDE", [t("What to buy", "क्या खरीदना है"), t("Quantity", "मात्रा"), t("Unit", "इकाई"), t("Your rate", "आपका रेट"), t("Cost", "लागत")]):
        s.put(f"{c}{h}", w, "head")
    items = [
        (t("Fence to cover, without the gates", "ढकने वाली फेंस, गेट छोड़कर"), "MAX(0,IF(B7>0,B7,2*(B5+B6))-B8)", t("metres", "मीटर"), False),
        (t("Posts", "खंभे"), "IF(OR(B19=0,B9=0),0,ROUNDUP(B19/B9,0)+B10)", t("posts", "खंभे"), True),
        (t("Chain link rolls", "चेन लिंक के रोल"), "IF(B14=0,0,ROUNDUP(B19*(1+B15)/B14,0))", t("rolls", "रोल"), True),
        (t("Barbed wire, length", "कांटेदार तार, लंबाई"), "B19*B11*(1+B15)", t("metres", "मीटर"), False),
        (t("Barbed wire, weight, about", "कांटेदार तार, वज़न, लगभग"), "B22*B12/1000", t("kg", "किलो"), True),
        (t("Barbed wire, coils to ask for", "कांटेदार तार, कॉइल"), "IF(B13=0,0,ROUNDUP(B23/B13,0))", t("coils", "कॉइल"), False),
        (t("GI tension wire", "जीआई टेंशन तार"), "B19*B16", t("metres", "मीटर"), True),
    ]
    for i, (label, formula, unit, priced) in enumerate(items):
        r = 19 + i
        s.put(f"A{r}", label, "label"); s.sum(f"B{r}", formula); s.put(f"C{r}", unit, "label")
        if priced:
            s.put(f"D{r}", 0, "rate"); s.sum(f"E{r}", f"B{r}*D{r}", "money")
            s.only(f"D{r}", 0, 1000000, t("Type a rate, 0 or more.", "0 या उससे बड़ा रेट लिखिए।"))
        else:
            s.put(f"D{r}", "", "label"); s.put(f"E{r}", "", "label")
    s.put("A26", t("Total for the items with a rate", "जिनका रेट लिखा, उनका जोड़"), "totall")
    for c in "BCD": s.put(f"{c}26", "", "totall")
    s.sum("E26", "SUM(E19:E25)", "total")
    notes = [
        t("The rate column is for the rate you were quoted, per post, per roll, per kg or per metre as the unit says. We have not filled any rate in.",
          "रेट वाले खाने में वह रेट लिखिए जो आपको मिला है: प्रति खंभा, प्रति रोल, प्रति किलो या प्रति मीटर, जैसा इकाई में लिखा है। हमने कोई रेट नहीं भरा है।"),
        t("Barbed wire weights from IS 278:2009, grams a metre: 2.5 / 2.0 mm (12 x 14 gauge) with a barb every 75 mm is 108 to 125, every 150 mm is 89 to 103. The coil's own weight decides.",
          "IS 278:2009 से कांटेदार तार का वज़न, ग्राम प्रति मीटर: 2.5 / 2.0 mm (12 x 14 गेज) में हर 75 mm पर काँटा हो तो 108 से 125, हर 150 mm पर 89 से 103। असली हिसाब कॉइल के वज़न से होता है।"),
        t("Two gates or an uneven plot need more corner and gate posts. Cement, sand, gates, tying wire, transport and labour are not in the list.",
          "दो गेट या टेढ़े प्लॉट में कोने और गेट के खंभे ज़्यादा लगते हैं। सीमेंट, रेत, गेट, बाँधने का तार, भाड़ा और मज़दूरी इस लिस्ट में नहीं हैं।"),
        t("This is an estimate for buying material, not a structural design and not a quotation.", "यह माल खरीदने का अंदाज़ा है, स्ट्रक्चर का डिज़ाइन या कोटेशन नहीं।"),
    ]
    for i, n in enumerate(notes):
        s.ws.merge_range(f"A{28+i}:E{28+i}", n, f["small"]); s.ws.set_row(27 + i, 44)
    s.put("A33", t(f"HM Ibrahim & Co, 60 Siyaganj Main Road, Indore 452007. {phone}, {alt}", f"एचएम इब्राहिम एंड कंपनी, 60 सियागंज मेन रोड, इंदौर 452007। {phone}, {alt}"), "plain")
    url = "https://www.hmibrahim.net" + ("/hi" if hi else "") + "/blog/how-to-estimate-material-quantity-fencing"
    s.ws.write_url("A34", url, f["link"], t("The guide and the online calculator", "गाइड और ऑनलाइन कैलकुलेटर"))
    s.ws.print_area("A1:E34")
    # The guide's own example: 100 x 100 m, no gate, 2.5 m, 2 lines: 164 posts, 28 rolls (5% extra), 800 m before extra.
    test = {**s.v, "B8": 0, "B11": 2}
    for r, (_, formula, _, _) in enumerate(items): test[f"B{19+r}"] = work_out(formula, test)
    near(test["B20"], 164, "posts"); near(test["B21"], 28, "rolls"); near(test["B22"] / 1.05, 800, "wire")


# --------------------------------------------------------------------------------------------- steel and mesh weight
def weight_tab(b, f, hi):
    t = lambda en, h: h if hi else en
    s = Tab(b, t("English", "हिंदी"), f)
    s.ws.set_column("A:A", 40); s.ws.set_column("B:F", 12.5); s.ws.set_column("G:G", 13); s.ws.set_column("H:I", 12.5)
    s.put("A1", t("Steel and mesh weight sheet", "स्टील और जाली का वज़न"), "title")
    s.ws.merge_range("A2:I2", t("Fill the yellow cells. The sizes there now are examples. Weights are theoretical, at 7,850 kg per cubic metre, before zinc or paint: the weighbridge decides the bill.",
                              "पीले खाने भरिए। अभी उनमें उदाहरण के साइज़ हैं। वज़न हिसाब से निकला है, 7,850 किलो प्रति घन मीटर पर, जिंक या पेंट से पहले: बिल काँटे के वज़न से बनता है।"), f["text"])
    s.ws.set_row(1, 34)
    kg, rate, cost = t("Total kg", "कुल किलो"), t("Your rate, per kg", "आपका रेट, प्रति किलो"), t("Cost", "लागत")
    pcs, lm = t("Pieces", "पीस"), t("Length (m)", "लंबाई (मीटर)")

    def block(r, heads, rows, unit_style="out2"):
        for c, w in zip("ABCDEFGHI", heads): s.put(f"{c}{r}", w, "head")
        s.ws.set_row(r - 1, 34)
        for i, row in enumerate(rows):
            n = r + 1 + i
            s.put(f"A{n}", row[0], "label")
            for c, x in zip("BCDEFGHI", row[1:]):
                if x is None: s.put(f"{c}{n}", "", "label")
                elif isinstance(x, tuple): s.sum(f"{c}{n}", x[0].replace("#", str(n)), x[1])
                elif x == "rate": s.put(f"{c}{n}", 0, "rate")
                else:
                    s.put(f"{c}{n}", x, "in"); s.only(f"{c}{n}", 0, 1000000, t("Type a number, 0 or more.", "0 या उससे बड़ा नंबर लिखिए।"))

    tail = lambda total: [(total, "out2"), "rate", ("G#*H#", "money")]
    block(4, [t("Bars and flats", "बार और पट्टी"), t("Width or diameter (mm)", "चौड़ाई या मोटाई (mm)"), t("Thickness (mm)", "पट्टी की मोटाई (mm)"), lm, pcs, t("kg per metre", "किलो प्रति मीटर"), kg, rate, cost], [
        [t("Round bar or sariya: d² ÷ 162", "गोल बार या सरिया: d² ÷ 162"), 12, None, 12, 10, ("B#^2/162", "out2"), *tail("F#*D#*E#")],
        [t("Wire: d² ÷ 162", "तार: d² ÷ 162"), 2.64, None, 500, 1, ("B#^2/162", "out2"), *tail("F#*D#*E#")],
        [t("Flat (patti): width x thickness x 0.00785", "पट्टी: चौड़ाई x मोटाई x 0.00785"), 25, 5, 6, 10, ("B#*C#*0.00785", "out2"), *tail("F#*D#*E#")],
        [t("Square bar: side² x 0.00785", "चौकोर बार: भुजा² x 0.00785"), 12, None, 6, 10, ("B#^2*0.00785", "out2"), *tail("F#*D#*E#")],
    ])
    block(10, [t("Sheets", "चादर"), t("Width (m)", "चौड़ाई (मीटर)"), lm, t("Thickness (mm)", "मोटाई (mm)"), pcs, t("kg per sq m", "किलो प्रति वर्ग मीटर"), kg, rate, cost], [
        [t("MS sheet: thickness x 7.85", "एमएस चादर: मोटाई x 7.85"), 1.22, 2.44, 1, 1, ("D#*7.85", "out2"), *tail("F#*B#*C#*E#")],
    ])
    block(13, [t("Weldmesh", "वेल्डमेश"), t("Clear opening (mm)", "खुला खाना (mm)"), t("Wire (mm)", "तार (mm)"), t("Width (m)", "चौड़ाई (मीटर)"), lm, t("kg per sq m", "किलो प्रति वर्ग मीटर"), kg, rate, cost], [
        [t("Square opening, one sheet or roll", "चौकोर खाना, एक शीट या रोल"), 50, 3, 1.22, 2.44, ("IF(B#+C#=0,0,2*C#^2/162*1000/(B#+C#))", "out2"), *tail("F#*D#*E#")],
    ])
    block(16, [t("Chain link", "चेन लिंक"), t("Mesh (mm)", "खाना (mm)"), t("Wire (mm)", "तार (mm)"), t("Height (m)", "ऊँचाई (मीटर)"), lm, t("kg per sq m", "किलो प्रति वर्ग मीटर"), kg, rate, cost], [
        [t("With 5% for bends and edges", "मोड़ और किनारों का 5% जोड़कर"), 50, 3, 1.524, 15, ("IF(B#=0,0,2*C#^2/162*1000/B#*1.05)", "out2"), *tail("F#*D#*E#")],
    ])
    block(19, [t("Perforated sheet, round holes", "छेद वाली शीट, गोल छेद"), t("Hole (mm)", "छेद (mm)"), t("Pitch (mm)", "पिच (mm)"), t("Thickness (mm)", "मोटाई (mm)"), t("Area (sq m)", "एरिया (वर्ग मीटर)"), t("Open area", "खुला हिस्सा"), kg, rate, cost], [
        [t("Staggered rows, 60 degrees", "तिरछी कतारें, 60 डिग्री"), 5, 8, 1, 2.97, ("IF(C#<=B#,0,PI()/(2*SQRT(3))*(B#/C#)^2)", "pct"), *tail("D#*7.85*E#*(1-F#)")],
        [t("Straight rows, 90 degrees", "सीधी कतारें, 90 डिग्री"), 10, 15, 1, 2.97, ("IF(C#<=B#,0,PI()/4*(B#/C#)^2)", "pct"), *tail("D#*7.85*E#*(1-F#)")],
    ])
    block(23, [t("Expanded metal, raised", "एक्सपैंडेड मेटल, उभरी हुई"), t("Strand width (mm)", "पट्टी की चौड़ाई (mm)"), t("Thickness (mm)", "मोटाई (mm)"), t("SWD, short way (mm)", "SWD, छोटी तरफ़ (mm)"), t("Area (sq m)", "एरिया (वर्ग मीटर)"), t("kg per sq m", "किलो प्रति वर्ग मीटर"), kg, rate, cost], [
        [t("Thickness x 7.85 x 2 x strand ÷ SWD", "मोटाई x 7.85 x 2 x पट्टी ÷ SWD"), 2, 1, 20, 2.88, ("IF(D#<=2*B#,0,C#*7.85*2*B#/D#)", "out2"), *tail("F#*E#")],
    ])
    s.put("A26", t("Total for the items with a rate", "जिनका रेट लिखा, उनका जोड़"), "totall")
    for c in "BCDEFGH": s.put(f"{c}26", "", "totall")
    s.sum("I26", "SUM(I5:I24)", "total")
    s.ws.merge_range("A28:I28", t("Angles and channels are not here: their weight comes from the IS 808:1989 table, not from a formula. Use the steel calculator on our site for those. An estimate for buying material, not a structural design and not a quotation. We have not filled any rate in.",
                                "एंगल और चैनल यहाँ नहीं हैं: उनका वज़न फ़ॉर्मूले से नहीं, IS 808:1989 की टेबल से आता है। उनके लिए हमारी साइट का स्टील कैलकुलेटर लीजिए। यह माल खरीदने का अंदाज़ा है, स्ट्रक्चर का डिज़ाइन या कोटेशन नहीं। हमने कोई रेट नहीं भरा है।"), f["small"])
    s.ws.set_row(27, 44)
    s.put("A29", t(f"HM Ibrahim & Co, 60 Siyaganj Main Road, Indore 452007. {phone}, {alt}", f"एचएम इब्राहिम एंड कंपनी, 60 सियागंज मेन रोड, इंदौर 452007। {phone}, {alt}"), "plain")
    s.ws.write_url("A30", "https://www.hmibrahim.net" + ("/hi" if hi else "") + "/calculators", f["link"], t("All calculators and formulas", "सारे कैलकुलेटर और फ़ॉर्मूले"))
    s.ws.set_landscape(); s.ws.print_area("A1:I30")
    # Known answers, as printed in the guides.
    near(s.v["F5"], 0.889, "12 mm bar"); near(s.v["F6"], 0.043, "12 SWG wire"); near(s.v["F7"], 0.981, "25 x 5 flat")
    near(s.v["F14"], 2.10, "50 x 50 x 3 weldmesh"); near(s.v["F17"], 2.33, "2 inch, 3 mm chain link")
    near(s.v["F20"], 0.354, "5 at 8 staggered"); near(s.v["F21"], 0.349, "10 at 15 straight"); near(s.v["F24"], 1.57, "expanded")


OUT.mkdir(parents=True, exist_ok=True)
for name, title, tab in (("fence-material-list.xlsx", "Fence material list", fence_tab), ("steel-mesh-weight-sheet.xlsx", "Steel and mesh weight sheet", weight_tab)):
    b = book(name, title)
    f = fonts(b)
    for hi in (False, True): tab(b, f, hi)
    b.close()
    print(name, (OUT / name).stat().st_size, "bytes")
