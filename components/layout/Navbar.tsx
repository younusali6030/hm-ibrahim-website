"use client";

import Link from "@/components/LocaleLink";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ClipboardList, Menu, Search, X } from "lucide-react";
import { site } from "@/content/site";
import { getWhatsAppLink, telHref } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { trackCallClick, trackWhatsAppClick } from "@/lib/analytics";
import { LangToggle, T, useT, useLang } from "@/lib/i18n";
import { useEnquiryLinks } from "@/lib/enquiryStore";
import { useQuoteList } from "@/lib/quoteList";
import { openQuote, warmQuote } from "@/components/quote/open";
import { stripLocale } from "@/lib/locale";
import { openFind, warmFind } from "@/components/find/open";
import { clearEarlyTap, takeEarlyTap } from "@/lib/earlyTap";

// One contact path: the primary "Get a quote" button leads to /contact (quote form + visit info).
const navLinks = [
  { href: "/products", en: "Products", hi: "उत्पाद" },
  { href: "/brands", en: "Brands", hi: "ब्रांड" },
  { href: "/about", en: "About", hi: "हमारे बारे में" },
  { href: "/indore", en: "Indore", hi: "इंदौर" },
  { href: "/services", en: "Services", hi: "सेवाएँ" },
  { href: "/blog", en: "Blog", hi: "ब्लॉग" },
];

