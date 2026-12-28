// Run: npm test. What may be sent to Google Analytics, when, and how often (lib/analytics.ts, TASK-046).
import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as a from "../lib/analytics.ts";

const store = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, String(v)), removeItem: (k) => void m.delete(k) };
};
let sent;
const visit = (href) => {
  const u = new URL(href);
  globalThis.window = { location: { href, hostname: u.hostname, pathname: u.pathname, search: u.search }, gtag: (...x) => sent.push(x) };
};
const events = () => sent.filter((x) => x[0] === "event").map((x) => [x[1], x[2]]);
let clock = Date.now();
beforeEach(() => {
  process.env.NEXT_PUBLIC_GA_ID = "G-TEST";
  sent = [];
  clock += 60_000;
  Date.now = () => clock;
  globalThis.localStorage = store();
  globalThis.sessionStorage = store();
  visit("https://www.hmibrahim.net/hi/products/gi-wire");
});

test("the live host is the one in lib/site.ts", () => {
  assert.match(fs.readFileSync(new URL("../lib/site.ts", import.meta.url), "utf8"), new RegExp(`PRODUCTION_URL = "https://www\\.${a.LIVE_HOST}"`));
});

test("an event carries the language and the kind of page", () => {
  a.trackEvent("quote_view", { source: "drawer" });
  assert.deepEqual(events(), [["quote_view", { language: "hi", page_type: "product", source: "drawer" }]]);
});

test("preview, local and unset copies stay silent; debug mode marks its events", () => {
  for (const host of ["http://localhost:3000/", "https://hm-website-git-x.vercel.app/", "https://hmibrahim.net.evil.test/"]) {
    visit(host);
    a.trackWhatsAppClick("x");
    a.trackPageView("/");
  }
  assert.equal(sent.length, 0);
  localStorage.setItem("hm-analytics-debug", "1");
  const quiet = console.debug;
  console.debug = () => {};
  a.trackWhatsAppClick("x");
  console.debug = quiet;
  assert.equal(events()[0][1].debug_mode, true);
  assert.equal(events()[0][1].traffic_type, "internal");
  visit("https://www.hmibrahim.net/");
  localStorage.removeItem("hm-analytics-debug");
  delete process.env.NEXT_PUBLIC_GA_ID;
  sent = [];
  a.trackCallClick("x");
  assert.equal(sent.length, 0);
});

test("nothing personal passes, whatever the caller hands over", () => {
  a.trackEvent("generate_lead", {
    name: "Ramesh", phone: "9826053563", message: "Hello", address: "Dewas", search_term: "jali", reference: "HM-261228-ABCDE",
    source: "a@b.co", item_id: "98260 53563", item_name: "+91-98260-53563", campaign: "diwali", item_count: 3, spec_value: "50 x 50 mm", landing_page: "/products/gi-wire",
  });
  assert.deepEqual(events()[0][1], { language: "hi", page_type: "product", campaign: "diwali", item_count: 3, spec_value: "50 x 50 mm", landing_page: "/products/gi-wire" });
});

test("the reported address keeps campaign tags and drops the rest", () => {
  assert.equal(a.safeLocation("https://www.hmibrahim.net/contact?utm_source=ig&q=jali#product=x&location=Dewas"), "https://www.hmibrahim.net/contact?utm_source=ig");
  assert.equal(a.safeLocation("https://www.hmibrahim.net/?utm_campaign=9826053563&gclid=ab1"), "https://www.hmibrahim.net/?gclid=ab1");
  visit("https://www.hmibrahim.net/contact#location=Dewas");
  a.trackPageView("/contact");
  assert.deepEqual(sent[0], ["set", { page_location: "https://www.hmibrahim.net/contact" }]);
  assert.equal(events()[0][1].page_location, "https://www.hmibrahim.net/contact");
});

test("one tap is one event; two different choices are two", () => {
  a.trackWhatsAppClick("product_gi-wire");
  a.trackWhatsAppClick("mobile_sticky");
  a.trackEvent("specification_select", { spec_name: "gauge", spec_value: "8 SWG" });
  a.trackEvent("specification_select", { spec_name: "gauge", spec_value: "10 SWG" });
  a.trackEvent("specification_select", { spec_name: "gauge", spec_value: "10 SWG" });
  assert.deepEqual(events().map((e) => e[0]), ["click_whatsapp", "specification_select", "specification_select"]);
  clock += 700;
  a.trackWhatsAppClick("product_gi-wire");
  assert.equal(events().length, 4);
});

test("once per page, and again on the next page", () => {
  a.trackOnce("depth-50", "scroll_depth", { percent: 50 });
  clock += 5000;
  a.trackOnce("depth-50", "scroll_depth", { percent: 50 });
  assert.equal(events().length, 1);
  a.trackPageView("/products");
  a.trackOnce("depth-50", "scroll_depth", { percent: 50 });
  assert.equal(events().filter((e) => e[0] === "scroll_depth").length, 2);
});

test("one saved enquiry is one lead, also after a retry or a reload", () => {
  a.trackLead("quote", "quote_form", "HM-261228-ABCDE", { landing: "/", channel: "google_organic", itemCount: 2 });
  clock += 5000;
  a.trackLead("quote", "quote_form", "HM-261228-ABCDE", { landing: "/" });
  assert.deepEqual(events().map((e) => e[0]), ["generate_lead", "quote_request"]);
  assert.equal(events()[0][1].lead_type, "quote");
  assert.ok(!JSON.stringify(sent).includes("ABCDE"), "the reference is not sent");
  a.trackLead("call_back", "quote_form", "HM-261228-FGHJK");
  assert.deepEqual(events().slice(2).map((e) => e[0]), ["generate_lead", "contact_submit"]);
});

test("a broken or blocked script is never felt", () => {
  globalThis.window.gtag = () => {
    throw new Error("blocked");
  };
  a.trackWhatsAppClick("x");
  a.trackLead("quote", "x", "r");
  delete globalThis.window.gtag;
  a.trackCallClick("x");
  globalThis.localStorage = { getItem: () => { throw new Error("denied"); } };
  a.trackEvent("quote_view");
});

test("page kinds and quantity ranges", () => {
  const kinds = { "/": "home", "/hi": "home", "/products": "product_list", "/hi/products/x": "product", "/categories/nails": "category", "/blog/x": "guide", "/contact": "quote", "/contact/success": "quote_success", "/indore/rate-list": "rate_list", "/indore/tmt-bars": "local", "/about": "about" };
  for (const [path, kind] of Object.entries(kinds)) assert.equal(a.pageType(path), kind, path);
  assert.deepEqual(["", "0", "1", "10", "11", "1,200", "9000"].map(a.quantityRange), [undefined, undefined, "1 to 10", "1 to 10", "11 to 50", "1001 to 5000", "over 5000"]);
  a.trackEvent("quote_add_item", { quantity_range: a.quantityRange("1200") });
  assert.equal(events()[0][1].quantity_range, "1001 to 5000");
});
