"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { FIND_EVENT, findReady } from "./open";

// The dialog and its data load on first use, so they cost nothing on a normal visit.
const FindDialog = dynamic(() => import("./FindDialog").then((m) => m.FindDialog), { ssr: false });

/** Listens for the search buttons, Ctrl/Cmd+K and "/". Mounted once in the layout. */
export function FindHost() {
  const [used, setUsed] = useState(false);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const show = (q: string) => {
      setQuery(q);
      setUsed(true);
      setOpen(true);
    };
    const onFind = (e: Event) => show((e as CustomEvent<string>).detail ?? "");
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const typing = !!el?.closest("input, textarea, select, [contenteditable='true']");
      if ((e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey)) {
        e.preventDefault();
        show("");
      }
    };
    window.addEventListener(FIND_EVENT, onFind);
    window.addEventListener("keydown", onKey);
    const early = findReady(true);
    if (early !== null) show(early);
    return () => {
      findReady(false);
      window.removeEventListener(FIND_EVENT, onFind);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return used ? <FindDialog open={open} onOpenChange={setOpen} initialQuery={query} /> : null;
}
