"use client";

import { trackEvent } from "@/lib/analytics";
import { T } from "@/lib/i18n";

export function PrintCatalogButton() {
  return (
    <button
      onClick={() => {
        trackEvent("catalog_download", { method: "print", source: "catalog_page" });
        window.print();
      }}
      className="btn btn-main"
    >
      <T en="Download or print as PDF" hi="डाउनलोड / पीडीएफ़ के रूप में प्रिंट करें" />
    </button>
  );
}
