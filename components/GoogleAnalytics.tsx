"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { analyticsAllowed, trackPageView } from "@/lib/analytics";
import { captureLanding, keepFirstTouch } from "@/lib/attribution";
import { CONSENT_EVENT } from "@/lib/consent";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export function GoogleAnalytics() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname) captureLanding(pathname);
    if (GA_ID && pathname) trackPageView(pathname);
  }, [pathname]);

  useEffect(() => {
    const onChoice = () => keepFirstTouch();
    window.addEventListener(CONSENT_EVENT, onChoice);
    return () => window.removeEventListener(CONSENT_EVENT, onChoice);
  }, []);

  // gtag.js (~180 KB, ~120 ms of main-thread time) loads on the first touch, key or scroll, or after 8 s idle.
  // The inline stub below queues every event meanwhile, so nothing is lost; only a visit that ends with no input
  // inside 8 s is not counted.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!GA_ID || ready) return;
    // Preview and local copies never load Google's script (lib/analytics.ts).
    const go = () => analyticsAllowed() && setReady(true);
    const events = ["pointerdown", "keydown", "scroll", "touchstart"] as const;
    events.forEach((e) => window.addEventListener(e, go, { once: true, passive: true }));
    const timer = window.setTimeout(go, 8000);
    return () => {
      events.forEach((e) => window.removeEventListener(e, go));
      window.clearTimeout(timer);
    };
  }, [ready]);

  if (!GA_ID) return null;

  return (
    <>
      {ready && (
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      )}
      {/* Tiny inline stub: gtag() exists straight away and queues events, so nothing is lost while gtag.js loads late. */}
      <Script id="ga-config" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          var c; try { c = localStorage.getItem('hm-consent'); } catch (e) {}
          gtag('consent', 'default', { analytics_storage: c === 'granted' ? 'granted' : 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
          gtag('js', new Date());
          gtag('config', '${GA_ID}', { send_page_view: false });
        `}
      </Script>
    </>
  );
}
