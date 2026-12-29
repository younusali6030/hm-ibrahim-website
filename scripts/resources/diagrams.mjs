#!/usr/bin/env node
/**
 * Draws the technical diagrams in public/diagrams: one SVG per diagram and language, and a PNG of each for sharing.
 * They are the shop's own drawings. Sizes and rules come from the guides that show them; nothing here is to scale.
 *
 *   node scripts/resources/diagrams.mjs          the SVG files
 *   node scripts/resources/diagrams.mjs --png    also the PNG files (needs Google Chrome on this computer)
 */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");
const out = path.join(root, "public/diagrams");
fs.mkdirSync(out, { recursive: true });

const INK = "#10171c";
const STEEL = "#5b6870";
const HOT = "#b95300";
const PAPER = "#ffffff";
const FONT = "'Source Sans 3','Noto Sans Devanagari','Kohinoor Devanagari','Nirmala UI',Arial,sans-serif";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const text = (x, y, s, o = {}) =>
  `<text x="${x}" y="${y}" font-size="${o.size ?? 20}" font-weight="${o.bold ? 700 : 400}" fill="${o.fill ?? INK}" text-anchor="${o.at ?? "middle"}">${esc(s)}</text>`;
const line = (x1, y1, x2, y2, o = {}) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.stroke ?? INK}" stroke-width="${o.w ?? 2}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}${o.cap ? ' stroke-linecap="round"' : ""}/>`;
/** A measuring line with arrow heads at both ends. */
const span = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${HOT}" stroke-width="2.5" marker-start="url(#a)" marker-end="url(#a)"/>`;
const HEAD = `<defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5.4" markerHeight="5.4" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="${HOT}"/></marker></defs>`;

