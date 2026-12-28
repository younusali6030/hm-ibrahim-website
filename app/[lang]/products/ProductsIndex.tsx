"use client";

import Image from "next/image";
import { flushSync } from "react-dom";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MessageCircle, X } from "lucide-react";
import Link from "@/components/LocaleLink";
import { quoteLink } from "@/lib/enquiry";
import { ProductTile, type TileItem } from "@/components/catalog/ProductTile";
import { T, useT } from "@/lib/i18n";
import { searchProducts, type SearchEntry } from "@/lib/productSearch";
import { useSearchEvents } from "@/lib/searchEvents";
import { site } from "@/content/site";
import { getWhatsAppLink } from "@/lib/utils";
import "@/components/catalog/catalog.css";

export type IndexProduct = TileItem & { search: SearchEntry };
export type IndexCategory = { slug: string; name: string; description: string; products: IndexProduct[] };

type TataFilter = "off" | "wiron" | "any";

const FILTER_KEYS = ["q", "tata", "category"];

/**
 * q, category and tata (wiron | 1) from the address bar. They sit after "#", which search engines ignore, so a search
 * is never a page of its own to Google (TASK-037). The old "?q=…" form is still read.
 */
function readUrlState(): { q: string; tata: TataFilter; category: string | null } {
  const after = new URLSearchParams(window.location.hash.slice(1));
  const sp = FILTER_KEYS.some((k) => after.has(k)) ? after : new URLSearchParams(window.location.search);
  const tata = sp.get("tata");
  return {
    q: (sp.get("q") ?? "").slice(0, 80),
    tata: tata === "wiron" ? "wiron" : tata === "1" ? "any" : "off",
    category: sp.get("category"),
  };
}

/** The list cross-fades to its new contents where the browser can do it; elsewhere it simply changes. */
function swap(change: () => void, after?: () => void) {
  const run = () => {
    flushSync(change);
    after?.();
  };
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) run();
  else doc.startViewTransition(run);
}

