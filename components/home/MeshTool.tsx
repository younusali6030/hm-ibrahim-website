"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MessageCircle } from "lucide-react";
import Link from "@/components/LocaleLink";
import { site } from "@/content/site";
import { useT } from "@/lib/i18n";
import { getWhatsAppLink } from "@/lib/utils";

/** Things everyone has held, in mm: the ₹10 coin is 27 mm across; a cricket ball is about 72 mm. */
const THINGS = {
  coin: { d: 27, en: "₹10 coin", hi: "₹10 का सिक्का" },
  ball: { d: 72, en: "Cricket ball", hi: "क्रिकेट बॉल" },
} as const;
type Thing = keyof typeof THINGS;

const WIRE = 3; // mm, drawn; the real wire depends on the roll or panel

function drawMesh(c: HTMLCanvasElement, opening: number, thing: Thing) {
  const w = c.clientWidth;
  const h = c.clientHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
  }
  const x = c.getContext("2d");
  if (!x) return;
  x.setTransform(dpr, 0, 0, dpr, 0, 0);
  x.clearRect(0, 0, w, h);
  const k = Math.min(w / 300, h / 235); // px per mm: about 300 mm across, so 150 mm still shows its wires
  const t = WIRE * k;
  const pitch = opening * k + t;
  const cx = w / 2;
  const cy = h / 2;

  const lines = (centre: number, length: number) => {
    const out: number[] = [];
    for (let p = centre - (opening * k) / 2 - t; p > -t; p -= pitch) out.push(p);
    for (let p = centre + (opening * k) / 2; p < length; p += pitch) out.push(p);
    return out;
  };
  const vs = lines(cx, w);
  const hs = lines(cy, h);
  const steel = (g: CanvasGradient) => {
    g.addColorStop(0, "#5d6a72");
    g.addColorStop(0.3, "#f4f8f9");
    g.addColorStop(0.55, "#b5c1c7");
    g.addColorStop(1, "#3c474f");
    return g;
  };

  // Shadow on the wall behind, then the object, then the mesh when the object is too big to pass.
  x.fillStyle = "rgba(0,0,0,.34)";
  for (const p of vs) x.fillRect(p + 9, 0, t, h);
  for (const p of hs) x.fillRect(0, p + 13, w, t);

  const mesh = () => {
    for (const p of vs) {
      x.fillStyle = steel(x.createLinearGradient(p, 0, p + t, 0));
      x.fillRect(p, 0, t, h);
    }
    for (const p of hs) {
      x.fillStyle = steel(x.createLinearGradient(0, p, 0, p + t));
      x.fillRect(0, p, w, t);
    }
    // Weld marks where the wires cross.
    x.fillStyle = "rgba(30,38,44,.55)";
    for (const a of vs) for (const b of hs) {
      x.beginPath();
      x.arc(a + t / 2, b + t / 2, t * 0.34, 0, Math.PI * 2);
      x.fill();
    }
  };
  const object = () => {
    const r = (THINGS[thing].d / 2) * k;
    x.save();
    x.shadowColor = "rgba(0,0,0,.6)";
    x.shadowBlur = 18;
    x.shadowOffsetY = 8;
    const g = x.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r);
    if (thing === "coin") {
      g.addColorStop(0, "#f0cf7e");
      g.addColorStop(1, "#b07f22");
    } else {
      g.addColorStop(0, "#d2453a");
      g.addColorStop(1, "#6d120f");
    }
    x.fillStyle = g;
    x.beginPath();
    x.arc(cx, cy, r, 0, Math.PI * 2);
    x.fill();
    x.restore();
    if (thing === "coin") {
      x.strokeStyle = "rgba(90,60,10,.7)";
      x.lineWidth = Math.max(1, r * 0.05);
      x.beginPath();
      x.arc(cx, cy, r * 0.95, 0, Math.PI * 2);
      x.stroke();
      const s = x.createRadialGradient(cx - r * 0.2, cy - r * 0.25, 1, cx, cy, r * 0.66);
      s.addColorStop(0, "#f5f8f9");
      s.addColorStop(1, "#b4bfc5");
      x.fillStyle = s;
      x.beginPath();
      x.arc(cx, cy, r * 0.66, 0, Math.PI * 2);
      x.fill();
      x.fillStyle = "#29343b";
      x.font = `800 ${r * 0.78}px ${getComputedStyle(c).fontFamily}`;
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.fillText("₹10", cx, cy + r * 0.04);
    } else {
      // Seam
      x.save();
      x.translate(cx, cy);
      x.rotate(-0.5);
      x.strokeStyle = "rgba(255,240,225,.85)";
      x.lineWidth = Math.max(1.4, r * 0.03);
      x.setLineDash([r * 0.06, r * 0.05]);
      for (const o of [-0.09, 0.09]) {
        x.beginPath();
        x.ellipse(o * r, 0, r * 0.22, r * 0.97, 0, -Math.PI / 2, Math.PI / 2);
        x.stroke();
      }
      x.restore();
    }
  };
  if (THINGS[thing].d < opening) {
    mesh();
    object();
  } else {
    object();
    mesh();
  }
}

