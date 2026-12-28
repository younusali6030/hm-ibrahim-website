/**
 * Draws the fence insulator and concrete pole pictures (TASK-048). Our own drawings, used until the shop has photos.
 *   node scripts/media/fence-drawings.mjs            writes public/products/*-drawing.webp
 * Run build-images afterwards; the blur previews are in content/media/blur.json.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";
const out = "public/products", tmp = fs.mkdtempSync(path.join(os.tmpdir(), "fence-"));
const font = `font-family="Helvetica, Arial, sans-serif"`;
const frame = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900"><rect width="1200" height="900" fill="#f4f5f3"/>${body}</svg>`;
const defs = `<defs><linearGradient id="w" x1="0" x2="1"><stop offset="0" stop-color="#cfd5d8"/><stop offset=".35" stop-color="#fff"/><stop offset="1" stop-color="#b9c1c6"/></linearGradient><linearGradient id="k" x1="0" x2="1"><stop offset="0" stop-color="#1d2529"/><stop offset=".35" stop-color="#5b666d"/><stop offset="1" stop-color="#151b1e"/></linearGradient><linearGradient id="c" x1="0" x2="1"><stop offset="0" stop-color="#9ea39f"/><stop offset=".5" stop-color="#c9ccc6"/><stop offset="1" stop-color="#8b908c"/></linearGradient><linearGradient id="s" x1="0" x2="1"><stop offset="0" stop-color="#7d878d"/><stop offset=".5" stop-color="#c3cacf"/><stop offset="1" stop-color="#6d777d"/></linearGradient></defs>`;
const line = `stroke="#222b30" stroke-width="4" stroke-linejoin="round"`;
// Line insulator, side view: foot with a fixing hole, two collars, a head with an open slot that holds the wire.
const line_ = (x, y, k, h, fill) => `<g transform="translate(${x} ${y}) scale(${k})" ${line}><path d="M-58 0 H58 L42 -40 L30 -${h} H-30 L-42 -40 Z" fill="url(#${fill})"/><circle cx="0" cy="-50" r="13" fill="#f4f5f3"/><rect x="-46" y="${-h - 16}" width="92" height="16" rx="4" fill="url(#${fill})"/><rect x="-32" y="${-h - 34}" width="64" height="18" fill="url(#${fill})"/><rect x="-46" y="${-h - 50}" width="92" height="16" rx="4" fill="url(#${fill})"/><path d="M-38 ${-h - 50} V${-h - 62} A38 38 0 0 1 32 ${-h - 82} L6 ${-h - 70} A11 11 0 1 0 10 ${-h - 56} H38 V${-h - 50} Z" fill="url(#${fill})"/></g>`;
// Corner insulator: an egg with two crossed holes, so the wire pulls it together.
const egg = (x, y) => `<g transform="translate(${x} ${y})" ${line}><ellipse cx="0" cy="-78" rx="118" ry="74" fill="url(#k)"/><ellipse cx="-52" cy="-78" rx="19" ry="30" fill="#f4f5f3"/><rect x="24" y="-96" width="60" height="34" rx="16" fill="#f4f5f3"/></g>`;
const label = (x, t) => `<text x="${x}" y="800" ${font} font-size="34" font-weight="700" fill="#222b30" text-anchor="middle">${t}</text>`;
fs.writeFileSync(`${tmp}/ins.svg`, frame(`${defs}<rect x="60" y="690" width="1080" height="6" fill="#222b30"/>${line_(170, 690, 1.25, 110, "w")}${line_(335, 690, 1.25, 165, "w")}${line_(500, 690, 1.25, 220, "w")}${line_(685, 690, 1.5, 230, "k")}${egg(960, 690)}`));
const pole = (x, w1, w2, top) => `<path d="M${x - w1 / 2} ${top} H${x + w1 / 2} L${x + w2 / 2} 860 H${x - w2 / 2} Z" fill="url(#c)" ${line}/>${[0, 1, 2, 3, 4].map((i) => `<circle cx="${x}" cy="${top + 60 + i * 95}" r="8" fill="#222b30"/>`).join("")}`;
fs.writeFileSync(`${tmp}/pole.svg`, frame(`${defs}<rect x="0" y="690" width="1200" height="210" fill="#d8c8ab"/>${[0, 1, 2, 3].map((i) => `<path d="M130 ${250 + i * 95} H1070" stroke="#6b767c" stroke-width="6"/>`).join("")}${pole(230, 58, 78, 190)}${pole(600, 58, 78, 190)}${pole(970, 58, 78, 190)}<path d="M0 690 H1200" stroke="#8d7a58" stroke-width="5"/><path d="M0 690 H1200 V900 H0 Z" fill="#d8c8ab" fill-opacity=".72"/>`));
const poles = `${defs}<rect x="60" y="800" width="1080" height="6" fill="#222b30"/>` + [[230, 150, "6"], [480, 110, "7"], [730, 70, "8"], [980, 30, "9"]].map(([x, t]) => `<path d="M${x - 34} ${t + 40} H${x + 34} L${x + 46} 800 H${x - 46} Z" fill="url(#c)" ${line}/>` + [0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${x}" cy="${t + 100 + i * 90}" r="8" fill="#222b30"/>`).join("")).join("");
fs.writeFileSync(`${tmp}/pole2.svg`, frame(poles));
for (const [a, b] of [["ins", "fencing-insulators-drawing"], ["pole", "concrete-poles-fence-drawing"], ["pole2", "concrete-poles-drawing"]]) await sharp(`${tmp}/${a}.svg`).webp({ quality: 88 }).toFile(`${out}/${b}.webp`);
