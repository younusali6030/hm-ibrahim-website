import { MessageCircle } from "lucide-react";
import Link from "@/components/LocaleLink";
import { site } from "@/content/site";
import { tt, type Lang } from "@/lib/locale";
import { getWhatsAppLink } from "@/lib/utils";

export function SendList({ lang }: { lang: Lang }) {
  const t = tt(lang);
  const steps = [
    [t("Tell us the item, size and quantity", "सामान, साइज़ और मात्रा बताइए"), t("On this site, on WhatsApp or by phone.", "साइट पर, व्हाट्सएप पर या फ़ोन पर।")],
    [t("We check stock and call you back", "हम स्टॉक देखकर वापस कॉल करते हैं"), t("With the rate, during shop hours.", "रेट के साथ, दुकान के समय में।")],
    [t("Pick up, or ask for delivery", "दुकान से ले जाइए, या डिलीवरी पूछिए"), t("Orders accepted across India; delivery arrangements confirmed with each quotation.", "पूरे भारत से ऑर्डर लेते हैं; डिलीवरी की व्यवस्था हर कोटेशन के साथ पक्की होती है।")],
  ];
  return (
    <section className="surface-dark hm-sec send" aria-labelledby="cta-heading">
      <div className="page-container send-in">
        <div>
          <h2 id="cta-heading">{t("Send us your list", "अपनी सूची भेजिए")}</h2>
          <p>{t("One roll or a truckload.", "एक रोल हो या पूरा ट्रक।")}</p>
          <div className="hm-links">
            <Link href="/contact" className="btn btn-main">
              {t("Get a quote", "कोटेशन पाएँ")}
            </Link>
            <a
              href={getWhatsAppLink(site.whatsapp, t("Hi, I'm interested in your products. Please share prices and availability.", "नमस्ते, मुझे आपके उत्पादों में रुचि है। कृपया भाव और उपलब्धता बताइए।"))}
              target="_blank"
              rel="noopener noreferrer"
              className="btn"
            >
              <MessageCircle className="h-5 w-5" aria-hidden />
              {t("WhatsApp us", "व्हाट्सएप करें")}
              <span className="sr-only"> {t("(opens in a new tab)", "(नए टैब में खुलेगा)")}</span>
            </a>
          </div>
        </div>
        <ol>
          {steps.map(([a, b]) => (
            <li key={a}>
              <b>{a}</b>
              <span>{b}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
