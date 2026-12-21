// Run: npm test. Guards the dated Indore market rates (content/marketRates.ts, decision D-018).
import test from "node:test";
import assert from "node:assert/strict";
import { marketRates, marketRateFaq, formatAsOf, rupees, rateTag, withRate } from "../content/marketRates.ts";
import { indorePageSlugs, getIndorePage } from "../content/indorePages.ts";
import { indorePagesHi } from "../content/hi/indore.ts";

test("every market rate is on a real Indore page, dated, and its midpoint is the middle of its range", () => {
  for (const [slug, r] of Object.entries(marketRates)) {
    assert.ok(indorePageSlugs.includes(slug), `${slug} is not an Indore page`);
    assert.match(r.asOf, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(!Number.isNaN(Date.parse(r.asOf)), `${slug} asOf is not a date`);
    assert.ok(r.low > 0 && r.low < r.high, `${slug} range is not low < high`);
    assert.equal(r.mid, (r.low + r.high) / 2, `${slug} mid must be (low + high) / 2`);
  }
});

test("the rate FAQ says it is a market estimate, in both languages", () => {
  for (const r of Object.values(marketRates)) {
    assert.match(marketRateFaq(r, false).answer, /market estimate, not our quote/);
    assert.match(marketRateFaq(r, true).answer, /बाज़ार का अनुमान है, हमारा कोटेशन नहीं/);
  }
});

test("date and rupee formatting", () => {
  assert.equal(formatAsOf("2026-11-08", false), "8 Nov 2026");
  assert.equal(formatAsOf("2026-11-08", true), "8 नवंबर 2026");
  assert.equal(rupees(58.5), "₹58.5");
  assert.equal(rupees(73), "₹73");
});

test("rate titles: only on rate pages, set in both languages, filled, and short enough to show whole (TASK-035)", () => {
  assert.equal(rateTag({ asOf: "2026-12-02", low: 55, high: 72 }, false), "₹55–72/kg (Dec 2026)");
  assert.equal(rateTag({ asOf: "2026-12-02", low: 55, high: 72 }, true), "₹55–72/kg (दिसंबर 2026)");
  for (const slug of indorePageSlugs) {
    const en = getIndorePage(slug);
    const hi = indorePagesHi[slug];
    const r = marketRates[slug];
    for (const key of ["rateTitle", "rateDescription"]) {
      assert.equal(Boolean(en[key]), Boolean(hi[key]), `${slug} ${key} must be set in EN and HI together`);
      if (en[key]) assert.ok(r, `${slug} has ${key} but no market rate`);
      for (const t of [en[key], hi[key]].filter(Boolean)) assert.ok(t.includes("{rate}"), `${slug} ${key} has no {rate} token`);
    }
    if (r && en.rateTitle) {
      for (const [t, isHi] of [[en.rateTitle, false], [hi.rateTitle, true]]) {
        const title = withRate(t, "", r, isHi);
        assert.ok(!title.includes("{rate}") && title.length <= 60, `${slug} title too long or unfilled: ${title}`);
      }
    }
  }
});
