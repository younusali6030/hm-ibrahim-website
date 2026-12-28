"use client";

import { MapPin, MessageCircle } from "lucide-react";
import Link from "@/components/LocaleLink";
import { mapsUrl, ShopStatus } from "@/components/visit/VisitUs";
import { site } from "@/content/site";
import { useT } from "@/lib/i18n";
import { getWhatsAppLink } from "@/lib/utils";
import "./calc.css";

/** In the Siyaganj market guide: ask before travelling, then find the shop. */
export function VisitShop() {
  const t = useT();
  return (
    <aside className="gask" data-track="guide_visit" aria-label={t("Before you travel", "आने से पहले")}>
      <p className="gask-h">{t("Coming to Siyaganj? Ask first.", "सियागंज आ रहे हैं? पहले पूछ लीजिए।")}</p>
      <p>{t("Send your list and we tell you what is in stock before you travel. We are at 60 Siyaganj Main Road, opposite Tijori Gali.", "अपनी लिस्ट भेजिए, निकलने से पहले हम बता देंगे कि क्या स्टॉक में है। हम 60, सियागंज मेन रोड पर, तिजोरी गली के सामने हैं।")}</p>
      <ShopStatus className="mt-2" />
      <div className="gask-go">
        <a
          href={getWhatsAppLink(site.whatsapp, t("Hello HM Ibrahim & Co., I plan to visit your Siyaganj shop. Do you have this in stock? ", "नमस्ते एचएम इब्राहिम एंड कंपनी, मुझे आपकी सियागंज की दुकान पर आना है। क्या यह माल स्टॉक में है? "))}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-main"
          data-visit=""
        >
          <MessageCircle className="h-5 w-5" aria-hidden />
          {t("Ask before you come", "आने से पहले पूछें")}
          <span className="sr-only"> {t("(opens WhatsApp in a new tab)", "(व्हाट्सएप नए टैब में खुलेगा)")}</span>
        </a>
        <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="btn">
          <MapPin className="h-5 w-5" aria-hidden />
          {t("Get directions", "रास्ता देखें")}
          <span className="sr-only"> {t("(opens Google Maps in a new tab)", "(गूगल मैप्स नए टैब में खुलेगा)")}</span>
        </a>
        <Link href="/products" className="link">
          {t("See what we sell", "हमारा सामान देखिए")}
        </Link>
      </div>
    </aside>
  );
}

/** In the weldmesh or chain link guide: both products, and a way to ask for someone who cannot decide. */
export function WhichMesh() {
  const t = useT();
  return (
    <aside className="gask" data-track="guide_which_mesh" aria-label={t("Which one do you need?", "आपको कौन सी चाहिए?")}>
      <p className="gask-h">{t("Still not sure which one?", "अब भी पक्का नहीं कि कौन सी?")}</p>
      <p>{t("Tell us where it goes, the length and the height. We will say which one suits the work.", "बताइए कहाँ लगानी है, कितनी लंबाई और ऊँचाई चाहिए। हम बता देंगे कि उस काम के लिए कौन सी ठीक है।")}</p>
      <div className="gask-go">
        <a
          href={getWhatsAppLink(site.whatsapp, t("Hello HM Ibrahim & Co., I am not sure whether I need welded mesh or chain link.\nWhere it goes: \nLength and height: ", "नमस्ते एचएम इब्राहिम एंड कंपनी, मुझे पक्का नहीं कि वेल्डेड जाली चाहिए या चेन लिंक।\nकहाँ लगानी है: \nलंबाई और ऊँचाई: "))}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-main"
        >
          <MessageCircle className="h-5 w-5" aria-hidden />
          {t("Ask which one", "पूछिए कौन सी")}
          <span className="sr-only"> {t("(opens WhatsApp in a new tab)", "(व्हाट्सएप नए टैब में खुलेगा)")}</span>
        </a>
        <Link href="/products/gi-weldmesh" className="link">
          {t("GI weldmesh sizes", "जीआई वेल्डमेश के साइज़")}
        </Link>
        <Link href="/products/chain-link-fencing" className="link">
          {t("Chain link sizes", "चेन लिंक जाली के साइज़")}
        </Link>
      </div>
    </aside>
  );
}
