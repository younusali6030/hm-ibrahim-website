// Run: npm test. Guards the dated Indore market rates (content/marketRates.ts, decision D-018, TASK-045).
import test from "node:test";
import assert from "node:assert/strict";
import prices from "../content/prices.json" with { type: "json" };
import { datedRate, marketRateFaq, marketRateNow, marketWords, rateTag, rupeeRange, rupees, withRate } from "../content/marketRates.ts";
import { formatDay } from "../lib/prices.ts";
import { indorePageSlugs, getIndorePage } from "../content/indorePages.ts";
import { indorePagesHi } from "../content/hi/indore.ts";

const DAY = 86400000;
/** Noon in India, n days after the rate of a page was checked. */
const daysAfter = (slug, n) => Date.parse(prices.market[slug].asOf) + n * DAY + 6.5 * 3600 * 1000;
const slugs = Object.keys(marketWords);

test("every market rate is on a real Indore page, dated, and has its words", () => {
  assert.deepEqual([...slugs].sort(), Object.keys(prices.market).sort());
  for (const slug of slugs) {
    assert.ok(indorePageSlugs.includes(slug), `${slug} is not an Indore page`);
    const r = marketRateNow(slug, daysAfter(slug, 0));
    assert.ok(r.low > 0 && r.low < r.high, `${slug} range is not low < high`);
    assert.equal(r.mid, (r.low + r.high) / 2);
  }
  assert.equal(marketRateNow("wire-mesh"), null);
});

test("a figure is always dated and called a market estimate; without one the page still says how to get a rate", () => {
  for (const slug of slugs)
    for (const hi of [false, true]) {
      for (const days of [0, 7, 8, 45]) {
        const r = marketRateNow(slug, daysAfter(slug, days));
        const { question, answer } = marketRateFaq(slug, r, hi);
        assert.ok(answer.includes(rupeeRange(r)) && answer.includes(formatDay(r.asOf, hi)), `${slug} ${days}`);
        assert.match(answer, hi ? /बाज़ार का अनुमान है, हमारा कोटेशन नहीं/ : /market estimate, not our quote/);
        assert.match(answer, hi ? /जीएसटी और भाड़ा/ : /GST and freight/);
        assert.equal(/today|आज/.test(question), days > 7, `${slug} ${days}: ${question}`);
        // "Today" never stands in the same sentence as a figure.
        for (const s of `${answer} ${datedRate(slug, r, hi)}`.split(/(?<=[.।]) /)) assert.ok(!(/today|आज/i.test(s) && s.includes("₹")), s);
      }
      const gone = marketRateNow(slug, daysAfter(slug, 46));
      assert.equal(gone, null);
      const { answer } = marketRateFaq(slug, gone, hi);
      assert.doesNotMatch(answer, /₹|\d{4}/);
      assert.match(answer, hi ? /पिन कोड/ : /PIN code/);
    }
});

test("date and rupee formatting", () => {
  assert.equal(formatDay("2026-11-08", false), "8 Nov 2026");
  assert.equal(formatDay("2026-11-08", true), "8 नवंबर 2026");
  assert.equal(rupees(58.5), "₹58.5");
  assert.equal(rupees(73), "₹73");
  assert.equal(rateTag({ asOf: "2026-12-02", low: 55, high: 72 }, false), "₹55–72/kg (2 Dec 2026)");
  assert.equal(rateTag({ asOf: "2026-12-02", low: 55, high: 72 }, true), "₹55–72/kg (2 दिसंबर 2026)");
});

test("titles carry a rate for a week after the check, then the evergreen words take over in both languages", () => {
  for (const slug of indorePageSlugs) {
    const pages = [[getIndorePage(slug), false], [indorePagesHi[slug], true]];
    for (const [page, hi] of pages) {
      // Nothing written by hand may claim a rate for a day or a month.
      for (const key of ["title", "description", "h1", "rateTitle", "rateDescription"]) assert.doesNotMatch(page[key] ?? "", /today|this month|आज(?! का (?:रेट|भाव) (?:साइज़ बताकर )?पूछ)|इस महीने|₹/i, `${slug} ${key}`);
      for (const [key, fallback] of [["rateTitle", "title"], ["rateDescription", "description"]]) {
        assert.equal(Boolean(pages[0][0][key]), Boolean(pages[1][0][key]), `${slug} ${key} must be set in EN and HI together`);
        if (!page[key]) continue;
        assert.ok(slugs.includes(slug), `${slug} has ${key} but no market rate`);
        assert.ok(page[key].includes("{rate}"), `${slug} ${key} has no {rate} token`);
        const at = (days) => withRate(page[key], page[fallback], marketRateNow(slug, daysAfter(slug, days)), hi);
        assert.match(at(7), /₹\d+–\d+\/kg \(\d+ \S+ \d{4}\)/);
        assert.equal(at(8), page[fallback], "an earlier check never stands in a title or description");
        assert.equal(at(46), page[fallback]);
        if (key === "rateTitle") assert.ok(at(0).length <= 62, `${slug}: ${at(0)}`);
      }
    }
  }
});
