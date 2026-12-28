import test from "node:test";
import assert from "node:assert/strict";
import { makeReference, readSubmission, referenceTail } from "../lib/quoteLead.ts";
import { safeCell } from "../lib/safeCell.ts";
import { claim, claimOrWait, settle } from "../lib/submissionLock.ts";
import { appendQuoteToSheet, findReference, LEAD_HEADERS, SHEET_HEADERS, SHOP_HEADERS, submissionToRow, writeLead } from "../lib/quote-sheet.ts";

const form = (o) => {
  const f = new FormData();
  for (const [k, v] of Object.entries({ name: "Test Person", phone: "9000000001", ...o })) f.set(k, typeof v === "string" ? v : JSON.stringify(v));
  return f;
};
const chain = { slug: "chain-link-fencing", brandId: "cm", specs: [{ k: "height", en: "6 ft", hi: "6 फीट" }], amount: "500", unit: "ft" };
const gi = { slug: "gi-wire", specs: [{ k: "gauge", en: "?", hi: "?" }] };

/** A worksheet in memory. */
function sheet(headers, rows = []) {
  return {
    rowCount: 1000,
    headerValues: headers,
    rows,
    async loadHeaderRow() {
      if (!this.headerValues.length) throw new Error("No values in the header row - fill the first row");
    },
    async setHeaderRow(h) {
      this.headerValues = h;
    },
    async addRow(r) {
      this.rows.push(r);
    },
    async getRows({ offset, limit }) {
      return this.rows.slice(offset, offset + limit).map((r) => ({ get: (h) => r[h] }));
    },
  };
}

test("a list from the browser is read field by field, in English for the shop", () => {
  const r = readSubmission(form({ list: [chain, gi, { slug: "not-a-product", specs: [] }], items: "also some nails", language: "hi", pin: "452 007", business: "Test Traders", customerType: "dealer", channel: "google_organic", firstChannel: "hacked<script>" }));
  assert.equal(r.fieldErrors, null);
  const s = r.submission;
  assert.match(s.items, /^1\. Chain Link Fencing \(Brand: CM, Height: 6 ft, Required length: 500 feet\)\n2\. GI Wire.*Not sure.*\nalso some nails$/);
  assert.equal(s.quantity, "1. 500 feet");
  assert.equal(s.productSlug, "chain-link-fencing, gi-wire");
  assert.deepEqual([s.pin, s.business, s.customerType, s.language, s.channel, s.firstChannel], ["452007", "Test Traders", "dealer", "Hindi", "google_organic", "unknown"]);
});

test("damaged lists and empty lists never cost the enquiry", () => {
  for (const list of ["{oops", "null", '"x"', "[1,null,{}]"]) assert.match(readSubmission(form({ list })).submission.items, /Call back requested/);
});

test("what the server refuses", () => {
  assert.deepEqual(Object.keys(readSubmission(form({ name: "A", phone: "12", email: "x", pin: "9" })).fieldErrors).sort(), ["email", "name", "phone", "pin"]);
  assert.equal(readSubmission(form({ list: Array.from({ length: 50 }, () => chain) })).submission.items.split("\n").length, 30);
});

test("reference: the day in India and a tail that belongs to the submission", () => {
  const late = new Date("2026-12-28T19:00:00Z"); // 29 Dec, 00:30 in India
  assert.match(makeReference("aaaa-bbbb-cccc", late), /^HM-261229-[2-9A-HJ-NP-Z]{5}$/);
  assert.equal(makeReference("aaaa-bbbb-cccc", late).slice(-5), referenceTail("aaaa-bbbb-cccc"));
  assert.notEqual(referenceTail("aaaa-bbbb-cccc"), referenceTail("aaaa-bbbb-cccd"));
});

test("nothing a visitor types can run as a spreadsheet formula", () => {
  for (const bad of ['=IMPORTXML("http://x","//a")', "+1+1", "-2+3", "@SUM(A1)", "  =1", "\t=1", "'=1", '"=1', "＝1"]) assert.ok(safeCell(bad).startsWith("'"), bad);
  for (const ok of ["Asha", "9826053563", "50 kg", "a=b", ""]) assert.equal(safeCell(ok), ok);
  const { submission } = readSubmission(form({ name: "=HYPERLINK(1)", business: "@x", items: "-1", deliveryLocation: "+cmd" }));
  for (const v of Object.values(submissionToRow(submission, new Date()))) assert.ok(!/^[=+\-@]/.test(v), v);
});

test("same id twice: the second gets the first one's reference; a failed one is free again", async () => {
  assert.deepEqual(await claim("id-one-000000"), { state: "new" });
  assert.deepEqual(await claim("id-one-000000"), { state: "busy" });
  setTimeout(() => settle("id-one-000000", "HM-1"), 30);
  assert.deepEqual(await claimOrWait("id-one-000000", 10, 10), { state: "done", reference: "HM-1" });
  await claim("id-two-000000");
  await settle("id-two-000000", null);
  assert.deepEqual(await claim("id-two-000000"), { state: "new" });
});

test("the sheet as it is today keeps working: no new columns, nothing lost", async () => {
  const old = sheet([...SHEET_HEADERS]);
  const { submission } = readSubmission(form({ list: [chain], pin: "452007", business: "Test Traders" }));
  await writeLead(old, { ...submission, reference: "HM-261228-ABCDE" });
  assert.deepEqual(old.headerValues, [...SHEET_HEADERS]);
  assert.ok(Object.keys(old.rows[0]).every((k) => SHEET_HEADERS.includes(k)));
  assert.match(old.rows[0]["additional notes"], /PIN: 452007\. Business: Test Traders/);
});

test("the extended sheet gets its columns; the shop's own columns are never written", async () => {
  const s = sheet([...SHEET_HEADERS, ...LEAD_HEADERS, ...SHOP_HEADERS]);
  const { submission } = readSubmission(form({ list: [chain], pin: "452007", customerType: "farmer", channel: "instagram" }));
  await writeLead(s, submission);
  const [r] = s.rows;
  assert.deepEqual([r["pin code"], r["channel"], r["status"], r["enquiry method"], r["customer type"], r["additional notes"]], ["452007", "instagram", "New enquiry", "Website", "Farmer", ""]);
  assert.ok(SHOP_HEADERS.every((h) => !(h in r)));
});

test("an empty sheet gets headers; a sheet that cannot be read is an error, never new headers", async () => {
  const empty = sheet([]);
  assert.deepEqual(await appendQuoteToSheet(readSubmission(form({})).submission, async () => empty), { success: true });
  assert.equal(empty.headerValues[0], "date");
  const broken = sheet(["date"]);
  broken.loadHeaderRow = async () => {
    throw new Error("network down");
  };
  assert.equal((await appendQuoteToSheet(readSubmission(form({})).submission, async () => broken)).success, false);
  assert.deepEqual(broken.headerValues, ["date"]);
});

test("a repeated submission is found by its tail", async () => {
  const s = sheet([...SHEET_HEADERS], [{ reference: "HM-261227-QQQQQ" }, { reference: `HM-261228-${referenceTail("my-long-id-123")}` }]);
  assert.equal(await findReference(referenceTail("my-long-id-123"), async () => s), s.rows[1].reference);
  assert.equal(await findReference("ZZZZZ", async () => s), null);
  assert.equal(await findReference("ZZZZZ", async () => null), null);
});
