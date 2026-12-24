"use client";

import { useState } from "react";
import { flowReview } from "@/lib/reviewText";

/** Above this many characters a review is cut to nine lines with a toggle. Only one review is that long today. */
const LONG = 400;

/** A Google review in the customer's own words, shown whole. Their line breaks run on (lib/reviewText.ts). */
export function ReviewQuote({ text, more, less }: { text: string; more: string; less: string }) {
  const [open, setOpen] = useState(false);
  const long = text.length > LONG;
  return (
    <div>
      <blockquote
        lang="en"
        className={
          "text-[15px] leading-relaxed text-foreground/90 " + (long && !open ? "line-clamp-[9]" : "")
        }
      >
        {flowReview(text)}
      </blockquote>
      {long && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="mt-1 inline-flex min-h-[44px] items-center text-sm font-semibold text-foreground underline underline-offset-4 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {open ? less : more}
        </button>
      )}
    </div>
  );
}
