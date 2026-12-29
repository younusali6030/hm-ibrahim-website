"use client";

import { createContext, useContext, useRef, useState } from "react";
import { Copy, Printer, Share2 } from "lucide-react";
import { site } from "@/content/site";
import { siteHi } from "@/content/hi/site";
import { trackEvent, trackOnce } from "@/lib/analytics";
import { ownCost, readNumber, rupees } from "@/lib/calculators";
import { useLang, useT } from "@/lib/i18n";
import type { Line } from "./parts";

/** On someone else's page (app/embed): the address of the guide on this site, for sharing. Null on our own pages. */
export const EmbedHome = createContext<string | null>(null);

/** A part of the answer the visitor can put a price on. The rate is what they type; nothing is filled in for them. */
export type OwnRate = { key: string; name: string; per: string; low: number; high: number };

const NAMES: Record<string, [string, string]> = {
  fence: ["Fence material", "फेंस का माल"],
  barbed_wire: ["Barbed wire", "कांटेदार तार"],
  chain_link: ["Chain link jali", "चेन लिंक जाली"],
  weldmesh: ["Weldmesh", "वेल्डमेश"],
  perforated_sheet: ["Perforated sheet", "छेद वाली शीट"],
  expanded_metal: ["Expanded metal", "एक्सपैंडेड मेटल"],
  mesh_count: ["Mesh count", "मेश काउंट"],
  steel_section: ["Steel weight", "स्टील का वज़न"],
  tmt_bar: ["Sariya (TMT bar)", "सरिया (टीएमटी)"],
  cover_block: ["Cover blocks", "कवर ब्लॉक"],
  pigeon_net: ["Pigeon net", "कबूतर जाली"],
  wire: ["Wire", "तार"],
};

/**
 * The same three things under every result: the visitor's own rate, how the answer was worked out, and print or share.
 * The typed rate stays on the page: it is not reported, and it is not put in the WhatsApp message.
 */
