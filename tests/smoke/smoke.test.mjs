/**
 * Browser smoke journeys. Not part of `npm test` (needs a running server and Chrome).
 *   npm run build && npx next start -p 3000 &   then   npm run test:smoke
 * Target another server with SMOKE_BASE_URL. Nothing here submits a real lead: the form test sends an invalid
 * phone number, which the server action rejects before saving or emailing anything.
 */
import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const BASE = (process.env.SMOKE_BASE_URL || "http://localhost:3000").replace(/\/$/, "");
let browser;

before(async () => {
  browser = await chromium.launch({ channel: "chrome" });
});
after(async () => {
  await browser?.close();
});

async function page(width = 1440, height = 900) {
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: width < 768 });
  const p = await ctx.newPage();
  p.setDefaultTimeout(15000);
  return { p, close: () => ctx.close() };
}

/** The site's security policy blocks waitForFunction, so read the field until it shows the words. */
async function fieldShows(p, selector, words) {
  for (let i = 0; i < 50; i++) {
    if ((await p.locator(selector).inputValue()) === words) return;
    await p.waitForTimeout(100);
  }
  assert.fail(`${selector} never showed "${words}"`);
}

test("home: one H1 and the quote CTA leads to /contact", async () => {
  const { p, close } = await page();
  try {
    await p.goto(BASE + "/", { waitUntil: "load" });
    assert.equal(await p.locator("h1").count(), 1);
    await p.getByRole("link", { name: "Get a quote" }).first().click();
    await p.waitForURL(/\/contact/);
    assert.ok(await p.locator('textarea[name="items"]').isVisible());
  } finally {
    await close();
  }
});

test("product page: quote link carries the product to the form", async () => {
  const { p, close } = await page();
  try {
    await p.goto(BASE + "/products/binding-wire", { waitUntil: "load" });
    const href = await p.locator('a[href*="/contact#product=binding-wire"]').first().getAttribute("href");
    // Tapped on the page, opened as a fresh address, and in the old "?" form people may have saved.
    for (const open of [
      () => p.locator(`main a[href="${href}"]`).last().click(),
      () => p.goto("about:blank").then(() => p.goto(BASE + href, { waitUntil: "load" })),
      () => p.goto(BASE + href.replace("#", "?"), { waitUntil: "load" }),
    ]) {
      await open();
      await p.waitForURL(/\/contact$/); // the product has become a line of the quotation list
      const lines = p.locator(".q-form .ql-list li");
      await lines.first().waitFor();
      assert.equal(await lines.count(), 1, "one product, however often its link is opened");
      assert.match((await lines.first().innerText()).toLowerCase(), /binding wire/);
      assert.equal(await p.evaluate(() => window.scrollY), 0, "the form page opens at the top");
    }
  } finally {
    await close();
  }
});

test("product list: a search survives a reload and the language switch without a page of its own", async () => {
  const { p, close } = await page();
  try {
    await p.goto(BASE + "/products?q=sabbal", { waitUntil: "load" });
    await p.waitForURL(/\/products#q=sabbal$/);
    await fieldShows(p, "#product-search", "sabbal");
    await p.locator("#product-search").fill("kala taar");
    await p.waitForURL(/\/products#q=kala\+taar$/);
    await p.reload({ waitUntil: "load" });
    await fieldShows(p, "#product-search", "kala taar");
    await p.locator('header a[href="/hi/products"]').first().click();
    await p.waitForURL(/\/hi\/products#q=kala\+taar$/);
    await fieldShows(p, "#product-search", "kala taar");
  } finally {
    await close();
  }
});

test("quote form: invalid phone shows an error and does not reach the success page", async () => {
  const { p, close } = await page(390, 844);
  try {
    await p.goto(BASE + "/contact", { waitUntil: "load" });
    await p.locator('input[name="name"]').fill("Smoke Test");
    await p.locator('input[name="phone"]').fill("123");
    await p.getByRole("button", { name: /get my quote/i }).click();
    await p.waitForTimeout(2500);
    assert.ok(!/\/contact\/success/.test(p.url()), "must stay on the form");
    assert.ok(await p.locator('[aria-invalid="true"], [role="alert"]').first().isVisible());
  } finally {
    await close();
  }
});

test("language switch keeps the page: /products -> /hi/products with lang=hi-IN", async () => {
  const { p, close } = await page();
  try {
    await p.goto(BASE + "/products", { waitUntil: "load" });
    await p.locator('header a[href="/hi/products"]').first().click();
    await p.waitForURL(/\/hi\/products/);
    assert.equal(await p.locator("html").getAttribute("lang"), "hi-IN");
  } finally {
    await close();
  }
});

test("mobile menu opens and lists the main sections", async () => {
  const { p, close } = await page(390, 844);
  try {
    await p.goto(BASE + "/", { waitUntil: "load" });
    await p.getByRole("button", { name: "Open menu" }).click();
    for (const name of ["Products", "Brands", "Indore", "Blog"]) {
      assert.ok(await p.getByRole("link", { name, exact: true }).first().isVisible(), name);
    }
  } finally {
    await close();
  }
});

test("unknown URL returns a real 404", async () => {
  const { p, close } = await page();
  try {
    const res = await p.goto(BASE + "/this-page-does-not-exist", { waitUntil: "load" });
    assert.equal(res.status(), 404);
  } finally {
    await close();
  }
});

test("no horizontal overflow on key pages at 360 px", async () => {
  const { p, close } = await page(360, 800);
  try {
    for (const path of ["/", "/products", "/products/binding-wire", "/contact", "/indore"]) {
      await p.goto(BASE + path, { waitUntil: "load" });
      const o = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert.ok(o <= 0, `${path} overflows by ${o}px`);
    }
  } finally {
    await close();
  }
});

test("the main photo loads first, and no thumbnail fetches a full-size video cover", async () => {
  const { p, close } = await page(390, 844);
  const covers = [];
  p.on("request", (r) => /^\/reels\/.+\.jpg$/.test(new URL(r.url()).pathname) && covers.push(r.url()));
  try {
    for (const path of ["/", "/products/chain-link-fencing", "/hi/indore/tmt-bars"]) {
      await p.goto(BASE + path, { waitUntil: "load" });
      const main = p.locator('main img[fetchpriority="high"]');
      assert.equal(await main.count(), 1, `${path}: one main photo`);
      assert.ok((await main.boundingBox()).y < 844, `${path}: it is on the first screen`);
    }
    assert.deepEqual(covers, []);
  } finally {
    await close();
  }
});

test("photos load: none is refused, missing or replaced by the placeholder", async () => {
  const bad = [];
  await Promise.all(
    ["/", "/products", "/products/gi-wire", "/indore/wire-mesh", "/brands", "/blog"].map(async (path) => {
      const { p, close } = await page(390, 844);
      p.on("response", (r) => r.request().resourceType() === "image" && r.status() >= 400 && bad.push(`${r.status()} ${r.url()}`));
      try {
        await p.goto(BASE + path, { waitUntil: "load" });
        const height = await p.evaluate(() => document.body.scrollHeight);
        for (let y = 0; y < height; y += 1600) await p.evaluate((to) => window.scrollTo(0, to), y);
        await p.waitForTimeout(1000);
        if (await p.locator('main img[src*="placeholder"]').count()) bad.push(`${path}: a placeholder instead of a photo`);
      } finally {
        await close();
      }
    }),
  );
  assert.deepEqual(bad, []);
});
