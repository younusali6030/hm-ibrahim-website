import test from "node:test";
import assert from "node:assert/strict";
import { captureLanding, classifyChannel, classifySource, keepFirstTouch, readFirstTouch, readLanding } from "../lib/attribution.ts";

const own = "www.hmibrahim.net";

test("search engine referrers are organic, with the engine named", () => {
  assert.equal(classifySource({ search: "", referrerHost: "www.google.com", ownHost: own }), "organic:google");
  assert.equal(classifySource({ search: "", referrerHost: "www.bing.com", ownHost: own }), "organic:bing");
  assert.equal(classifySource({ search: "", referrerHost: "google.co.in", ownHost: own }), "organic:google");
});

test("campaign tags and click ids win over the referrer", () => {
  assert.equal(classifySource({ search: "?utm_source=Insta&utm_medium=bio", referrerHost: "l.instagram.com", ownHost: own }), "utm:insta/bio");
  assert.equal(classifySource({ search: "?gclid=abc", referrerHost: "www.google.com", ownHost: own }), "google-ads");
});

test("no referrer is direct; other sites are referral; own site is internal", () => {
  assert.equal(classifySource({ search: "", referrerHost: "", ownHost: own }), "direct");
  assert.equal(classifySource({ search: "", referrerHost: "dir.indiamart.com", ownHost: own }), "referral:dir.indiamart.com");
  assert.equal(classifySource({ search: "", referrerHost: "hmibrahim.net", ownHost: own }), "internal");
});

test("campaign values are cut to safe characters", () => {
  const s = classifySource({ search: "?utm_source=a%20b<script>&utm_medium=x", referrerHost: "", ownHost: own });
  assert.match(s, /^utm:[a-z0-9._-]+\/x$/);
});

const channel = (search, referrerHost = "") => classifyChannel({ search, referrerHost, ownHost: own });

test("each way in has its channel, and nothing is guessed", () => {
  const cases = {
    google_organic: ["", "www.google.com"],
    google_ads: ["?gclid=x", "www.google.com"],
    google_business_profile: ["?utm_source=google&utm_medium=gbp", ""],
    instagram: ["?utm_source=instagram&utm_medium=bio", ""],
    facebook: ["", "m.facebook.com"],
    whatsapp: ["?utm_source=whatsapp&utm_medium=catalogue", ""],
    other_search: ["", "duckduckgo.com"],
    direct: ["", ""],
    referral: ["", "dir.indiamart.com"],
    campaign: ["?utm_source=qr&utm_medium=print&utm_campaign=shop-board", ""],
    unknown: ["", "hmibrahim.net"],
  };
  for (const [want, [s, r]] of Object.entries(cases)) assert.equal(channel(s, r), want);
  assert.equal(channel("", "l.instagram.com"), "instagram");
  assert.equal(channel("?utm_source=google&utm_medium=cpc"), "google_ads");
  assert.equal(channel("", "big.example.com"), "referral", "ig inside a word is not Instagram");
});

test("a phone number in a tag is not a campaign", () => {
  assert.equal(classifySource({ search: "?utm_source=919826053563", referrerHost: "", ownHost: own }), "direct");
});

test("the visit keeps its source; the first visit is kept only with consent", () => {
  const store = () => {
    const m = new Map();
    return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
  };
  globalThis.localStorage = store();
  globalThis.sessionStorage = store();
  globalThis.window = { localStorage, sessionStorage, location: { search: "?utm_source=instagram&utm_medium=bio&utm_campaign=Diwali", hostname: own } };
  globalThis.document = { referrer: "" };
  captureLanding("/products/gi-wire");
  captureLanding("/contact");
  assert.deepEqual({ ...readLanding(), ts: undefined }, { path: "/products/gi-wire", source: "utm:instagram/bio", channel: "instagram", utmSource: "instagram", utmMedium: "bio", utmCampaign: "diwali", ts: undefined });
  assert.equal(localStorage.getItem("hmFirstTouch"), null);
  localStorage.setItem("hm-consent", "granted");
  keepFirstTouch(1000);
  sessionStorage.setItem("hmLanding", JSON.stringify({ path: "/", source: "direct", channel: "direct" }));
  keepFirstTouch(2000);
  assert.equal(readFirstTouch().channel, "instagram");
  assert.equal(readLanding().channel, "direct");
  keepFirstTouch(1000 + 91 * 86400000);
  assert.equal(readFirstTouch().channel, "direct", "after 90 days the first visit starts again");
  localStorage.setItem("hm-consent", "denied");
  keepFirstTouch();
  assert.equal(localStorage.getItem("hmFirstTouch"), null);
  sessionStorage.setItem("hmLanding", "{broken");
  assert.equal(readLanding(), null);
});
