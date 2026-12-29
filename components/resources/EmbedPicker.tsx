"use client";

import { useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { useT } from "@/lib/i18n";

type Option = { id: string; name: string; code: string; view: string };

export function EmbedPicker({ options }: { options: Option[] }) {
  const t = useT();
  const [id, setId] = useState(options[0].id);
  const o = options.find((x) => x.id === id) ?? options[0];
  return (
    <div className="res-embed">
      <label>
        {t("Calculator", "कैलकुलेटर")}
        <select value={id} onChange={(e) => setId(e.target.value)}>
          {options.map((x) => (
            <option key={x.id} value={x.id}>
              {x.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t("Code to paste", "पेस्ट करने का कोड")}
        <textarea readOnly rows={5} value={o.code} spellCheck={false} onFocus={(e) => e.target.select()} />
      </label>
      <p>
        <CopyButton key={o.id} text={o.code} id={`embed:${o.id}`} label={t("Copy the code", "कोड कॉपी कीजिए")} />
        <a href={o.view} target="_blank" rel="noopener nofollow" className="link">
          {t("See how it looks", "देखिए कैसा दिखेगा")}
          <span className="sr-only"> {t("(opens in a new tab)", "(नए टैब में खुलेगा)")}</span>
        </a>
      </p>
    </div>
  );
}
