"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { getList } from "@/lib/quoteList";
import { QUOTE_EVENT, quoteReady } from "./open";

// Loads on first use, so it costs nothing on a visit that never collects a list.
const QuoteDrawer = dynamic(() => import("./QuoteDrawer").then((m) => m.QuoteDrawer), { ssr: false });

/** Listens for the buttons that open the quotation list. Mounted once in the layout. */
export function QuoteHost() {
  const [used, setUsed] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const show = (source: string) => {
      setUsed(true);
      setOpen(true);
      trackEvent("quote_view", { source, item_count: getList().items.length });
    };
    const onOpen = (e: Event) => show((e as CustomEvent<string>).detail);
    window.addEventListener(QUOTE_EVENT, onOpen);
    const early = quoteReady(true);
    if (early !== null) show(early);
    return () => {
      quoteReady(false);
      window.removeEventListener(QUOTE_EVENT, onOpen);
    };
  }, []);

  return used ? <QuoteDrawer open={open} onOpenChange={setOpen} /> : null;
}
