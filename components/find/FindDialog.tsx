"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { MapPin, Search, X } from "lucide-react";
import Link from "@/components/LocaleLink";
import { useLang, useT } from "@/lib/i18n";
import { localePath, type Lang } from "@/lib/locale";
import { searchProducts } from "@/lib/productSearch";
import { useSearchEvents } from "@/lib/searchEvents";
import { findOpener } from "./open";
import type { FindItem } from "./types";
import "./find.css";

const cache: Partial<Record<Lang, Promise<FindItem[]>>> = {};
function load(lang: Lang): Promise<FindItem[]> {
  return (cache[lang] ??= fetch(`/api/find/${lang}`)
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json() as Promise<FindItem[]>;
    })
    .catch((e) => {
      delete cache[lang];
      throw e;
    }));
}

/** Shown before anyone types: what the counter is asked for most, in the words used there. */
const START = ["tmt-bars", "binding-wire", "barbed-wire", "chain-link-fencing", "gi-weldmesh", "ms-angles"];
const WORDS: Record<Lang, string[]> = {
  en: ["Jali", "Sariya", "Kala taar", "Geti", "Pigeon net"],
  hi: ["जाली", "सरिया", "काला तार", "गेंती", "कबूतर जाली"],
};

export function FindDialog({ open, onOpenChange, initialQuery }: { open: boolean; onOpenChange: (o: boolean) => void; initialQuery: string }) {
  const t = useT();
  const { lang } = useLang();
  const router = useRouter();
  const [items, setItems] = useState<FindItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [q, setQ] = useState(initialQuery);
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!open) return;
    setQ(initialQuery);
    setActive(0);
    setFailed(false);
    let live = true;
    load(lang)
      .then((x) => live && setItems(x))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [open, initialQuery, lang]);

  // iOS lays the keyboard over the page: leave that much room under the list so the last result can be reached.
  useEffect(() => {
    const vv = window.visualViewport;
    if (!open || !vv) return;
    const fit = () => document.documentElement.style.setProperty("--kb", `${Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop))}px`);
    fit();
    vv.addEventListener("resize", fit);
    return () => {
      vv.removeEventListener("resize", fit);
      document.documentElement.style.removeProperty("--kb");
    };
  }, [open]);

  const results = useMemo(() => {
    if (!items) return [];
    if (!q.trim()) return START.flatMap((s) => items.find((i) => i.id === s) ?? []);
    let ids = searchProducts(items, q);
    // "weld mesh 50 mm": the list holds products, not sizes, so look again without the size.
    if (!ids.length) {
      const plain = q.replace(/\d[\d./x×*]*\s*(mm|cm|inch|in|swg|gauge|kg|ft|feet|मिमी|इंच|गेज)?/gi, " ").trim();
      if (plain && plain !== q.trim()) ids = searchProducts(items, plain);
    }
    const hit = new Set(ids);
    return items.filter((i) => hit.has(i.id)).slice(0, 24);
  }, [items, q]);

  useSearchEvents(q, results.length, "header_search", open && !!items);

  const type = (v: string) => {
    setQ(v);
    setActive(0);
  };
  const move = (to: number) => {
    const n = (to + results.length) % results.length;
    setActive(n);
    listRef.current?.children[n]?.scrollIntoView({ block: "nearest" });
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (!results.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      move(active + (e.key === "ArrowDown" ? 1 : -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      onOpenChange(false);
      router.push(localePath(lang, results[active].href));
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="find-back" />
        <Dialog.Content
          className="find surface-light"
          aria-describedby={undefined}
          onCloseAutoFocus={(e) => {
            const back = findOpener();
            if (!back?.isConnected) return;
            e.preventDefault();
            back.focus({ preventScroll: true });
          }}
        >
          <Dialog.Title className="sr-only">{t("Find a product", "प्रोडक्ट ढूँढिए")}</Dialog.Title>
          <div className="find-bar">
            <Search className="h-6 w-6 shrink-0" aria-hidden />
            <input
              autoFocus
              value={q}
              onChange={(e) => type(e.target.value)}
              onKeyDown={onKey}
              role="combobox"
              aria-expanded={results.length > 0}
              aria-controls="find-list"
              aria-activedescendant={results.length ? `find-${results[active]?.id}` : undefined}
              aria-label={t("Find a product", "प्रोडक्ट ढूँढिए")}
              placeholder={t("Sariya, jali, kala taar…", "सरिया, जाली, काला तार…")}
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="go"
            />
            <Dialog.Close className="find-x" aria-label={t("Close search", "खोज बंद करें")}>
              <X className="h-6 w-6" aria-hidden />
            </Dialog.Close>
          </div>
          <div className="find-body">
            {!q.trim() && (
              <p className="find-words">
                {WORDS[lang].map((w) => (
                  <button key={w} type="button" onClick={() => type(w)}>
                    {w}
                  </button>
                ))}
              </p>
            )}
            <p className="sr-only" role="status">
              {items && q.trim() ? t(`${results.length} results`, `${results.length} नतीजे`) : ""}
            </p>
            {failed ? (
              <div className="find-none">
                <p>{t("The search list didn’t load. Check your connection and try again.", "खोज की सूची नहीं खुली। इंटरनेट देखकर फिर कोशिश कीजिए।")}</p>
                <Link className="btn btn-main" href="/products" onClick={() => onOpenChange(false)}>
                  {t("See all products", "सभी प्रोडक्ट देखें")}
                </Link>
              </div>
            ) : items && !results.length ? (
              <div className="find-none">
                <p>
                  <b>{t(`We couldn’t find “${q.trim()}” on the site.`, `“${q.trim()}” साइट पर नहीं मिला।`)}</b>
                  <br />
                  {t("Send us the name and size, and we’ll check at the counter.", "नाम और साइज़ भेजिए, हम काउंटर पर देखकर बताएँगे।")}
                </p>
                <Link className="btn btn-main" href="/contact" onClick={() => onOpenChange(false)}>
                  {t("Ask the shop", "दुकान से पूछिए")}
                </Link>
              </div>
            ) : (
              <ul id="find-list" ref={listRef} role="listbox" aria-label={t("Products", "प्रोडक्ट")}>
                {results.map((r, i) => (
                  <li key={r.id} role="presentation" onPointerMove={() => i !== active && setActive(i)}>
                    <Link href={r.href} id={`find-${r.id}`} role="option" aria-selected={i === active} tabIndex={-1} onClick={() => onOpenChange(false)}>
                      <span className="find-pic">
                        {r.image ? <Image src={r.image} alt="" width={64} height={52} /> : r.kind === "indore" ? <MapPin className="h-5 w-5" aria-hidden /> : <Search className="h-5 w-5" aria-hidden />}
                      </span>
                      <span className="find-name">
                        <b>{r.name}</b>
                        {r.note && <span>{r.note}</span>}
                      </span>
                      {r.rate && (
                        <span className="find-rate">
                          {/* "₹55–72" and "per kg": on phones the unit drops under the figure, never mid-phrase. */}
                          {r.rate.split(/ (?=per |प्रति )/).map((part, n) => (
                            <span key={part}>
                              {n > 0 && " "}
                              {part}
                            </span>
                          ))}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <p className="find-foot">{t("Rates are approximate. We confirm the final rate for your size and quantity.", "रेट अनुमानित हैं। आपके साइज़ और मात्रा का पक्का रेट हम बताते हैं।")}</p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