const page = (h, title, body, t) => {
  const foot = t("Not to scale. Drawing: HM Ibrahim & Co, Siyaganj, Indore. Free to use.", "नाप के पैमाने पर नहीं। चित्र: एचएम इब्राहिम एंड कंपनी, सियागंज, इंदौर। मुफ़्त इस्तेमाल कीजिए।");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 ${h}" width="800" height="${h}" role="img" aria-label="${esc(title)}" font-family="${FONT}">
<title>${esc(title)}</title>${HEAD}
<rect width="800" height="${h}" fill="${PAPER}"/>
${text(32, 44, title, { size: 26, bold: true, at: "start" })}
${body}
${text(32, h - 18, foot, { size: 15, fill: STEEL, at: "start" })}
</svg>
`;
};

const DRAW = {
  "fence-parts": (t) => {
    const ground = 330;
    const ft = 34;
    const top = ground - 5 * ft;
    const posts = [110, 310, 510, 710];
    const jali = [];
    for (let x = 110 - 170; x < 710; x += 17) {
      jali.push(`<path d="M${x} ${ground}l170 -170M${x} ${top}l170 170"/>`);
    }
    return page(
      470,
      t("Parts of a 5 ft chain link fence", "5 फ़ुट की चेन लिंक फेंस के हिस्से"),
      `<clipPath id="c"><rect x="110" y="${top}" width="600" height="${5 * ft}"/></clipPath>
<g clip-path="url(#c)" stroke="#aab4ba" stroke-width="1.4" fill="none">${jali.join("")}</g>
<rect x="0" y="${ground}" width="800" height="92" fill="#efe9df"/>
<rect x="84" y="${ground}" width="52" height="${2 * ft + 8}" fill="#c9ccce"/><rect x="684" y="${ground}" width="52" height="${2 * ft + 8}" fill="#c9ccce"/>
${[top + 6, top + 85, ground - 8].map((y) => line(110, y, 710, y, { stroke: STEEL, w: 3 })).join("")}
${posts.map((x, i) => line(x, top - 6, x, ground + 2 * ft, { w: i % 3 ? 9 : 13 })).join("")}
${line(118, top + 40, 190, ground, { w: 7 })}${line(702, top + 40, 630, ground, { w: 7 })}
${line(0, ground, 800, ground, { w: 3 })}
${span(312, top - 22, 508, top - 22)}${text(410, top - 34, t("about 3 m (10 ft)", "लगभग 3 मीटर (10 फ़ुट)"), { bold: true, fill: HOT })}
${span(756, top, 756, ground)}<g transform="translate(782 ${top + 85}) rotate(-90)">${text(0, 0, t("5 ft", "5 फ़ुट"), { bold: true, fill: HOT })}</g>
${span(330, ground + 2, 330, ground + 2 * ft)}${text(342, ground + 42, t("2 ft in the ground", "2 फ़ुट ज़मीन में"), { at: "start", bold: true, fill: HOT, size: 18 })}
${text(32, top - 34, t("Corner post, with a brace", "कोने का पोस्ट, तिरछे सहारे के साथ"), { at: "start", size: 18 })}
${text(146, ground + 87, t("Corner posts stand in concrete", "कोने के पोस्ट कंक्रीट में"), { at: "start", size: 18 })}
${text(520, ground + 87, t("3 rows of GI tension wire", "जीआई टेंशन तार की 3 लाइनें"), { at: "start", size: 18 })}`,
      t,
    );
  },

  "mesh-opening-and-pitch": (t) => {
    const w = 26;
    const p = 150;
    const x0 = 80;
    const y0 = 90;
    const bars = [0, 1, 2].map((i) => `<rect x="${x0 + i * p}" y="${y0 - 14}" width="${w}" height="354" rx="6"/><rect x="${x0 - 14}" y="${y0 + i * p}" width="354" height="${w}" rx="6"/>`).join("");
    return page(
      500,
      t("Mesh size: clear opening or centre to centre?", "जाली का नाप: खुला खाना या बीच से बीच?"),
      `<g fill="#8b979e">${bars}</g>
${span(x0 + w, y0 + 100, x0 + p, y0 + 100)}${text(x0 + w + 62, y0 + 90, "50 mm", { bold: true, fill: HOT })}
${span(x0 + p + w / 2, y0 + 250, x0 + 2 * p + w / 2, y0 + 250)}${text(x0 + 1.5 * p + w / 2, y0 + 240, "53 mm", { bold: true, fill: HOT })}
${line(x0 + p + w / 2, y0 + 40, x0 + p + w / 2, y0 + 300, { dash: "7 6", w: 1.5 })}${line(x0 + 2 * p + w / 2, y0 + 40, x0 + 2 * p + w / 2, y0 + 300, { dash: "7 6", w: 1.5 })}
${text(470, 130, t("Clear opening: 50 mm", "खुला खाना: 50 mm"), { at: "start", bold: true, size: 22 })}
${text(470, 158, t("The empty space between two wires.", "दो तारों के बीच की खाली जगह।"), { at: "start", size: 18 })}
${text(470, 220, t("Centre to centre: 53 mm", "बीच से बीच: 53 mm"), { at: "start", bold: true, size: 22 })}
${text(470, 248, t("The opening and one wire (50 + 3).", "खाना और एक तार (50 + 3)।"), { at: "start", size: 18 })}
${text(470, 310, t("Wire: 3 mm", "तार: 3 mm"), { at: "start", bold: true, size: 22 })}
${text(470, 338, t("Both sellers may call this", "दोनों दुकानदार इसे"), { at: "start", size: 18 })}
${text(470, 362, t("\u201c50 x 50\u201d. Ask which one it is.", "\u201c50 x 50\u201d कह सकते हैं। पूछ लीजिए।"), { at: "start", size: 18 })}`,
      t,
    );
  },

  "perforated-hole-and-pitch": (t) => {
    const p = 64;
    const d = 40;
    const hole = (x, y) => `<circle cx="${x}" cy="${y}" r="${d / 2}" fill="${PAPER}"/>`;
    const up = (p * Math.sqrt(3)) / 2;
    const stag = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < (r % 2 ? 4 : 5); c++) stag.push(hole(72 + c * p + (r % 2 ? p / 2 : 0), 122 + r * up));
    const straight = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) straight.push(hole(472 + c * p, 128 + r * p));
    const [ax, ay] = [72 + p * 1.5, 122 + up * 3];
    return page(
      440,
      t("Perforated sheet: hole, pitch and pattern", "छेद वाली शीट: छेद, पिच और पैटर्न"),
      `<rect x="32" y="82" width="336" height="262" rx="4" fill="#8b979e"/>${stag.join("")}
<rect x="432" y="82" width="336" height="262" rx="4" fill="#8b979e"/>${straight.join("")}
<path d="M${ax} ${ay}L${ax + p} ${ay}L${ax + p / 2} ${ay - up}Z" fill="none" stroke="${HOT}" stroke-width="2.5"/>
${text(ax + p / 2, ay - 12, "60°", { size: 16, bold: true, fill: HOT })}
${text(ax + p / 2, ay + 42, t("pitch p", "पिच p"), { size: 17, bold: true })}
${span(472 + p - d / 2, 128 + p, 472 + p + d / 2, 128 + p)}${text(472 + p, 128 + p - 5, "d", { size: 16, bold: true, fill: HOT })}
${span(472 + 2 * p, 128 + 2 * p, 472 + 3 * p, 128 + 2 * p)}${text(472 + 2.5 * p, 128 + 2 * p + 46, t("pitch p", "पिच p"), { size: 17, bold: true })}
${text(200, 372, t("Staggered: open % = 90.7 x (d ÷ p)²", "तिरछी कतार: खुला % = 90.7 x (d ÷ p)²"), { size: 19, bold: true })}
${text(600, 372, t("Straight: open % = 78.5 x (d ÷ p)²", "सीधी कतार: खुला % = 78.5 x (d ÷ p)²"), { size: 19, bold: true })}
${text(32, 402, t("d is the hole. Pitch p is from the centre of one hole to the centre of the next.", "d यानी छेद। पिच p यानी एक छेद के बीच से अगले छेद के बीच तक।"), { size: 17, at: "start" })}`,
      t,
    );
  },

  "expanded-metal-sizes": (t) => {
    const [L, S, w] = [270, 130, 20];
    const strands = [];
    for (let r = -1; r < 4; r++)
      for (let c = -1; c < 3; c++) {
        const x = 60 + c * L + (r % 2 ? L / 2 : 0);
        const y = 210 + (r * S) / 2 - S / 2;
        strands.push(`<path d="M${x} ${y}L${x + L / 2} ${y - S / 2}M${x} ${y}L${x + L / 2} ${y + S / 2}"/>`);
      }
    const [cx, cy] = [60 + L / 2 + L / 2, 210];
    return page(
      470,
      t("Expanded metal: the four sizes to give", "एक्सपैंडेड मेटल: चार नाप जो बताने हैं"),
      `<clipPath id="c"><rect x="32" y="76" width="500" height="270"/></clipPath>
<g clip-path="url(#c)" stroke="#8b979e" stroke-width="${w}" fill="none" stroke-linecap="square">${strands.join("")}</g>
${span(60, 145, 60 + L, 145)}<rect x="${60 + L / 2 - 38}" y="116" width="76" height="26" fill="${PAPER}"/>${text(60 + L / 2, 136, "LWD", { bold: true, fill: HOT, size: 22 })}
${span(cx, cy, cx, cy + S)}<rect x="${cx + 10}" y="${cy + 46}" width="66" height="28" fill="${PAPER}"/>${text(cx + 43, cy + 68, "SWD", { bold: true, fill: HOT, size: 22 })}
${text(556, 110, t("LWD: long way", "LWD: लंबी तरफ़"), { at: "start", bold: true })}${text(556, 134, t("centre to centre", "बीच से बीच"), { at: "start", size: 17 })}
${text(556, 176, t("SWD: short way", "SWD: छोटी तरफ़"), { at: "start", bold: true })}${text(556, 200, t("centre to centre", "बीच से बीच"), { at: "start", size: 17 })}
${text(556, 242, t("Strand width", "पट्टी की चौड़ाई"), { at: "start", bold: true })}${text(556, 266, t("and its thickness", "और उसकी मोटाई"), { at: "start", size: 17 })}
<rect x="556" y="284" width="96" height="26" fill="#8b979e"/>${span(556, 326, 652, 326)}${span(666, 284, 666, 310)}
${text(604, 350, t("width", "चौड़ाई"), { size: 16 })}${text(680, 303, t("thickness", "मोटाई"), { size: 16, at: "start" })}
${text(32, 392, t("Weight in kg per sq m = thickness x 7.85 x 2 x strand width ÷ SWD", "किलो प्रति वर्ग मीटर = मोटाई x 7.85 x 2 x पट्टी की चौड़ाई ÷ SWD"), { size: 19, bold: true, at: "start" })}
${text(32, 418, t("All sizes in mm, for raised mild steel mesh.", "सारे नाप mm में, उभरी हुई एमएस जाली के लिए।"), { size: 17, at: "start" })}`,
      t,
    );
  },

  "barbed-wire-parts": (t) => {
    const y = 170;
    const wave = (k) => {
      let p = `M40 ${y}`;
      for (let x = 40; x < 760; x += 60) p += `Q${x + 15} ${y + k * 16} ${x + 30} ${y}T${x + 60} ${y}`;
      return p;
    };
    const barb = (x) => `<g stroke="${INK}" stroke-width="7" stroke-linecap="round" fill="none"><path d="M${x - 9} ${y - 14}v28M${x + 1} ${y - 14}v28M${x - 9} ${y - 12}L${x - 34} ${y - 46}M${x - 9} ${y + 12}L${x - 30} ${y + 46}M${x + 1} ${y - 12}L${x + 26} ${y - 46}M${x + 1} ${y + 12}L${x + 30} ${y + 46}"/></g>`;
    return page(
      400,
      t("Parts of a barbed wire", "कांटेदार तार के हिस्से"),
      `<path d="${wave(1)}" fill="none" stroke="#8b979e" stroke-width="9"/><path d="${wave(-1)}" fill="none" stroke="${STEEL}" stroke-width="9"/>
${barb(204)}${barb(604)}
${span(200, 250, 600, 250)}${text(400, 278, t("A barb every 75 mm or 150 mm", "हर 75 mm या 150 mm पर काँटा"), { bold: true, fill: HOT, size: 22 })}
${text(404, 130, t("Two line wires, twisted together", "मुख्य तार: दो, आपस में बटे हुए"), { bold: true, size: 18 })}
${text(204, 92, t("Barb: 13 to 18 mm", "काँटा: 13 से 18 mm"), { size: 18 })}
${text(32, 322, t("12 x 14 gauge means a 12 gauge line wire and a 14 gauge barb wire.", "12 x 14 गेज यानी 12 गेज का मुख्य तार और 14 गेज के तार का काँटा।"), { size: 18, at: "start" })}
${text(32, 348, t("Twice the gap between barbs means a lighter wire: compare the rate per metre too.", "काँटों की दूरी दुगुनी हो तो तार हल्का होता है: प्रति मीटर रेट भी मिलाइए।"), { size: 18, at: "start" })}`,
      t,
    );
  },
};

const files = [];
for (const [name, draw] of Object.entries(DRAW))
  for (const lang of ["en", "hi"]) {
    const f = path.join(out, `${name}-${lang}.svg`);
    fs.writeFileSync(f, draw((en, hi) => (lang === "hi" ? hi : en)));
    files.push(f);
  }
console.log(`${files.length} SVG files in public/diagrams`);

if (process.argv.includes("--png")) {
  const { chromium } = await import("playwright-core");
  const browser = await chromium.launch({ channel: "chrome" });
  for (const f of files) {
    const svg = fs.readFileSync(f, "utf8");
    const h = Number(svg.match(/height="(\d+)"/)[1]);
    // A page of its own for each: Chrome repeats parts of the picture when one page changes size between shots.
    const tab = await browser.newPage({ viewport: { width: 800, height: h }, deviceScaleFactor: 2 });
    await tab.setContent(`<style>body{margin:0}svg{display:block}</style>${svg}`);
    await tab.waitForTimeout(150);
    await tab.screenshot({ path: f.replace(/svg$/, "png") });
    await tab.close();
  }
  await browser.close();
  console.log(`${files.length} PNG files`);
}
