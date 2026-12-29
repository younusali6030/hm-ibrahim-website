// Regression: the media cache rule must not catch page routes that share a folder name (/products, /brands, /blog).
import test from "node:test";
import assert from "node:assert/strict";
import config from "../next.config.mjs";

const allRules = await config.headers();
const rules = allRules.filter((r) => r.headers.some((h) => h.key === "Cache-Control"));
// Next compiles "/dir/:path*.(ext|ext)" to a regex; this mirrors that for the one pattern shape used here.
function toRegex(source) {
  const m = source.match(/^\/([a-z]+)\/:path\*\.\(([^)]+)\)$/);
  assert.ok(m, `unexpected source shape: ${source}`);
  return new RegExp(`^/${m[1]}/.+\\.(${m[2]})$`);
}
const matches = (path) => rules.some((r) => toRegex(r.source).test(path));

test("page routes sharing a media folder name are not long-cached", () => {
  for (const page of ["/products", "/products/", "/products/binding-wire", "/brands", "/brands/cm", "/blog", "/blog/how-to-choose-tmt-bars-indore"]) {
    assert.equal(matches(page), false, page);
  }
});

test("real files in the media folders still get the long cache", () => {
  for (const file of ["/products/v2/ms-flats-1.webp", "/hero/poster.avif", "/reels/nail-reel.mp4", "/blog/some-image.jpg", "/brands/cm.png", "/videos/binding-wire.jpg"]) {
    assert.equal(matches(file), true, file);
  }
});

test("every route gets the security headers", () => {
  // Everything except the calculators for other websites, which have a rule of their own (next test).
  const rule = allRules.find((r) => r.source === "/((?!embed/).*)");
  assert.ok(rule, "catch-all security rule");
  const keys = rule.headers.map((h) => h.key);
  for (const k of ["Content-Security-Policy", "X-Content-Type-Options", "X-Frame-Options", "Referrer-Policy", "Permissions-Policy"]) {
    assert.ok(keys.includes(k), k);
  }
  const csp = rule.headers.find((h) => h.key === "Content-Security-Policy").value;
  assert.match(csp, /object-src 'none'/);
  assert.match(csp, /frame-ancestors 'self'/);
});

test("only the calculators for other websites may be framed, and they stay out of search", () => {
  const embed = allRules.find((r) => r.source === "/embed/:path*").headers;
  const get = (k) => embed.find((h) => h.key === k)?.value;
  assert.match(get("Content-Security-Policy"), /frame-ancestors \*$/);
  assert.match(get("Content-Security-Policy"), /object-src 'none'/);
  assert.equal(get("X-Frame-Options"), undefined);
  assert.equal(get("X-Content-Type-Options"), "nosniff");
  assert.equal(get("X-Robots-Tag"), "noindex, nofollow");
  const open = allRules.filter((r) => r.headers.some((h) => /frame-ancestors \*/.test(h.value)));
  assert.deepEqual(open.map((r) => r.source), ["/embed/:path*"]);
});
