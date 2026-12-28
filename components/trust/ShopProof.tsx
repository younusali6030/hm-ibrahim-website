"use client";

import { Star } from "lucide-react";
import { site } from "@/content/site";
import { useT } from "@/lib/i18n";

/** One line of proof beside a decision: the shop's own Google rating (content/site.ts), linked so it can be checked. */
export function ShopProof({ className = "" }: { className?: string }) {
  const t = useT();
  const { rating, reviewCount, profileUrl } = site.googleReview;
  return (
    <p className={`proof ${className}`}>
      <Star className="h-5 w-5 shrink-0" aria-hidden fill="currentColor" />
      <span>
        <a href={profileUrl} target="_blank" rel="noopener noreferrer" className="link">
          {t(`${rating} on Google from ${reviewCount} reviews`, `गूगल पर ${rating}, ${reviewCount} रिव्यू`)}
          <span className="sr-only"> {t("(opens in a new tab)", "(नए टैब में खुलेगा)")}</span>
        </a>{" "}
        {t("Siyaganj, Indore, since 1939.", "सियागंज, इंदौर, 1939 से।")}
      </span>
    </p>
  );
}
