"use client";

import type { ReactNode } from "react";
import { LangProvider, type Lang } from "@/lib/i18n";
import { EmbedHome } from "./ResultTools";

/** Tells the calculator inside that it stands on someone else's page: no quotation list there, and sharing gives our guide. */
export function EmbedFrame({ lang, home, children }: { lang: Lang; home: string; children: ReactNode }) {
  return (
    <LangProvider lang={lang}>
      <EmbedHome value={home}>{children}</EmbedHome>
    </LangProvider>
  );
}
