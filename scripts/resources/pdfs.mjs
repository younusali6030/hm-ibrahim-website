#!/usr/bin/env node
/**
 * Builds the PDF files in public/downloads from the site's own data, in English and Hindi:
 *   fence-plan-*               one page: how to lay out a fence, what common plots need, and a form for the buyer's own plot
 *   steel-wire-mesh-tables-*   weight and gauge tables
 *   company-fact-sheet-*       who we are, for the press and for listings
 *
 *   node --no-warnings scripts/resources/pdfs.mjs      (needs Google Chrome on this computer)
 *
 * Run it again when an address, a phone number, a weight table or a company fact changes; tests/resources.test.mjs says so.
 */
import fs from "node:fs";
import path from "node:path";
import { imp, root } from "./alias.mjs";
import { sourceStamp } from "./source-stamp.mjs";

const { site } = await imp("content/site.ts");
const { siteHi } = await imp("content/hi/site.ts");
const { GAUGE_MM, barbedNeed, fence } = await imp("lib/calculators.ts");
const w = await imp("lib/weights.ts");
const { factSheet } = await imp("content/press.ts");

const out = path.join(root, "public/downloads");
const b64 = (p) => fs.readFileSync(path.join(root, p)).toString("base64");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const num = (n, d = 0) => n.toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d });

const css = `
@font-face{font-family:S;src:url(data:font/woff2;base64,${b64("app/fonts/SourceSans3-latin.woff2")});font-weight:400 700}
@font-face{font-family:D;src:url(data:font/woff2;base64,${b64("app/fonts/NotoSansDevanagari-devanagari.woff2")});font-weight:400 800}
*{box-sizing:border-box}
body{margin:0;padding-right:.3mm;font:10.5pt/1.4 S,D,sans-serif;color:#10171c}
h1{font-size:20pt;line-height:1.15;margin:0 0 2mm}h2{font-size:12.5pt;margin:5mm 0 1.5mm}p{margin:0 0 2mm}
table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}th,td{border:.3mm solid #c3cbd0;padding:1mm 2mm;text-align:left;vertical-align:top}
thead th{background:#10171c;color:#fff;border-color:#10171c}tbody th{font-weight:600}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:0 7mm}.cols>div{break-inside:avoid}
.small{font-size:9pt;color:#46535b}ol,ul{margin:0;padding-left:5mm}li{margin-bottom:1mm}
.blank td{height:8mm}figure{margin:2mm 0}figure svg{width:100%;height:auto;display:block}
footer{margin-top:4mm;border-top:.5mm solid #10171c;padding-top:2mm;font-size:9pt}
tr,figure{break-inside:avoid}h2{break-after:avoid}
`;
const table = (head, rows, cls = "") =>
  `<table class="${cls}"><thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`)).join("")}</tr>`).join("")}</tbody></table>`;
const foot = (hi, t, page) =>
  `<footer><b>${esc(hi ? siteHi.name : site.name)}</b>, ${esc(hi ? siteHi.fullAddress : site.fullAddress)}<br>${t("Phone and WhatsApp", "फ़ोन और व्हाट्सएप")}: ${site.phone}. ${t("Phone", "फ़ोन")}: ${site.phoneAlt}. ${esc(hi ? siteHi.hours.weekdays : site.hours.weekdays)}<br>${t("Latest copy", "ताज़ा कॉपी")}: www.hmibrahim.net${page}</footer>`;

