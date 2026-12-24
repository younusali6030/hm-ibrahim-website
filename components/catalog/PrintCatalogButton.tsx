"use client";

import { T } from "@/lib/i18n";

export function PrintCatalogButton() {
  return (
    <button
      onClick={() => window.print()}
      className="btn btn-main"
    >
      <T en="Download or print as PDF" hi="डाउनलोड / पीडीएफ़ के रूप में प्रिंट करें" />
    </button>
  );
}