export function ProductsIndex({ categories }: { categories: IndexCategory[] }) {
  const t = useT();
  const [q, setQ] = useState("");
  // "wiron": only products with a Tata Wiron variant. "any": every Tata-flagged product (includes steel lines).
  const [tata, setTata] = useState<TataFilter>("off");
  const [selected, setSelected] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  // True once the address bar has been read into state. Until then it is left alone: writing it from the initial
  // (empty) state would erase the very parameters we are about to read.
  const [hydrated, setHydrated] = useState(false);

  const entries = useMemo(() => categories.flatMap((c) => c.products.map((p) => ({ id: p.slug, ...p.search }))), [categories]);

  // Shared links (#q=word), old ones (?tata=1, ?q=word) and back/forward restore the same state.
  useEffect(() => {
    const apply = () => {
      const s = readUrlState();
      setQ(s.q);
      setTata(s.tata);
      setSelected(s.category && categories.some((c) => c.slug === s.category) ? s.category : null);
    };
    apply();
    setHydrated(true);
    window.addEventListener("popstate", apply);
    return () => window.removeEventListener("popstate", apply);
  }, [categories]);

  // Keep the filters in the address bar (replace, no new history entry) so a refresh, a shared link and the language
  // switch all land on the same list.
  useEffect(() => {
    if (!hydrated) return;
    const url = new URL(window.location.href);
    for (const k of FILTER_KEYS) url.searchParams.delete(k);
    const on = new URLSearchParams();
    if (q.trim()) on.set("q", q.trim());
    if (tata !== "off") on.set("tata", tata === "wiron" ? "wiron" : "1");
    if (selected) on.set("category", selected);
    const filters = on.toString();
    // "#c-wires" and other places on the page stay as they are while nothing is filtered.
    if (filters || url.hash.includes("=")) url.hash = filters;
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, "", url);
  }, [q, tata, selected, hydrated]);

  const matched = useMemo(() => new Set(searchProducts(entries, q)), [entries, q]);
  const matchView = useMemo(
    () =>
      categories
        .map((c) => ({
          ...c,
          products: c.products.filter((p) => matched.has(p.slug) && (tata === "off" || (tata === "wiron" ? p.tata === "wiron" : !!p.tata))),
        }))
        .filter((c) => c.products.length > 0),
    [categories, matched, tata],
  );
  const view = useMemo(() => (selected ? matchView.filter((c) => c.slug === selected) : matchView), [matchView, selected]);
  const count = (list: IndexCategory[]) => list.reduce((n, c) => n + c.products.length, 0);
  const total = count(view);
  useSearchEvents(q, total, "product_index", hydrated);
  const filtering = q.trim() !== "" || tata !== "off" || selected !== null;

  /** A filter tapped far down the page must show its first result, not the middle of a shorter list. */
  const toList = useCallback(() => {
    const el = listRef.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start", behavior: "instant" });
  }, []);
  const choose = (change: () => void) => swap(change, toList);
  const clear = () => {
    setQ("");
    setTata("off");
    setSelected(null);
  };

  const askText = q.trim();
  const askHref = quoteLink({ product: askText });

  return (
    <>
      <section className="pl-hero surface-dark" aria-labelledby="products-heading">
        <Image src="/fx/wire-wide.jpg" alt="" fill sizes="(min-width: 900px) 62vw, 100vw" loading="eager" fetchPriority="high" className="pl-hero-pic" />
        <div className="page-container">
          <h1 id="products-heading">{t("Products and rates", "प्रोडक्ट और रेट")}</h1>
          <p>
            {t("Approximate rates. We confirm the final rate for your size and quantity.", "अनुमानित रेट। आपके साइज़ और मात्रा का पक्का रेट हम बताते हैं।")}
          </p>
          <form
            role="search"
            className="pl-find"
            onSubmit={(e) => {
              e.preventDefault();
              searchRef.current?.blur();
              listRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
            }}
          >
            <label htmlFor="product-search" className="sr-only">
              {t("Search products", "प्रोडक्ट खोजें")}
            </label>
            <input
              id="product-search"
              ref={searchRef}
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("Sariya, jali, kala taar…", "सरिया, जाली, काला तार…")}
              autoComplete="off"
              enterKeyHint="search"
            />
            {q && (
              <button
                type="button"
                className="pl-clear"
                aria-label={t("Clear search", "खोज साफ़ करें")}
                onClick={() => {
                  setQ("");
                  searchRef.current?.focus();
                }}
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            )}
            <button type="submit" className="pl-go">
              {t("Search", "खोजें")}
            </button>
          </form>
        </div>
      </section>

      <div className="surface-light pl">
        <div className="page-container pl-in">
          <div className="pl-side">
            <nav aria-label={t("Ranges", "रेंज")}>
              <button type="button" aria-pressed={selected === null} onClick={() => choose(() => setSelected(null))}>
                {t("All", "सभी")} <span>{count(matchView)}</span>
              </button>
              {matchView.map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  aria-pressed={selected === c.slug}
                  onClick={() => choose(() => setSelected(selected === c.slug ? null : c.slug))}
                >
                  {c.name} <span>{c.products.length}</span>
                </button>
              ))}
              <i aria-hidden="true" />
              {(
                [
                  ["wiron", t("Tata Wiron", "टाटा वायरॉन")],
                  ["any", t("All Tata", "सभी टाटा")],
                ] as const
              ).map(([key, label]) => (
                <button key={key} type="button" aria-pressed={tata === key} onClick={() => choose(() => setTata((v) => (v === key ? "off" : key)))}>
                  {label}
                </button>
              ))}
            </nav>
          </div>

          <div className="pl-list" ref={listRef}>
            <div className="pl-count">
              <p role="status" aria-live="polite">
                {total === 0 ? t("No product matches", "कोई प्रोडक्ट नहीं मिला") : `${total} ${t(total === 1 ? "product" : "products", "प्रोडक्ट")}`}
              </p>
              {filtering && total > 0 && (
                <button type="button" className="link" onClick={() => swap(clear)}>
                  {t("Clear filters", "फ़िल्टर हटाएँ")}
                </button>
              )}
            </div>

            {total === 0 && (
              <div className="pl-none">
                <h2>
                  {askText
                    ? t(`Nothing for “${askText}”`, `“${askText}” के लिए कुछ नहीं मिला`)
                    : t("Nothing matches these filters", "इन फ़िल्टर से कुछ नहीं मिला")}
                </h2>
                <p>
                  {t(
                    "Try a shorter word, or the name you use at the counter: jali, sariya, kala taar. We stock more than the page lists, so you can also ask us directly.",
                    "छोटा शब्द आज़माइए, या वही नाम लिखिए जो काउंटर पर बोलते हैं: जाली, सरिया, काला तार। दुकान में सूची से ज़्यादा माल है, सीधे पूछ भी सकते हैं।",
                  )}
                </p>
                <div className="hm-links">
                  <Link href={askHref} className="btn btn-main">
                    {askText ? <T en="Ask us for this item" hi="यह माल हमसे पूछें" /> : <T en="Ask for a rate" hi="रेट पूछें" />}
                  </Link>
                  <a
                    href={getWhatsAppLink(
                      site.whatsapp,
                      askText
                        ? t(
                            `Hi, do you have "${askText}"? Please share the rate and availability.`,
                            `नमस्ते, क्या आपके पास "${askText}" है? कृपया भाव और उपलब्धता बताइए।`,
                          )
                        : t("Hi, I'm looking for an item. Please share prices and availability.", "नमस्ते, मुझे एक सामान चाहिए। कृपया भाव और उपलब्धता बताइए।"),
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn"
                  >
                    <MessageCircle className="h-5 w-5" aria-hidden />
                    <T en="WhatsApp" hi="व्हाट्सएप" />
                  </a>
                  <button
                    type="button"
                    className="link"
                    onClick={() => {
                      clear();
                      searchRef.current?.focus();
                    }}
                  >
                    {t("Clear filters", "फ़िल्टर हटाएँ")}
                  </button>
                </div>
              </div>
            )}

            {view.map((c, i) => (
              <section key={c.slug} id={`c-${c.slug}`} aria-labelledby={`h-${c.slug}`} className="pl-group">
                <div className="pl-group-h">
                  <h2 id={`h-${c.slug}`}>{c.name}</h2>
                  <p>{c.description}</p>
                  <Link href={`/categories/${c.slug}`} className="link">
                    <T en={`More about ${c.name.toLowerCase()}`} hi={`${c.name} के बारे में`} />
                  </Link>
                </div>
                <ul className="pts" data-list={`products_${c.slug}`}>
                  {c.products.map((p, j) => (
                    <ProductTile key={p.slug} item={p} eager={i === 0 && j < 4} />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
