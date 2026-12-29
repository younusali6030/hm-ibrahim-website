"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { useT } from "@/lib/i18n";

/** Copies a text we wrote (never one a visitor typed). `id` names it in the reports. */
export function CopyButton({ text, id, label, className = "btn" }: { text: string; id: string; label: string; className?: string }) {
  const t = useT();
  const [state, setState] = useState<"" | "ok" | "no">("");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("ok");
      trackEvent("resource_share", { item_id: id, method: "copy" });
    } catch {
      setState("no");
    }
  };
  return (
    <>
      <button type="button" className={className} onClick={copy}>
        {state === "ok" ? <Check className="h-5 w-5" aria-hidden /> : <Copy className="h-5 w-5" aria-hidden />}
        {state === "ok" ? t("Copied", "कॉपी हो गया") : label}
      </button>
      <span role="status" className={state === "no" ? "quiet" : "sr-only"}>
        {state === "ok" ? t("Copied", "कॉपी हो गया") : state === "no" ? t("Your browser did not allow copying. Select the text and copy it.", "ब्राउज़र ने कॉपी नहीं करने दिया। लिखावट चुनकर कॉपी कीजिए।") : ""}
      </span>
    </>
  );
}
