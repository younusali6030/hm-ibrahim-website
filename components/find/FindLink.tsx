"use client";

import type { ReactNode } from "react";
import Link from "@/components/LocaleLink";
import { openFind, warmFind } from "./open";

/** A real link to the products page that opens the quick search instead when scripts are running. */
export function FindLink({ query = "", label, className, children }: { query?: string; label?: string; className?: string; children: ReactNode }) {
  return (
    <Link
      href={query ? `/products#${new URLSearchParams({ q: query })}` : "/products"}
      prefetch={false}
      className={className}
      aria-label={label}
      onPointerDown={warmFind}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        openFind(query);
      }}
    >
      {children}
    </Link>
  );
}