export function Navbar() {
  const pathname = stripLocale(usePathname() || "/").path;
  const t = useT();
  const { lang: navLang } = useLang();
  const enq = useEnquiryLinks(navLang);
  const inQuote = useQuoteList().items.length;
  const isHome = pathname === "/";
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const barRef = useRef<HTMLSpanElement>(null);
  const openRef = useRef(false);
  openRef.current = open;

  // Escape closes the open menu and hands focus back to the toggle.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      document.querySelector<HTMLButtonElement>('header button[aria-expanded]')?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // A new page always starts with the menu closed.
  useEffect(() => setOpen(false), [pathname]);

  // Act on a tap made before the header had started up. The short wait lets a tap React did catch clear itself first.
  useEffect(() => {
    const id = window.setTimeout(() => {
      const tap = takeEarlyTap();
      if (tap === "find") openFind();
      if (tap === "menu") setOpen(true);
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  // While the menu is open: lock page scroll and tuck the sticky quote bar away.
  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
    return () => document.documentElement.classList.remove("menu-open");
  }, [open]);

  // Scroll behaviour: transparent over the hero, glass once you move, tucks away on the way down, returns on the way up.
  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const y = window.scrollY;
      setScrolled(y > 24);
      const dy = y - last;
      if (Math.abs(dy) > 6) {
        setHidden(dy > 0 && y > 480 && !openRef.current);
        last = y;
      }
      if (y < 40) setHidden(false);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (barRef.current) barRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    tick();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [pathname]);

  return (
    <>
      {!isHome && <div aria-hidden="true" className="h-16 md:h-[72px] print:hidden" />}
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[transform,background-color,backdrop-filter,border-color] duration-500 ease-out print:hidden",
          hidden ? "-translate-y-full" : "translate-y-0",
          open
            ? "border-b border-white/10 bg-[#10171c] backdrop-blur-xl"
            : scrolled || !isHome
            ? "border-b border-white/10 bg-[#10171c]/85 backdrop-blur-xl backdrop-saturate-150"
            : "border-b border-transparent bg-gradient-to-b from-[#10171c]/80 to-transparent"
        )}
      >
        <div className="relative mx-auto max-w-[1280px]">
          <nav
            className="flex h-16 items-center justify-between px-4 md:h-[72px] md:px-6"
            aria-label={t("Main navigation", "मुख्य मेन्यू")}
          >
            <Link
              href="/"
              className="group flex min-h-[44px] items-center gap-2.5 text-white"
              onClick={() => setOpen(false)}
              aria-label={t("HM Ibrahim & Co, home", "एच एम इब्राहिम एंड कंपनी, होम")}
            >
              <Image
                src="/logo-wordmark.png"
                alt={t("HM Ibrahim & Co, since 1939", "एच एम इब्राहिम एंड कंपनी, 1939 से")}
                width={336}
                height={96}
                sizes="(min-width:768px) 168px, 154px"
                priority
                className="h-11 w-auto md:h-12"
              />
            </Link>

            <ul className="hidden lg:flex lg:items-center lg:gap-7">
              {navLinks.map((link) => {
                const on = pathname === link.href || pathname.startsWith(link.href + "/");
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className={cn(
                        "group relative py-2 text-[1.0625rem] font-semibold transition-colors",
                        on ? "text-white" : "text-white/85 hover:text-white"
                      )}
                    >
                      <T en={link.en} hi={link.hi} />
                      <span
                        className={cn(
                          "absolute inset-x-0 -bottom-0.5 h-[3px] origin-left bg-primary transition-transform duration-300",
                          on ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                        )}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center gap-1 lg:gap-2">
              <button
                type="button"
                onPointerDown={warmFind}
                data-early="find"
                onClick={() => {
                  clearEarlyTap();
                  openFind();
                }}
                aria-label={t("Search products", "प्रोडक्ट खोजिए")}
                aria-keyshortcuts="Meta+K Control+K"
                title={t("Search products (Ctrl or Cmd + K)", "प्रोडक्ट खोजिए (Ctrl या Cmd + K)")}
                className="flex h-11 w-11 items-center justify-center rounded-[5px] text-white transition-colors hover:bg-white/10"
              >
                <Search className="h-[22px] w-[22px]" aria-hidden />
              </button>
              {/* Appears with the first product. On a narrow phone it takes the room of the language already in use. */}
              {inQuote > 0 && (
                <button
                  type="button"
                  onPointerDown={warmQuote}
                  onClick={() => openQuote("header")}
                  aria-haspopup="dialog"
                  aria-label={t(`Your quotation, ${inQuote} ${inQuote === 1 ? "item" : "items"}`, `आपका कोटेशन, ${inQuote} आइटम`)}
                  className="relative flex h-11 w-11 items-center justify-center rounded-[5px] text-white transition-colors hover:bg-white/10"
                >
                  <ClipboardList className="h-[22px] w-[22px]" aria-hidden />
                  <span aria-hidden className="absolute right-0 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-xs font-bold text-primary-foreground">
                    {inQuote}
                  </span>
                </button>
              )}
              <LangToggle compact={inQuote > 0} />
              <a
                href={telHref(site.phone)}
                onClick={() => trackCallClick("navbar")}
                aria-label={t("Call us", "कॉल करें")}
                className="hidden h-11 items-center rounded-[5px] px-3 font-semibold text-white transition-colors hover:bg-white/10 xl:inline-flex"
              >
                <T en="Call" hi="कॉल करें" />
              </a>
              <Link href={enq.quoteHref} className="btn btn-main ml-1 !hidden !min-h-[44px] !px-4 !py-1 whitespace-nowrap md:!inline-flex">
                <T en="Get a quote" hi="कोटेशन पाएँ" />
              </Link>
              <button
                type="button"
                className="flex h-11 w-11 items-center justify-center rounded-[5px] text-white transition-colors hover:bg-white/10 lg:hidden"
                data-early="menu"
                onClick={() => {
                  clearEarlyTap();
                  setOpen(!open);
                }}
                aria-expanded={open}
                aria-controls="mobile-nav-menu"
                aria-label={open ? t("Close menu", "मेन्यू बंद करें") : t("Open menu", "मेन्यू खोलें")}
              >
                {open ? <X className="h-6 w-6" aria-hidden /> : <Menu className="h-6 w-6" aria-hidden />}
              </button>
            </div>
          </nav>
          <span
            ref={barRef}
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-primary transition-opacity duration-300",
              scrolled ? "opacity-100" : "opacity-0"
            )}
          />

          {open && (
            <div id="mobile-nav-menu" className="mobile-menu flex h-[calc(100dvh-4rem)] flex-col overflow-y-auto px-4 pb-6 md:h-[calc(100dvh-72px)] md:px-6 lg:hidden">
              <ul className="flex flex-1 flex-col justify-center py-4">
                {navLinks.map((link) => {
                  const on = pathname === link.href || pathname.startsWith(link.href + "/");
                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className={cn("flex min-h-[56px] items-center font-display text-[2.6rem] font-extrabold uppercase leading-none", on ? "text-primary" : "text-white")}
                        onClick={() => setOpen(false)}
                        aria-current={on ? "page" : undefined}
                      >
                        <T en={link.en} hi={link.hi} />
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <div className="grid grid-cols-2 gap-2.5">
                <Link href={enq.quoteHref} onClick={() => setOpen(false)} className="btn btn-main col-span-2">
                  <T en="Get a quote" hi="कोटेशन पाएँ" />
                </Link>
                <a href={telHref(site.phone)} onClick={() => trackCallClick("navbar_mobile")} className="btn text-white">
                  <T en="Call" hi="कॉल करें" />
                </a>
                <a href={getWhatsAppLink(site.whatsapp, enq.waText)} onClick={() => trackWhatsAppClick("navbar_mobile")} target="_blank" rel="noopener noreferrer" className="btn text-white">
                  <T en="WhatsApp" hi="व्हाट्सएप" />
                </a>
              </div>
            </div>
          )}
        </div>
      </header>
    </>
  );
}
