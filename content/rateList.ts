/**
 * Copy of /indore/rate-list, the one page that lists every rate (TASK-039). It owns "price list", "rate list" and
 * "loha mandi bhav" (docs/seo/keyword-map.md); "sariya rate today Indore" stays with /indore/tmt-bars. Every figure
 * comes in from content/prices.json through the page, so no price is typed here.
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

type Market = { rate: string; date: string };

/** The questions under the list. The market rates and dates are passed in, already written out in the page's language. */
export function rateListFaqs(m: { sariya: Market; jali: Market; sheet: Market }, phone: string, hi: boolean): { question: string; answer: string }[] {
  return hi
    ? [
        {
          question: "इंदौर लोहा मंडी में आज का भाव क्या है?",
          answer: `सरिया लगभग ${m.sariya.rate} प्रति किलो (${m.sariya.date}), चेन लिंक जाली लगभग ${m.jali.rate} प्रति किलो (${m.jali.date}) और एमएस परफोरेटेड शीट लगभग ${m.sheet.rate} प्रति किलो (${m.sheet.date})। यह बाज़ार का अनुमान है, हमारा कोटेशन नहीं। आज के रेट के लिए ${phone} पर कॉल या व्हाट्सएप कीजिए।`,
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
          answer: "सरिया, चेन लिंक जाली और परफोरेटेड शीट का बाज़ार भाव हम हर महीने देखते हैं और उसकी तारीख साथ लिखते हैं। बाकी रेट अनुमानित हैं और उन पर तारीख नहीं है, इसलिए खरीदने से पहले पूछ लीजिए।",
        },
      ]
    : [
        {
          question: "What is the loha mandi bhav in Indore today?",
          answer: `Sariya is about ${m.sariya.rate} per kg (${m.sariya.date}), chain link jali about ${m.jali.rate} per kg (${m.jali.date}) and MS perforated sheet about ${m.sheet.rate} per kg (${m.sheet.date}). These are market estimates, not our quote. For today's rate, call or WhatsApp ${phone}.`,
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
          answer: "We check the market rates of sariya, chain link jali and perforated sheet every month and print the date beside each. The other rates are approximate and carry no date, so ask before you buy.",
        },
      ];
}
