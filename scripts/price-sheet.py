#!/usr/bin/env python3
"""The owner's price spreadsheet (needs openpyxl).

  price-sheet.py make names.json out.xlsx   build the workbook from content/prices.json
  price-sheet.py read sheet.xlsx out.json   dump a filled workbook for: node scripts/pull-prices.mjs --file out.json

names.json: {"products": [[slug, name, category], ...], "market": {slug: page name}}. How it all fits: docs/price-sheet/README.md
"""
import datetime as dt, json, pathlib, sys
from openpyxl import Workbook, load_workbook
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation

ROOT = pathlib.Path(__file__).resolve().parent.parent
FIXED = {"pigeon-spikes", "sr-hoe-faurdha-with-handle"}
F = "Arial"
# The same limits as lib/prices.ts (tests/prices.test.mjs compares them).
PRODUCT_DAYS = 90
MARKET_DAYS = 45
DUE_DAYS = 14
# These follow the date in the "Indore market rates" tab (MARKET_OF in lib/prices.ts).
MARKET_GOODS = {"tmt-bars", "chain-link-fencing", "ms-perforated-sheet", "gi-perforated-sheet"}
MARKET_STATUS = "Follows the Indore market rates tab"
INK, INPUT = "1D262D", PatternFill("solid", fgColor="FFF6D6")
HEAD, BAND = PatternFill("solid", fgColor=INK), PatternFill("solid", fgColor="E9EEF0")
LINE = Border(bottom=Side(style="thin", color="D5DCE0"))


def head(ws, names, widths):
    for i, (n, w) in enumerate(zip(names, widths), 1):
        c = ws.cell(1, i, n)
        c.font, c.fill = Font(name=F, bold=True, color="FFFFFF", size=11), HEAD
        c.alignment = Alignment(vertical="center", wrap_text=True, horizontal="right" if n in ("Low", "High") else "left")
        ws.column_dimensions[c.column_letter].width = w
    ws.row_dimensions[1].height = 34


def style(ws, r, cols, inputs):
    for i in range(1, cols + 1):
        c = ws.cell(r, i)
        c.font = Font(name=F, size=11, color="0000FF" if i in inputs else "000000")
        c.border, c.alignment = LINE, Alignment(vertical="center", wrap_text=i == 2, indent=1 if i == 5 else 0)
        if i in inputs:
            c.fill = INPUT


def checks(ws, col, last):
    ws.conditional_formatting.add(f"{col}2:{col}{last}", FormulaRule(formula=[f'LEFT({col}2,3)="Fix"'], font=Font(color="B00020", bold=True), fill=PatternFill("solid", bgColor="FFD9D9")))
    ws.conditional_formatting.add(f"{col}2:{col}{last}", FormulaRule(formula=[f'LEFT({col}2,2)="OK"'], font=Font(color="1B7A3D")))


def status(price, day, limit):
    """The Status formula. docs/price-sheet/update-website-button.gs writes the same one into a sheet already in use."""
    return (f'=IF({price}="","No price",IF({day}="","No date: check this price",IF(TODAY()-{day}>{limit},"Too old: not on the website",'
            f'IF(TODAY()-{day}>={limit - DUE_DAYS},"Check again soon","OK until "&TEXT({day}+{limit},"d mmm yyyy")))))')


