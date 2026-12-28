import Link from "@/components/LocaleLink";
import { siteHi } from "@/content/hi/site";
import { site } from "@/content/site";
import { quoteLink } from "@/lib/enquiry";
import { tt, type Lang } from "@/lib/locale";

/**
 * What a buyer wants settled before asking: small lots, bulk, delivery, payment. Only what the site already states
 * (content/faqs.ts, content/services.ts, content/site.ts). What is not on file is a question to ask, not a promise.
 */
export function Ordering({ slug, category, lang }: { slug: string; category: string; lang: Lang }) {
  const t = tt(lang);
  const heavy = category === "structural-items";
  const reach = lang === "hi" ? siteHi.orderReach : site.orderReach;
  const rows: [string, string][] = [
    [
      t("Small quantity", "थोड़ा माल"),
      t("Yes, we sell retail and walk-in buyers are welcome. The minimum order varies by product, so tell us how much you need.", "जी हाँ, हम रिटेल में भी देते हैं और आप सीधे दुकान पर आ सकते हैं। कम से कम कितना लेना होगा, यह उत्पाद पर निर्भर है, इसलिए अपनी मात्रा बताइए।"),
    ],
    [
      t("What decides the rate", "रेट किससे तय होता है"),
      t("The size, the brand and how much you take. Send these and we call back with the rate.", "साइज़, ब्रांड और मात्रा से। ये भेज दीजिए, हम रेट के साथ कॉल करेंगे।"),
    ],
    [
      t("Not sure of the size", "साइज़ पक्का नहीं है"),
      t("Send a photo on WhatsApp, or tell us what the work is. We will help you choose.", "व्हाट्सएप पर फ़ोटो भेजिए, या काम बताइए। सही साइज़ चुनने में हम मदद करेंगे।"),
    ],
    [
      t("Delivery or pickup", "डिलीवरी या पिकअप"),
      `${reach} ${
        heavy
          ? t("Or collect it from our Loha Mandi or New Loha Mandi warehouse.", "या हमारे लोहा मंडी या न्यू लोहा मंडी गोदाम से खुद ले जाइए।")
          : t("Or collect it from our Siyaganj shop.", "या हमारी सियागंज की दुकान से खुद ले जाइए।")
      }`,
    ],
    [
      t("Payment and bill", "भुगतान और बिल"),
      t("Cash, cheque or bank transfer. If you need a GST bill, say so when you ask for the rate.", "नकद, चेक या बैंक ट्रांसफर। GST बिल चाहिए तो रेट पूछते समय बता दीजिए।"),
    ],
  ];
  return (
    <>
      <dl className="sheet order">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <Link href={quoteLink({ product: slug, category, need: "wholesale" })} className="btn" data-bulk="">
        {t("Ask for the wholesale rate", "थोक भाव पूछें")}
      </Link>
    </>
  );
}
