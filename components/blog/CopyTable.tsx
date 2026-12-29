"use client";

import { useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { useT } from "@/lib/i18n";

/** Under a table of figures in a guide: copies it so that it pastes into Excel or a message as a table, with its source. */
export function CopyTable() {
  const t = useT();
  const box = useRef<HTMLParagraphElement>(null);
  const [state, setState] = useState<"" | "ok" | "no">("");
  const copy = async () => {
    // The hint of a table that scrolls may stand between the table and this button.
    let at = box.current?.previousElementSibling;
    while (at && !at.querySelector("table")) at = at.previousElementSibling;
    const table = at?.querySelector("table");
    if (!table) return;
    const rows = [...table.rows].map((r) => [...r.cells].map((c) => c.textContent?.trim() ?? "").join("\t"));
    const source = `${t("Source", "स्रोत")}: HM Ibrahim & Co, ${window.location.origin}${window.location.pathname}`;
    try {
      await navigator.clipboard.writeText(`${rows.join("\n")}\n${source}`);
      setState("ok");
      trackEvent("resource_share", { item_id: `table:${window.location.pathname.split("/").pop()}`, method: "copy" });
    } catch {
      setState("no");
    }
  };
  return (
    <p className="copy-table" ref={box}>
      <button type="button" onClick={copy}>
        {state === "ok" ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
        {state === "ok" ? t("Copied, paste it in Excel", "कॉपी हो गया, Excel में पेस्ट कीजिए") : t("Copy this table", "यह तालिका कॉपी कीजिए")}
      </button>
      <span role="status" className={state === "no" ? "" : "sr-only"}>
        {state === "no" ? t("Your browser did not allow copying.", "ब्राउज़र ने कॉपी नहीं करने दिया।") : state === "ok" ? t("Table copied", "तालिका कॉपी हो गई") : ""}
      </span>
    </p>
  );
}
