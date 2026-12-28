// Run: npm test. docs/lead-sheet/leads-setup.gs, run against a small stand-in for Google Sheets. No network, no real data.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { LEAD_HEADERS, SHEET_HEADERS, SHOP_HEADERS, writeLead } from "../lib/quote-sheet.ts";
import { CUSTOMER_TYPES } from "../lib/quoteValidation.ts";
import { CHANNELS } from "../lib/attribution.ts";
import { safeCell } from "../lib/safeCell.ts";

const code = fs.readFileSync(path.join(import.meta.dirname, "..", "docs/lead-sheet/leads-setup.gs"), "utf8");
const plain = (x) => JSON.parse(JSON.stringify(x));

function world(tabs, answer = "YES") {
  const alerts = [];
  const chain = (extra = {}) => new Proxy(extra, { get: (t, k) => (k in t ? t[k] : () => chain(t)) });
  class Sheet {
    constructor(name, grid = [], book) { Object.assign(this, { name, grid, book, maxCols: 26, maxRows: 1000, rules: [], validation: [], filter: null }); }
    getLastColumn() { return Math.max(0, ...this.grid.map((r) => r.length)); }
    getLastRow() { return this.grid.length; }
    getMaxColumns() { return this.maxCols; }
    getMaxRows() { return this.maxRows; }
    insertColumnsAfter(_, n) { this.maxCols += n; }
    getName() { return this.name; }
    setName(n) { this.name = n; return this; }
    copyTo(book) { const s = new Sheet("copy", structuredClone(this.grid), book); book.tabs.push(s); return s; }
    getDataRange() { return this.getRange(1, 1, this.grid.length, this.getLastColumn()); }
    // The real appendRow reads a leading apostrophe as "plain text" and does not keep it.
    appendRow(r) { this.grid.push(r.map((v) => (typeof v === "string" ? v.replace(/^'/, "") : v))); }
    clear() { this.grid = []; }
    setFrozenRows() {} setColumnWidth() {}
    getConditionalFormatRules() { return this.rules; }
    setConditionalFormatRules(r) { this.rules = r; }
    getFilter() { return this.filter; }
    getRange(r, c = 1, h = 1, w = 1) {
      const sheet = this;
      if (typeof r === "number") assert.ok(c >= 1 && c + w - 1 <= this.maxCols && r + h - 1 <= this.maxRows, `range ${r},${c},${h},${w} is inside the sheet`);
      const read = () => Array.from({ length: h }, (_, i) => Array.from({ length: w }, (_, j) => sheet.grid[r - 1 + i]?.[c - 1 + j] ?? ""));
      const range = {
        getValues: read, getDisplayValues: () => read().map((x) => x.map(String)),
        setValues(v) { assert.equal(v.length, h); v.forEach((row, i) => { assert.equal(row.length, w); row.forEach((x, j) => { while (sheet.grid.length < r + i) sheet.grid.push([]); const g = sheet.grid[r - 1 + i]; while (g.length < c + j) g.push(""); g[c - 1 + j] = x; }); }); return range; },
        setValue: (v) => range.setValues([[v]]),
        setDataValidation(v) { sheet.validation.push([c, v]); return range; },
        createFilter() { sheet.filter = range; },
        setFontWeight: () => range, setFontColor: () => range, setBackground: () => range, setNumberFormat: () => range,
      };
      return range;
    }
  }
  const book = {
    tabs: [], getSheets: () => book.tabs, getSheetByName: (n) => book.tabs.find((t) => t.name === n) ?? null, getUrl: () => "practice",
    insertSheet(n, at) { const s = new Sheet(n, [], book); book.tabs.splice(at, 0, s); return s; },
  };
  for (const [n, g] of Object.entries(tabs)) book.tabs.push(new Sheet(n, structuredClone(g), book));
  const made = [];
  const rule = () => { const o = { whenFormulaSatisfied: (f) => ((o.f = f), o), setBackground: () => o, setRanges: () => o, build: () => o, getBooleanCondition: () => ({ getCriteriaValues: () => [o.f] }) }; return o; };
  const ui = { alert: (...a) => { alerts.push(a.join("\n")); return answer; }, Button: { YES: "YES" }, ButtonSet: { YES_NO: 1, OK: 2 }, createMenu: () => chain() };
  const ctx = vm.createContext({
    Date, Math, JSON,
    SpreadsheetApp: {
      getUi: () => ui, getActive: () => book, newConditionalFormatRule: rule,
      newDataValidation: () => { const o = { requireValueInList: (l) => ((o.list = l), o), requireValueInRange: () => o, requireDate: () => o, setAllowInvalid: (b) => ((o.loose = b), o), build: () => o }; return o; },
      create: () => { const w = world({ Sheet1: [] }); made.push(w.book); return w.book; },
    },
    Utilities: { formatDate: (d, tz, f) => { const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(d).map((x) => [x.type, x.value])); return f.replace("yyyy", p.year).replace("MM", p.month).replace("dd", p.day).replace("HH", p.hour).replace("mm", p.minute); } },
    LockService: { getDocumentLock: () => ({ waitLock() {}, releaseLock() {} }) },
  });
  vm.runInContext(code, ctx);
  return { book, ctx, alerts, made };
}
const old = () => [[...SHEET_HEADERS], ["2026-12-01", "10:00", "Test One", "+91 00000 00001", "", "farmer", "wires", "GI wire", "5 kg", "", "", "HM-261201-AAAAA", "Dewas", "", "gi-wire", "/", "direct", ""]];

test("the script and the website use the same headings and lists", () => {
  const { ctx } = world({ L: [] });
  assert.deepEqual(plain(ctx.SHEET_HEADERS), [...SHEET_HEADERS]);
  assert.deepEqual(plain(ctx.LEAD_HEADERS), [...LEAD_HEADERS]);
  assert.deepEqual(plain(ctx.SHOP_HEADERS), [...SHOP_HEADERS]);
  assert.deepEqual(plain(ctx.CHANNELS), [...CHANNELS]);
  assert.deepEqual(plain(ctx.CUSTOMER_TYPES), Object.values(CUSTOMER_TYPES).map((x) => x[0]));
  for (const v of ["=1+1", " +91", "'@x", "plain", "－2"]) assert.equal(ctx.safeCell(v), safeCell(v), v);
});

test("setup keeps every old row, makes a backup, adds columns at the right, and can run twice", () => {
  const w = world({ Enquiries: old() });
  w.ctx.setUpLeads();
  const [first, ...rest] = w.book.tabs;
  assert.equal(first.name, "Enquiries", "the tab the website writes to stays first");
  assert.deepEqual(first.grid[0], [...SHEET_HEADERS, ...LEAD_HEADERS, ...SHOP_HEADERS]);
  assert.deepEqual(first.grid[1], old()[1]);
  const backup = rest.find((t) => t.name.startsWith("Backup"));
  assert.deepEqual(backup.grid, old());
  assert.ok(first.validation.every(([, v]) => v.loose), "no dropdown may refuse an enquiry");
  const before = [structuredClone(first.grid), first.rules.length, w.book.tabs.length];
  w.ctx.setUpLeads();
  assert.deepEqual([first.grid, first.rules.length, w.book.tabs.length], before);
});

test("setup changes nothing in the price sheet, in a strange sheet, or when the answer is no", () => {
  for (const [tabs, answer] of [[{ Prices: old() }, "YES"], [{ L: old(), "Indore market rates": [["Low"]] }, "YES"], [{ L: [["Town", "Rate"], ["Indore", 5]] }, "YES"], [{ L: old() }, "NO"]]) {
    const w = world(tabs, answer);
    w.ctx.setUpLeads();
    assert.deepEqual(Object.fromEntries(w.book.tabs.map((t) => [t.name, t.grid])), tabs);
  }
});

test("the website writes into a sheet that was set up", async () => {
  const w = world({ L: old() });
  w.ctx.setUpLeads();
  const rows = [];
  const headerValues = w.book.tabs[0].grid[0];
  await writeLead({ headerValues, loadHeaderRow: async () => {}, addRow: async (r) => rows.push(r) }, { name: "=Test", phone: "+91 0000000002", email: "", customerType: "dealer", productCategory: "", items: "x", quantity: "", delivery: "", additionalNotes: "", pin: "452007", channel: "google_organic" });
  assert.ok(Object.keys(rows[0]).every((k) => headerValues.includes(k)));
  assert.equal(rows[0].status, "New enquiry");
  assert.equal(rows[0].name, "'=Test");
  assert.ok(SHOP_HEADERS.every((h) => !(h in rows[0])), "the shop's own columns are never written by the website");
});

test("a typed enquiry is checked, warned about when the number is known, and stored as text", () => {
  const w = world({ L: old() });
  w.ctx.setUpLeads();
  const sheet = w.book.tabs[0];
  const now = new Date("2026-12-10T06:00:00Z");
  const add = (f) => plain(w.ctx.addEntry(sheet, f, now));
  const ok = { method: "Phone call", name: "Test Two", phone: "00000 00002", items: "=IMPORTXML(1)", followUp: "2026-12-12", person: "A" };
  assert.equal(add({ ...ok, name: "" }).saved, false);
  assert.equal(add({ ...ok, pin: "12" }).saved, false);
  const again = add({ ...ok, phone: "0000000001" });
  assert.deepEqual([again.saved, again.ask], [false, true]);
  assert.equal(sheet.grid.length, 2);
  assert.equal(add({ ...ok, phone: "0000000001", sure: true }).saved, true);
  assert.match(add(ok).message, /HM-261210-M[2-9A-Z]{5}/);
  const row = Object.fromEntries(sheet.grid[0].map((h, i) => [h, sheet.grid[3][i]]));
  assert.deepEqual([row["enquiry method"], row.channel, row.status, row["phone number"], row["next follow-up"]], ["Phone call", "unknown", "New enquiry", "00000 00002", "2026-12-12"]);
  assert.equal(w.ctx.safeCell("=IMPORTXML(1)"), "'=IMPORTXML(1)");
});

test("follow-ups, duplicates and reports count only what is there", () => {
  const { ctx } = world({ L: [] });
  const L = (o) => ({ date: "2026-12-01", name: "T", "phone number": "", status: "New enquiry", ...o });
  const leads = [
    L({ row: 2, "phone number": "+91 0000000001", "next follow-up": "2026-12-05", product: "gi-wire, barbed-wire", channel: "google_organic" }),
    L({ row: 3, "phone number": "00000-00001", date: "2026-12-20", status: "Order confirmed", "next follow-up": "2026-12-05", "quotation amount": "₹1,000", "order value": 900, salesperson: "A" }),
    L({ row: 4, "phone number": "0000000001", date: "2027-03-20", status: "Lost", "lost reason": "=bad" }),
    L({ row: 5, status: "Invalid or spam", "order value": 99999 }),
  ];
  assert.deepEqual(plain(ctx.dueLeads(leads, "2026-12-05")).map((l) => l.row), [2]);
  assert.deepEqual(plain(ctx.duplicates(leads)).map((p) => p.map((l) => l.row)), [[2, 3]]);
  const r = plain(ctx.buildReports(leads, "2026-12-28"));
  assert.ok(r.every((x) => x.length === 8));
  assert.deepEqual(r.find((x) => x[0] === "Total"), ["Total", 3, 1, 1, 1, "33.3%", 1000, 900]);
  assert.deepEqual(r.find((x) => x[0] === "2026-12").slice(0, 2), ["2026-12", 2]);
  assert.equal(r.find((x) => x[0] === "barbed-wire")[1], 1);
  assert.equal(r.find((x) => x[0] === "'=bad")[1], 1);
  assert.ok(plain(ctx.buildReports([], "2026-12-28")).some((x) => x[0] === "Nothing yet"));
});

test("the practice sheet is a separate file with numbers nobody can be called on", () => {
  const w = world({ L: old() });
  w.ctx.makePractice();
  assert.deepEqual(w.book.tabs.map((t) => t.grid), [old()]);
  const grid = w.made[0].tabs[0].grid;
  assert.equal(grid.length, 25);
  const phone = grid[0].indexOf("phone number");
  assert.ok(grid.slice(1).every((r) => /^0{5} 000\d\d$/.test(r[phone])));
  assert.ok(w.made[0].getSheetByName("Reports").grid.length > 30);
});

test("the entry form escapes names from the Lists tab", () => {
  const { ctx } = world({ L: [] });
  assert.ok(!ctx.entryHtml(['<img src=x onerror="1">']).includes("<img"));
});