function fencePlan(hi) {
  const t = (en, h) => (hi ? h : en);
  // The same plots, spacing and allowance as the table in the fencing quantity guide.
  const plots = [
    [t("100 x 100 ft", "100 x 100 फ़ुट"), 4 * 100 * 0.3048],
    [t("1 acre", "1 एकड़"), w.squareBoundary(1)],
    [t("2 acres", "2 एकड़"), w.squareBoundary(2)],
    [t("1 hectare", "1 हेक्टेयर"), 400],
    [t("5 acres", "5 एकड़"), w.squareBoundary(5)],
  ];
  const rows = plots.map(([name, m]) => {
    const run = Math.ceil(m - 0.01);
    const f = fence({ perimeter: run, gates: 0, spacing: 2.5, lines: 4, mesh: true, wireExtra: 0.05 });
    const { kg, coils } = barbedNeed(f.barbed, w.BARBED_G[2].slice(3), 25);
    return [name, num(run), num(f.posts), num(f.rolls), `${num(kg[0])}–${num(kg[1])}`, coils[0] === coils[1] ? coils[0] : `${coils[0]}–${coils[1]}`];
  });
  return {
    title: t("Fence plan for a farm or plot", "खेत या प्लॉट की फेंस का प्लान"),
    body: `<h1>${t("Fence plan for a farm or plot", "खेत या प्लॉट की फेंस का प्लान")}</h1>
<p>${t("Print this page, fill in your plot, and show it at any shop.", "यह पेज प्रिंट कीजिए, अपने प्लॉट का नाप भरिए और किसी भी दुकान पर दिखाइए।")}</p>
<div class="cols"><div><figure>${fs.readFileSync(path.join(root, `public/diagrams/fence-parts-${hi ? "hi" : "en"}.svg`), "utf8")}</figure></div><div>
<h2 style="margin-top:0">${t("Before you buy", "खरीदने से पहले")}</h2><ol>
<li>${t("Walk the boundary and measure every side. The area alone is not enough: a long, narrow plot needs more fence than a square one.", "मेड़ पर चलकर हर तरफ़ नापिए। सिर्फ़ एरिया काफ़ी नहीं: लंबे, पतले प्लॉट में चौकोर से ज़्यादा फेंस लगती है।")}</li>
<li>${t("Mark corners and gates. These posts are heavier, stand in concrete and get a slanting brace.", "कोने और गेट के निशान लगाइए। ये खंभे मोटे होते हैं, कंक्रीट में लगते हैं और इन्हें तिरछा सहारा दिया जाता है।")}</li>
<li>${t("Posts every 2.5 to 3 m. For a 5 ft fence take 7 ft posts, with 2 ft in the ground.", "खंभे हर 2.5 से 3 मीटर पर। 5 फ़ुट की फेंस के लिए 7 फ़ुट के खंभे लीजिए, 2 फ़ुट ज़मीन में।")}</li>
<li>${t("Ask the weight of the coil or roll as well as its rate.", "रेट के साथ कॉइल या रोल का वज़न भी पूछिए।")}</li></ol></div></div>
<h2>${t("What a square plot needs", "चौकोर प्लॉट में कितना माल")}</h2>
${table([t("Plot", "प्लॉट"), t("Boundary (m)", "बाउंड्री (मीटर)"), t("Posts", "खंभे"), t("Chain link, 15 m rolls", "चेन लिंक, 15 मीटर के रोल"), t("Barbed wire, 4 lines (kg)", "कांटेदार तार, 4 लाइन (किलो)"), t("Coils of 25 kg", "25 किलो के कॉइल")], rows)}
<p class="small" style="margin-top:1.5mm">${t("Chain link or barbed wire, not both, unless you put wire on top of the jali. Posts at 2.5 m plus 4. Rolls and wire include 5% for joints. Barbed wire: 12 x 14 gauge, a barb every 75 mm, 108 to 125 g a metre (IS 278:2009). Gates are not taken out.", "चेन लिंक या कांटेदार तार, दोनों नहीं, जब तक जाली के ऊपर तार न लगाना हो। खंभे 2.5 मीटर पर और 4 अतिरिक्त। रोल और तार में जोड़ का 5% शामिल है। कांटेदार तार: 12 x 14 गेज, हर 75 mm पर काँटा, 108 से 125 ग्राम प्रति मीटर (IS 278:2009)। गेट घटाए नहीं गए हैं।")}</p>
<h2>${t("Your plot", "आपका प्लॉट")}</h2>
${table([t("Side 1 (m)", "तरफ़ 1 (मीटर)"), t("Side 2 (m)", "तरफ़ 2 (मीटर)"), t("Side 3 (m)", "तरफ़ 3 (मीटर)"), t("Side 4 (m)", "तरफ़ 4 (मीटर)"), t("Gates, width (m)", "गेट, चौड़ाई (मीटर)"), t("Height (ft)", "ऊँचाई (फ़ुट)")], [["", "", "", "", "", ""]], "blank")}
<div style="height:2mm"></div>
${table([t("Chain link or barbed wire", "चेन लिंक या कांटेदार तार"), t("Mesh or lines", "खाना या लाइनें"), t("Wire (mm or gauge)", "तार (mm या गेज)"), t("Post: angle, pipe, concrete", "खंभा: एंगल, पाइप, कंक्रीट"), t("Animal to stop", "कौन सा जानवर रोकना है")], [["", "", "", "", ""]], "blank")}
<p class="small" style="margin-top:2mm">${t("An estimate for buying material, not a structural design. Weights are theoretical.", "यह माल खरीदने का अंदाज़ा है, स्ट्रक्चर का डिज़ाइन नहीं। वज़न हिसाब से निकले हैं।")}</p>
${foot(hi, t, `${hi ? "/hi" : ""}/resources`)}`,
  };
}