def make(names_path, out):
    prices = json.loads((ROOT / "content/prices.json").read_text("utf-8"))
    names = json.loads(pathlib.Path(names_path).read_text("utf-8"))
    wb = Workbook()
    ws = wb.active
    ws.title = "Prices"
    head(ws, ["Category", "Product", "Low", "High", "Per", "Price depends on", "Website will show", "Check", "Code", "Start low", "Start high", "Start per", "Checked on", "Status"], [25, 38, 11, 11, 11, 32, 32, 42, 26, 9, 9, 9, 16, 30])
    rows = [(cat, name, slug, i, p) for slug, name, cat in names["products"] for i, p in enumerate(prices["products"][slug])]
    last = len(rows) + 1
    for r, (cat, name, slug, i, p) in enumerate(rows, 2):
        two = len(prices["products"][slug]) > 1
        note = p.get("note", "")
        depends = note.removeprefix("varies by ")
        code = f"{slug}#{i + 1}" if i else slug
        shown = f"{name} ({note})" if two else name
        other = r + (1 if i == 0 else -1)
        steps = [
            (f'AND(C{r}="",D{r}="")', '"OK, no price shown"') if not two else (f'AND(C{r}="",D{r}="",C{other}="")', '"OK, no price shown"'),
            (f"NOT(AND(ISNUMBER(C{r}),ISNUMBER(D{r})))", '"Fix: type a number in both Low and High"'),
            (f"OR(C{r}<=0,C{r}<>INT(C{r}),D{r}<>INT(D{r}))", '"Fix: whole rupees only"'),
            (f"D{r}<C{r}", '"Fix: Low is more than High"'),
        ]
        if two:
            steps.insert(1, (f'(C{r}="")<>(C{other}="")', '"Fix: fill both rows of this product, or empty both"'))
        steps.append((f'E{r}<>L{r}', f'"Fix: keep this one per {p["unit"]}"') if slug in FIXED else (f'ISNA(MATCH(E{r},{{"kg","metre","sq m","piece"}},0))', '"Fix: choose kg, metre, sq m or piece"'))
        steps.append((f"AND(ISNUMBER(J{r}),E{r}=L{r},OR(C{r}>J{r}*4,C{r}<J{r}/4,D{r}>K{r}*4,D{r}<K{r}/4))", '"Fix: very different from before, check the zeros"'))
        check = "=" + "".join(f"IF({a},{b}," for a, b in steps) + '"OK"' + ")" * len(steps)
        site = f'=IF(C{r}="","Contact us for the price","₹"&TEXT(C{r},"#,##0")&IF(C{r}=D{r},"","–"&TEXT(D{r},"#,##0"))&" per "&E{r})'
        for c, v in enumerate([cat, shown, p["low"], p["high"], p["unit"], "" if two else depends[:1].upper() + depends[1:], site, check, code, p["low"], p["high"], p["unit"], dt.date.fromisoformat(p["checked"]) if p.get("checked") and slug not in MARKET_GOODS else None, MARKET_STATUS if slug in MARKET_GOODS else status(f"C{r}", f"M{r}", PRODUCT_DAYS)], 1):
            ws.cell(r, c, v)
        style(ws, r, 14, {3, 4, 5} if slug in MARKET_GOODS else {3, 4, 5, 13})
        ws.cell(r, 13).number_format = "d mmm yyyy"
        for c in (3, 4, 10, 11):
            ws.cell(r, c).number_format = "#,##0"
        if r > 2 and rows[r - 3][0] != cat:
            for c in range(1, 15):
                ws.cell(r, c).border = Border(top=Side(style="medium", color=INK), bottom=Side(style="thin", color="D5DCE0"))
    dv = DataValidation(type="list", formula1='"kg,metre,sq m,piece"', allow_blank=False, showErrorMessage=True, error="Choose kg, metre, sq m or piece")
    ws.add_data_validation(dv)
    dv.add(f"E2:E{last}")
    checks(ws, "H", last)
    ws.freeze_panes = "C2"

    mk = wb.create_sheet("Indore market rates")
    head(mk, ["Page", "What it covers", "Low", "High", "Checked on", "Middle shown", "Check", "Code", "Start low", "Start high", "Status"], [34, 44, 11, 11, 16, 16, 46, 26, 9, 9, 30])
    covers = {"tmt-bars": "Branded Fe 500D TMT bars, per kg", "chain-link-fencing-jaali": "GI chain link jali, per kg", "perforated-sheets": "MS perforated sheet, per kg"}
    mlast = len(prices["market"]) + 1
    for r, (slug, p) in enumerate(prices["market"].items(), 2):
        check = (f'=IF(NOT(AND(ISNUMBER(C{r}),ISNUMBER(D{r}))),"Fix: type a number in both Low and High",IF(OR(C{r}<=0,C{r}<>INT(C{r}),D{r}<>INT(D{r})),"Fix: whole rupees only",'
                 f'IF(D{r}<=C{r},"Fix: High must be more than Low",IF(NOT(ISNUMBER(E{r})),"Fix: type the date you checked",IF(E{r}>TODAY(),"Fix: the date is in the future",'
                 f'IF(OR(C{r}>I{r}*4,C{r}<I{r}/4,D{r}>J{r}*4,D{r}<J{r}/4),"Fix: very different from before, check the zeros","OK"))))))')
        for c, v in enumerate([names["market"][slug], covers[slug], p["low"], p["high"], dt.date.fromisoformat(p["asOf"]), f"=(C{r}+D{r})/2", check, slug, p["low"], p["high"], status(f"C{r}", f"E{r}", MARKET_DAYS)], 1):
            mk.cell(r, c, v)
        style(mk, r, 11, {3, 4, 5})
        mk.cell(r, 1).alignment = Alignment(vertical="center", wrap_text=True)
        mk.cell(r, 5).number_format, mk.cell(r, 6).number_format = "d mmm yyyy", "0.0"
    checks(mk, "G", mlast)
    mk.freeze_panes = "C2"
    for s, cols in ((ws, "IJKL"), (mk, "HIJ")):
        for c in cols:
            s.column_dimensions[c].hidden = True

    how = wb.create_sheet("How to use")
    how.column_dimensions["A"].width, how.column_dimensions["B"].width = 26, 88
    text = [
        ("How to change a price", None),
        ("1", "Open the Prices tab. Change only the yellow boxes: Low, High and Per."),
        ("2", "Look at the Check column. Green OK is good. Red tells you what to fix."),
        ("3", "In the top menu, press Website, then Update website. The new prices show on the site a few minutes later."),
        ("", None),
        ("Example", None),
        ("MS Angles", "Low 54, High 64, Per kg. The website will show: ₹54–64 per kg"),
        ("", None),
        ("Good to know", None),
        ("One fixed price", "Type the same number in Low and High. The site then shows one price, not a range."),
        ("No price", "Empty both Low and High. The site then says: Contact us for the price."),
        ("Indore market rates", "These show on the three Indore rate pages. Change the date too: customers see it."),
        ("Checked on", f"The day you really checked the price. Select the rows, then Website > I checked these prices today. The price then shows with its date and leaves the site {PRODUCT_DAYS} days later unless you check it again."),
        ("Status", "Which prices are fine, which need checking soon, and which have already left the website."),
        ("Do not", "Rename the first two tabs or their headings, delete rows, or unhide and change the hidden columns. The website uses them."),
        ("New product", "It has to be added to the website first. Then it gets a row here."),
        ("If something is wrong", "The website keeps its old prices until the problem is fixed."),
        ("Where these came from", "The prices already on the website, copied on " + dt.date.today().strftime("%-d %b %Y") + "."),
    ]
    for r, (a, b) in enumerate(text, 1):
        ca, cb = how.cell(r, 1, a), how.cell(r, 2, b)
        ca.font, cb.font = Font(name=F, bold=True, size=14 if b is None else 11), Font(name=F, size=11)
        ca.alignment = cb.alignment = Alignment(vertical="top", wrap_text=b is not None, horizontal="left")
    for s in wb:
        s.sheet_view.showGridLines = False
        s.page_setup.orientation, s.page_setup.fitToWidth, s.page_setup.fitToHeight = "landscape", 1, 0
        s.sheet_properties.pageSetUpPr.fitToPage = True
    wb.save(out)
    print(f"{out}: {last - 1} price rows, {mlast - 1} market rows")


def read(src, out):
    wb = load_workbook(src)
    def cells(tab):
        def v(x):
            return (x - dt.datetime(1899, 12, 30)).days if isinstance(x, dt.datetime) else "" if x is None else x
        return [[v(c) for c in row] for row in wb[tab].iter_rows(values_only=True)]
    pathlib.Path(out).write_text(json.dumps({"prices": cells("Prices"), "market": cells("Indore market rates")}, ensure_ascii=False), "utf-8")


{"make": make, "read": read}[sys.argv[1]](*sys.argv[2:4])