/** Choose an opening and see it to scale beside something you know. `openings` come from the GI weldmesh spec, in mm. */
export function MeshTool({ openings }: { openings: number[] }) {
  const t = useT();
  const [opening, setOpening] = useState(openings.includes(50) ? 50 : openings[0]);
  const [thing, setThing] = useState<Thing>("coin");
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const shown = useRef(opening);
  const raf = useRef(0);

  const animate = useCallback((to: number, what: Thing) => {
    const c = canvas.current;
    if (!c) return;
    cancelAnimationFrame(raf.current);
    const from = shown.current;
    if (from === to || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shown.current = to;
      drawMesh(c, to, what);
      return;
    }
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / 480);
      shown.current = p < 1 ? from + (to - from) * (1 - Math.pow(1 - p, 3)) : to;
      drawMesh(c, shown.current, what);
      if (p < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    animate(opening, thing);
    const c = canvas.current;
    if (!c) return;
    const ro = new ResizeObserver(() => drawMesh(c, shown.current, thing));
    ro.observe(c);
    document.fonts?.ready.then(() => drawMesh(c, shown.current, thing));
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf.current);
    };
  }, [opening, thing, animate]);

  // The panel turns a little towards the pointer, like a sheet held up to the light.
  const tilt = (e: React.PointerEvent) => {
    const s = stage.current;
    if (!s || e.pointerType !== "mouse") return;
    const r = s.getBoundingClientRect();
    s.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 9}deg`);
    s.style.setProperty("--rx", `${((e.clientY - r.top) / r.height - 0.5) * -7}deg`);
  };
  const flat = () => {
    stage.current?.style.setProperty("--ry", "0deg");
    stage.current?.style.setProperty("--rx", "0deg");
  };

  const size = `${opening} x ${opening} mm`;
  const o = THINGS[thing];
  const passes = o.d < opening;
  const line = passes
    ? t(`${size}: a ${o.en.toLowerCase()} goes through.`, `${size}: ${o.hi} निकल जाएगा।`)
    : t(`${size}: a ${o.en.toLowerCase()} stays out.`, `${size}: ${o.hi} नहीं निकलेगा।`);

  return (
    <section className="surface-dark hm-sec mesh" aria-labelledby="mesh-heading">
      <div className="page-container mesh-in">
        <div className="mesh-copy">
          <h2 id="mesh-heading">{t("How big is the hole?", "जाली का खाना कितना बड़ा?")}</h2>
          <p className="mesh-lede">{t("Welded mesh is sold by its opening. Pick one and see it at true proportion.", "वेल्डेड मेश खाने के साइज़ से मिलती है। साइज़ चुनिए और सही अनुपात में देखिए।")}</p>
          <fieldset>
            <legend>{t("Opening", "खाना")}</legend>
            <div className="mesh-ops">
              {openings.map((v) => (
                <button key={v} type="button" aria-pressed={v === opening} onClick={() => setOpening(v)}>
                  {v}
                  <small> mm</small>
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>{t("Compare with", "किससे मिलाएँ")}</legend>
            <div className="mesh-things">
              {(Object.keys(THINGS) as Thing[]).map((k) => (
                <button key={k} type="button" aria-pressed={k === thing} onClick={() => setThing(k)}>
                  {t(THINGS[k].en, THINGS[k].hi)}
                </button>
              ))}
            </div>
          </fieldset>
          <p className="mesh-line" role="status">
            {line}
          </p>
          <div className="hm-links">
            <a
              className="btn btn-main"
              href={getWhatsAppLink(site.whatsapp, t(`Hi, I need GI weldmesh with ${size} openings. What is today's rate?`, `नमस्ते, मुझे ${size} खाने वाली जीआई वेल्डमेश चाहिए। आज का रेट क्या है?`))}
              target="_blank"
              rel="noopener noreferrer"
              data-track="mesh_tool"
            >
              <MessageCircle className="h-5 w-5" aria-hidden />
              {t(`Ask the rate for ${opening} mm`, `${opening} मिमी का रेट पूछिए`)}
              <span className="sr-only"> {t("(opens WhatsApp in a new tab)", "(व्हाट्सएप नए टैब में खुलेगा)")}</span>
            </a>
            <Link className="link" href="/products/gi-weldmesh">
              {t("See GI weldmesh", "जीआई वेल्डमेश देखिए")}
            </Link>
          </div>
        </div>
        <div className="mesh-stage" ref={stage} onPointerMove={tilt} onPointerLeave={flat}>
          <canvas ref={canvas} role="img" aria-label={line} className="font-display" />
          <p>{t("Opening and object are drawn to the same scale. Wire thickness varies by roll and panel.", "खाना और चीज़ एक ही पैमाने पर बने हैं। तार की मोटाई रोल और पैनल के हिसाब से बदलती है।")}</p>
        </div>
      </div>
    </section>
  );
}