function tables(hi) {
  const t = (en, h) => (hi ? h : en);
  const mm = "mm";
  const kgm = t("kg a metre", "किलो प्रति मीटर");
  const kgsqm = t("kg per sq m", "किलो प्रति वर्ग मीटर");
  const bars = [6, 8, 10, 12, 16, 20, 25, 32];
  const flats = [[20, 3], [25, 3], [25, 5], [32, 5], [40, 5], [50, 5], [50, 6], [75, 6], [100, 6]];
  const weld = [[25, 2.5], [25, 3], [50, 2.5], [50, 3], [50, 4], [75, 3], [75, 4], [100, 4], [100, 5]];
  const chain = [[50, 2.5], [50, 3], [50, 4], [75, 2.5], [75, 3], [75, 4]];
  return {
    title: t("Weight and gauge tables for steel, wire and mesh", "स्टील, तार और जाली के वज़न और गेज की तालिकाएँ"),
    body: `<h1>${t("Weight and gauge tables for steel, wire and mesh", "स्टील, तार और जाली के वज़न और गेज की तालिकाएँ")}</h1>
<p>${t("Theoretical weights at 7,850 kg per cubic metre of steel, before zinc or paint. A real bundle, sheet or roll weighs a little less or more: the weighbridge decides the bill.", "स्टील 7,850 किलो प्रति घन मीटर मानकर निकाला गया वज़न, जिंक या पेंट से पहले। असली बंडल, चादर या रोल थोड़ा हल्का या भारी होता है: बिल काँटे के वज़न से बनता है।")}</p>
<div class="cols"><div><h2>${t("Wire gauge to mm, and wire weight", "तार का गेज, mm और वज़न")}</h2>
${table([t("Gauge", "गेज"), `SWG (${mm})`, `BWG (${mm})`, t("SWG wire, m in 1 kg", "SWG तार, 1 किलो में मीटर")], GAUGE_MM.map(([g, s, b]) => [g, s.toFixed(2), b.toFixed(2), num(1 / w.roundKg(s), 1 / w.roundKg(s) < 100 ? 1 : 0)]))}
<p class="small" style="margin-top:1mm">${t("Weight of a wire: d² ÷ 162 = kg a metre, d in mm.", "तार का वज़न: d² ÷ 162 = किलो प्रति मीटर, d mm में।")}</p></div>
<div><h2>${t("Round bar and sariya", "गोल बार और सरिया")}</h2>
${table([`${t("Size", "साइज़")} (${mm})`, kgm, t("12 m bar (kg)", "12 मीटर की छड़ (किलो)")], bars.map((d) => [d, num(w.roundKg(d), 3), num(w.roundKg(d) * 12, 2)]))}
<h2>${t("Flat (patti)", "पट्टी")}</h2>${table([`${t("Size", "साइज़")} (${mm})`, kgm], flats.map(([a, b]) => [`${a} x ${b}`, num(w.flatKg(a, b), 2)]))}
<h2>${t("Barbed wire (IS 278:2009)", "कांटेदार तार (IS 278:2009)")}</h2>${table([t("Line / barb wire (mm)", "मुख्य / काँटे का तार (mm)"), t("Barb every", "काँटा हर"), t("Grams a metre", "ग्राम प्रति मीटर")], w.BARBED_G.map(([l, b, gap, lo, hi_]) => [`${l} / ${b.toFixed(1)}`, `${gap} mm`, `${lo}–${hi_}`]))}</div></div>
<h2>${t("MS angle, kg a metre (IS 808:1989)", "एमएस एंगल, किलो प्रति मीटर (IS 808:1989)")}</h2>
${table([`${t("Size", "साइज़")} (${mm})`, ...[3, 4, 5, 6, 8, 10].map((x) => `${x} mm`)], w.ANGLE_KG.map(([s, v]) => [s, ...v.map((x) => (x === null ? "–" : x.toFixed(1)))]))}
<div class="cols"><div><h2>${t("MS channel (IS 808:1989)", "एमएस चैनल (IS 808:1989)")}</h2>${table([`${t("Depth x flange", "गहराई x फ्लैंज")} (${mm})`, kgm], w.CHANNEL_KG.map(([a, b, k]) => [`${a} x ${b}`, k]))}</div>
<div><h2>${t("MS sheet", "एमएस चादर")}</h2>${table([t("Thickness", "मोटाई"), kgsqm, t("4 x 8 ft (kg)", "4 x 8 फ़ुट (किलो)")], [0.8, 1, 1.2, 1.6, 2, 3, 5].map((x) => [`${x} mm`, num(x * 7.85, 2), num(x * 7.85 * 4 * 8 * 0.09290304, 1)]))}</div></div>
<div class="cols"><div><h2>${t("Weldmesh", "वेल्डमेश")}</h2>${table([t("Clear opening, wire (mm)", "खुला खाना, तार (mm)"), kgsqm], weld.map(([o, d]) => [`${o} x ${o}, ${d}`, num(w.meshKg(o, d), 2)]))}</div>
<div><h2>${t("Chain link", "चेन लिंक")}</h2>${table([t("Mesh, wire (mm)", "खाना, तार (mm)"), kgsqm], chain.map(([o, d]) => [`${o}, ${d}`, num(w.chainLinkKg(o, d), 2)]))}
<p class="small" style="margin-top:1mm">${t("With 5% for the bends and the edges.", "मोड़ और किनारों का 5% जोड़कर।")}</p></div></div>
<h2>${t("Sheets with holes", "छेद वाली जाली और शीट")}</h2>
${table([t("Item", "आइटम"), t("Rule, all sizes in mm", "नियम, सारे नाप mm में")], [
      [t("Perforated, staggered rows (60°): open area", "छेद वाली शीट, तिरछी कतारें (60°): खुला हिस्सा"), "90.7 x (d ÷ p)² %"],
      [t("Perforated, straight rows (90°): open area", "छेद वाली शीट, सीधी कतारें (90°): खुला हिस्सा"), "78.5 x (d ÷ p)² %"],
      [t("Perforated, weight", "छेद वाली शीट, वज़न"), t("thickness x 7.85 x (100 − open area) ÷ 100 = kg per sq m", "मोटाई x 7.85 x (100 − खुला हिस्सा) ÷ 100 = किलो प्रति वर्ग मीटर")],
      [t("Expanded metal, raised", "एक्सपैंडेड मेटल, उभरी हुई"), t("thickness x 7.85 x 2 x strand width ÷ SWD = kg per sq m", "मोटाई x 7.85 x 2 x पट्टी की चौड़ाई ÷ SWD = किलो प्रति वर्ग मीटर")],
    ])}
<p class="small" style="margin-top:2mm">${t("d is the hole, p the pitch from centre to centre. For buying material only: a load-bearing section must come from an engineer. You may copy these tables; please name the source.", "d यानी छेद, p यानी बीच से बीच की पिच। सिर्फ़ माल खरीदने के लिए: वज़न उठाने वाला सेक्शन इंजीनियर से तय कराइए। ये तालिकाएँ कॉपी की जा सकती हैं; स्रोत का नाम लिख दीजिए।")}</p>
${foot(hi, t, `${hi ? "/hi" : ""}/calculators`)}`,
  };
}

