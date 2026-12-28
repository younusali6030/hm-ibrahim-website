/**
 * Copy of /indore/rate-list, the one page that lists every rate (TASK-039). It owns "price list", "rate list" and
 * "loha mandi bhav" (docs/seo/keyword-map.md); "sariya rate today Indore" stays with /indore/tmt-bars. Every figure
 * comes in from lib/prices.ts through the page, so no price is typed here and none outlives its date.
 */
import type { Bi } from "@/lib/sizeTables";

const b = (en: string, hi: string): Bi => ({ en, hi });

export const rateList = {
  title: b("Iron & Hardware Price List, Indore: Loha Mandi Bhav", "इंदौर लोहा मंडी भाव: सरिया, जाली, तार की रेट लिस्ट"),
  description: b(
    "Price list from a Siyaganj shop in Indore: approximate rates for sariya, angles, pipes, wire, jali, nails and tools, and what common sizes come to.",
    "इंदौर के सियागंज की दुकान की रेट लिस्ट: सरिया, एंगल, पाइप, तार, जाली, कील और औज़ारों के अनुमानित रेट, और आम साइज़ की लागत।",
  ),
  h1: b("Iron, wire and hardware price list, Indore", "इंदौर लोहा मंडी भाव और हार्डवेयर रेट लिस्ट"),
  crumb: b("Price list", "रेट लिस्ट"),
};

/** One checked market rate, already written out in the page's language. Rates too old to show are left out by the page. */
type Market = { name: string; rate: string; date: string };

/** The questions under the list. The first answers "today's bhav" with how to get it; a figure only ever follows with its date. */
export function rateListFaqs(checked: Market[], phone: string, hi: boolean): { question: string; answer: string }[] {
  const list = checked.map((m) => (hi ? `${m.name} लगभग ${m.rate} प्रति किलो (${m.date})` : `${m.name} about ${m.rate} per kg (${m.date})`)).join(", ");
  return hi
    ? [
        {
          question: "इंदौर लोहा मंडी का आज का भाव कैसे पता करें?",
          answer: `भाव बाज़ार के साथ बदलता है, इसलिए आज के रेट के लिए ${phone} पर कॉल या व्हाट्सएप कीजिए और आइटम, साइज़ और मात्रा बताइए।${list ? ` पिछली बार देखे गए बाज़ार भाव: ${list}। यह बाज़ार का अनुमान है, हमारा कोटेशन नहीं।` : ""}`,
        },
        {
          question: "क्या ये रेट पक्के हैं?",
          answer: "नहीं, ये अनुमानित रेट हैं। पक्का रेट साइज़, क्वालिटी, ब्रांड और मात्रा से तय होता है, और स्टील का भाव महीने के बीच भी बदल जाता है। आइटम, साइज़ और मात्रा भेजिए, हम पक्का रेट बता देंगे।",
        },
        {
          question: "प्रति वर्ग मीटर के रेट को प्रति वर्ग फीट में कैसे बदलें?",
          answer: "10.76 से भाग दीजिए। ₹100 प्रति वर्ग मीटर वाली जाली लगभग ₹9.3 प्रति वर्ग फीट की हुई। प्रति मीटर के रेट को 3.28 से भाग देने पर एक रनिंग फीट का रेट निकलता है।",
        },
        {
          question: "क्या थोक के लिए अलग रेट लिस्ट है?",
          answer: "नहीं। रिटेल और थोक, दोनों एक ही काउंटर से होते हैं। बड़े ऑर्डर के लिए मात्रा के साथ पूरी सूची भेजिए, हम उसी मात्रा का रेट बताएँगे।",
        },
        {
          question: "यह लिस्ट कब बदलती है?",
          answer: "सरिया, चेन लिंक जाली और परफोरेटेड शीट के बाज़ार भाव के साथ वह तारीख लिखी रहती है जिस दिन भाव देखा गया, और 45 दिन से पुराना भाव हटा दिया जाता है। बाकी रेट अनुमानित हैं और उन पर तारीख नहीं है, इसलिए खरीदने से पहले पूछ लीजिए।",
        },
      ]
    : [
        {
          question: "How do I get today's loha mandi bhav in Indore?",
          answer: `The bhav moves with the market, so call or WhatsApp ${phone} for today's rate and give the item, size and quantity.${list ? ` Market rates when last checked: ${list}. These are market estimates, not our quote.` : ""}`,
        },
        {
          question: "Are these the final rates?",
          answer: "No, they are approximate. The size, the quality, the brand and the quantity decide the final rate, and steel can move within the month. Send the item, size and quantity and we will quote the exact rate.",
        },
        {
          question: "How do I turn a rate per square metre into a rate per square foot?",
          answer: "Divide it by 10.76. A mesh at ₹100 per sq m is about ₹9.3 per sq ft. To turn a rate per metre into a rate per running foot, divide it by 3.28.",
        },
        {
          question: "Is there a separate wholesale price list?",
          answer: "No. We sell retail and wholesale from the same counter. For a large order send the full list with quantities, and we quote the rate for that quantity.",
        },
        {
          question: "How often does the list change?",
          answer: "The market rates of sariya, chain link jali and perforated sheet carry the day they were checked, and one checked more than 45 days ago is taken off. The other rates are approximate and carry no date, so ask before you buy.",
        },
      ];
}
