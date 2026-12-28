"use client";

import { useEffect } from "react";
import { trackEvent } from "./analytics";

/**
 * One event when the visitor stops typing, not one per letter. What was typed is never sent: people paste phone
 * numbers and names into search boxes. Only how long it was and how much it found.
 */
export function useSearchEvents(query: string, results: number, source: string, ready = true) {
  const q = query.trim();
  useEffect(() => {
    if (!ready || q.length < 2) return;
    const id = window.setTimeout(() => trackEvent(results ? "product_search" : "search_no_results", { source, result_count: results, query_length: q.length }), 1200);
    return () => window.clearTimeout(id);
  }, [q, results, source, ready]);
}