function company(hi) {
  const t = (en, h) => (hi ? h : en);
  const l = hi ? "hi" : "en";
  return {
    title: t("HM Ibrahim & Co: company fact sheet", "एचएम इब्राहिम एंड कंपनी: फ़ैक्ट शीट"),
    body: `<img alt="" src="data:image/png;base64,${b64("public/logo-dark.png")}" style="height:20mm;float:right;margin:0 0 3mm 5mm">
<h1>${t("Company fact sheet", "कंपनी की फ़ैक्ट शीट")}</h1><p>${esc(factSheet.about[l])}</p>
<div style="clear:both"></div>${table([t("Fact", "जानकारी"), t("Detail", "विवरण")], factSheet.facts.map((f) => [f.k[l], f.v[l]]))}
<h2>${t("The family", "परिवार")}</h2><ul>${factSheet.people.map((p) => `<li><b>${esc(p.name[l])}</b>: ${esc(p.line[l])}</li>`).join("")}</ul>
<h2>${t("Please write it this way", "कृपया ऐसे लिखिए")}</h2><ul>${factSheet.wording.map((x) => `<li>${esc(x[l])}</li>`).join("")}</ul>
<p class="small" style="margin-top:3mm">${t("Checked on", "जाँच की तारीख")} ${esc(factSheet.checked[l])}.</p>
${foot(hi, t, `${hi ? "/hi" : ""}/press`)}`,
  };
}

const { chromium } = await import("playwright-core");
const browser = await chromium.launch({ channel: "chrome" });
for (const [name, make] of Object.entries({ "fence-plan": fencePlan, "steel-wire-mesh-tables": tables, "company-fact-sheet": company }))
  for (const lang of ["en", "hi"]) {
    const { title, body } = make(lang === "hi");
    const html = `<!doctype html><html lang="${lang}-IN"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${css}</style></head><body>${body}</body></html>`;
    const file = `${name}-${lang}.pdf`;
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.pdf({ path: path.join(out, file), format: "A4", margin: { top: "12mm", bottom: "11mm", left: "12mm", right: "12mm" }, printBackground: true, tagged: true });
    await page.close();
    console.log(file, fs.statSync(path.join(out, file)).size, "bytes");
  }
await browser.close();
// What the PDFs were built from, so a test can tell when they are out of date.
fs.writeFileSync(path.join(root, "scripts/resources/built-from.txt"), `${sourceStamp()}\n`);
