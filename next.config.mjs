/** @type {import('next').NextConfig} */
const isDev = process.env.NODE_ENV !== "production";

// Content-Security-Policy. Next.js inlines its bootstrap and the JSON-LD blocks, so scripts and styles keep
// 'unsafe-inline' (no nonce pipeline); the policy still stops framing, plugins, base-tag and form hijacking, and
// limits where scripts, XHR, frames and images may load from. Third parties actually used: Google Tag Manager /
// GA4 and the Google Maps embed. Dev needs 'unsafe-eval' for React refresh.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://www.googletagmanager.com https://*.google-analytics.com https://*.googletagmanager.com",
  "media-src 'self' blob: data:",
  "font-src 'self' data:",
  "connect-src 'self' https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://stats.g.doubleclick.net",
  "frame-src https://www.google.com https://maps.google.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // The site uses none of these; the map iframe asks for no sensors.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self), payment=(), usb=(), interest-cohort=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

// Calculators for other websites (app/embed) may be framed anywhere. Everything else keeps both framing rules above.
const embedHeaders = securityHeaders
  .filter((h) => h.key !== "X-Frame-Options")
  .map((h) => (h.key === "Content-Security-Policy" ? { ...h, value: csp.replace("frame-ancestors 'self'", "frame-ancestors *") } : h))
  .concat({ key: "X-Robots-Tag", value: "noindex, nofollow" });

// A downloaded file is a copy of a page; this names the page for search engines.
const site = "https://www.hmibrahim.net";
const sameAs = (file, page) =>
  [["en", ""], ["hi", "/hi"]].map(([lang, at]) => ({
    source: `/downloads/${file}-${lang}.pdf`,
    headers: [{ key: "Link", value: `<${site}${at}${page}>; rel="canonical"` }],
  }));

const nextConfig = {
  // Lets a verification build run beside a dev server without sharing .next.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // The guides are Markdown files read while a page is rendered: every page that is rebuilt on the server needs them.
  outputFileTracingIncludes: { '/**': ['./content/blog/posts/*.md', './content/blog/posts-hi/*.md'] },
  images: {
    // The site makes its own picture sizes, one file for each width below (scripts/build-images.mjs).
    loader: 'custom',
    loaderFile: './lib/imageLoader.ts',
    deviceSizes: [640, 828, 1200, 1920],
    imageSizes: [128, 256, 384],
  },
  experimental: {
    optimizePackageImports: ['lucide-react'],
    // The quote form accepts one photo or PDF of up to 3 MB; the default 1 MB would reject it before the action runs.
    serverActions: { bodySizeLimit: '4mb' },
  },
  async headers() {
    // Long cache for files in the media folders ONLY. Four of these folder names are also page routes
    // (/products, /products/[slug], /brands, /blog), and a bare "/products/:path*" rule also matched the HTML pages,
    // so browsers and the CDN kept stale pages for 7 days (+30 days stale-while-revalidate). Match by file extension.
    const media = "public, max-age=604800, stale-while-revalidate=2592000";
    const ext = "(jpg|jpeg|png|webp|avif|gif|svg|mp4|webm|vtt)";
    const mediaRules = ["img", "hero", "reels", "stock", "videos", "blog", "products", "brands", "diagrams"].map((dir) => ({
      source: `/${dir}/:path*.${ext}`,
      headers: [{ key: "Cache-Control", value: media }],
    }));
    return [
      { source: "/((?!embed/).*)", headers: securityHeaders },
      { source: "/embed/:path*", headers: embedHeaders },
      { source: "/downloads/:path*.(pdf|xlsx)", headers: [{ key: "Cache-Control", value: "public, max-age=86400" }] },
      ...sameAs("fence-plan", "/blog/farm-fencing-madhya-pradesh-posts-wire-angle-plan"),
      ...sameAs("steel-wire-mesh-tables", "/calculators"),
      ...sameAs("company-fact-sheet", "/press"),
      ...mediaRules,
    ];
  },
  async redirects() {
    return [
      // Old misspelt brand URL.
      { source: '/brands/boarder', destination: '/brands/border', permanent: true },
      { source: '/categories/iron-steel', destination: '/categories/structural-items', permanent: true },
      // Small categories folded into bigger ones.
      { source: '/categories/frp-bars', destination: '/categories/structural-items', permanent: true },
      { source: '/categories/fibermesh', destination: '/categories/structural-items', permanent: true },
      { source: '/categories/chicken-mesh', destination: '/categories/wiremesh', permanent: true },
      { source: '/categories/plastic-hexa', destination: '/categories/wiremesh', permanent: true },
      // Jhatka dori and jhatka wire are one product (owner, 28 Dec 2026).
      { source: '/products/jhatka-dori', destination: '/products/jhatka-machine-fencing-wire', permanent: true },
      { source: '/hi/products/jhatka-dori', destination: '/hi/products/jhatka-machine-fencing-wire', permanent: true },
      // One contact path: the quote form lives on /contact. /quote itself is in lib/movedLinks.ts.
      { source: '/quote/success', destination: '/contact/success', permanent: true },
      { source: '/post-purchase', destination: '/contact', permanent: true },
      { source: '/purchase', destination: '/contact', permanent: true },
    ];
  },
};

export default nextConfig;