export function ResultTools({ type, title, lines, how, own = [] }: { type: string; title: string; lines: Line[]; how: string[]; own?: OwnRate[] }) {
  const t = useT();
  const { lang } = useLang();
  const home = useContext(EmbedHome);
  const box = useRef<HTMLDivElement>(null);
  const [rates, setRates] = useState<Record<string, string>>({});
  const [said, setSaid] = useState("");

  const priced = own.map((o) => ({ ...o, rate: readNumber(rates[o.key] ?? "") })).filter((o) => o.rate > 0);
  const cost = ownCost(priced);
  const costLines: Line[] = cost
    ? [
        ...(priced.length > 1 ? priced.map((o) => ({ label: `${o.name}, ₹${o.rate.toLocaleString("en-IN")} ${o.per}`, value: rupees(ownCost([o])!) })) : []),
        { label: priced.length < own.length ? t("Total for the items with a rate", "जिनका रेट लिखा, उनका जोड़") : t("Cost at your rate", "आपके रेट पर लागत"), value: rupees(cost) },
      ]
    : [];

  /** This page without anything after "?", at the calculator's own heading. */
  const address = () => {
    if (home) return home;
    const id = box.current?.closest(".blog-part, .pd-calc")?.querySelector("h2[id]")?.id;
    return `${window.location.origin}${window.location.pathname}${id ? `#${id}` : ""}`;
  };
  const name = t(...(NAMES[type] ?? [title, title]));
  const report = (method: string) => trackEvent("calculator_share", { calculator_type: type, method });

  const print = () => {
    report("print");
    printSheet({
      lang,
      heading: `${name}: ${t("material list", "माल की लिस्ट")}`,
      title,
      lines: [...lines, ...costLines],
      howHeading: t("How this is worked out", "यह हिसाब कैसे निकला"),
      how,
      foot: [
        t("An estimate for buying material, not a quotation and not a structural design.", "यह माल खरीदने का अंदाज़ा है, कोटेशन या स्ट्रक्चर का डिज़ाइन नहीं।"),
        lang === "hi" ? `${siteHi.name}, ${siteHi.fullAddress}` : `${site.name}, ${site.fullAddress}`,
        `${site.phone}, ${site.phoneAlt}`,
        address(),
      ],
    });
  };

  const share = async () => {
    const text = [title, ...lines.map((l) => `${l.label}: ${l.value}`)].join("\n");
    const url = address();
    if (navigator.share) {
      try {
        await navigator.share({ title: name, text, url });
        report("share");
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return; // the visitor closed the share sheet
      }
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      report("copy");
      setSaid(t("Copied. Paste it anywhere.", "कॉपी हो गया। कहीं भी पेस्ट कीजिए।"));
    } catch {
      setSaid(t("Your browser did not allow copying. Please use Print.", "ब्राउज़र ने कॉपी नहीं करने दिया। प्रिंट का इस्तेमाल कीजिए।"));
    }
  };

  return (
    <div className="calc-tools" ref={box}>
      {own.length > 0 && (
        <details>
          <summary>{t("Work out the cost at your own rate", "अपने रेट से लागत निकालिए")}</summary>
          <div className="calc-nums">
            {own.map((o) => (
              <label key={o.key}>
                {`${o.name} (₹ ${o.per})`}
                <input
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  maxLength={8}
                  placeholder={t("your rate", "आपका रेट")}
                  value={rates[o.key] ?? ""}
                  onChange={(e) => {
                    trackOnce(`calc-rate-${type}`, "calculator_own_rate", { calculator_type: type });
                    setRates((r) => ({ ...r, [o.key]: e.target.value }));
                  }}
                />
              </label>
            ))}
          </div>
          <div role="status">
            {costLines.length > 0 && (
              <dl className="calc-out">
                {costLines.map((l) => (
                  <div key={l.label}>
                    <dt>{l.label}</dt>
                    <dd>{l.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          <p className="calc-note">{t("Only the rate you type is used. Transport, labour and tax are not added.", "सिर्फ़ आपका लिखा रेट लगता है। भाड़ा, मज़दूरी और टैक्स नहीं जुड़े हैं।")}</p>
        </details>
      )}
      <details>
        <summary>{t("How this is worked out", "यह हिसाब कैसे निकला")}</summary>
        <ol className="calc-how">
          {how.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ol>
      </details>
      <div className="calc-acts">
        <button type="button" onClick={print}>
          <Printer className="h-5 w-5" aria-hidden /> {t("Print or save as PDF", "प्रिंट या PDF बनाइए")}
        </button>
        <button type="button" onClick={share}>
          {said ? <Copy className="h-5 w-5" aria-hidden /> : <Share2 className="h-5 w-5" aria-hidden />} {t("Share this result", "यह नतीजा भेजिए")}
        </button>
        <span role="status">{said}</span>
      </div>
    </div>
  );
}

type Sheet = { lang: string; heading: string; title: string; lines: Line[]; howHeading: string; how: string[]; foot: string[] };

/**
 * Prints one sheet instead of the page. It is an element of this page and not a frame or a new window, because phones
 * print neither reliably. calc.css hides everything else while the class is on.
 */
function printSheet(s: Sheet): void {
  document.getElementById("calc-print")?.remove();
  const el = (tag: string, text = "", parent?: HTMLElement) => {
    const e = document.createElement(tag);
    e.textContent = text;
    parent?.append(e);
    return e;
  };
  const sheet = el("div");
  sheet.id = "calc-print";
  sheet.lang = s.lang;
  el("h1", s.heading, sheet);
  el("p", s.title, sheet);
  const table = el("table", "", sheet);
  for (const l of s.lines) {
    const row = el("tr", "", table);
    el("th", l.label, row);
    el("td", l.value, row);
  }
  el("h2", s.howHeading, sheet);
  const list = el("ol", "", sheet);
  s.how.forEach((h) => el("li", h, list));
  s.foot.forEach((f) => el("p", f, sheet));
  document.body.append(sheet);
  document.documentElement.classList.add("calc-printing");
  const done = () => {
    document.documentElement.classList.remove("calc-printing");
    sheet.remove();
  };
  window.addEventListener("afterprint", done, { once: true });
  window.print();
}
