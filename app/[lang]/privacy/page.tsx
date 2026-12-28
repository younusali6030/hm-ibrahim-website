import type { Metadata } from "next";
import { buildPageMeta } from "@/lib/seo";
import { site } from "@/content/site";
import { baseUrl } from "@/lib/site";
import Link from "@/components/LocaleLink";
import { PageHero } from "@/components/site/PageHero";
import "@/components/blog/article.css";
import { tt, type Lang } from "@/lib/locale";
import { siteHi } from "@/content/hi/site";

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params;
  return buildPageMeta({
    lang: params.lang as Lang,
    title: "Privacy Policy",
    description: `Privacy Policy for the ${site.name} website: what we collect when you write to us, and how we use it.`,
    path: "privacy",
  });
}

export default async function PrivacyPage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params;
  const lang = params.lang as Lang;
  const t = tt(lang);
  const hi = lang === "hi";
  const name = hi ? siteHi.name : site.name;
  return (
    <>
      <PageHero
        title={t("Privacy Policy", "गोपनीयता नीति")}
        lede={t("What we collect when you write to us through this site, and what we do with it.", "इस साइट के ज़रिए आप हमें लिखते हैं तो हम क्या जानकारी लेते हैं, और उसका क्या करते हैं।")}
      />
      <div className="surface-light hm-sec">
      <div className="page-container">
      <div className="blog-prose">
        <p>
          {hi ? (
            <>
              यह गोपनीयता नीति <strong>{name}</strong> की वेबसाइट पर लागू होती है और बताती है कि आप हमारी साइट इस्तेमाल करते हैं या हमसे संपर्क करते हैं तो हम आपकी जानकारी कैसे लेते, इस्तेमाल करते और सुरक्षित रखते हैं।
            </>
          ) : (
            <>
              This privacy policy applies to the website of <strong>{name}</strong> and describes how we collect, use, and protect your information when you use our site or contact us.
            </>
          )}
        </p>

        <h2>{t("Information we collect", "हम कौन-सी जानकारी लेते हैं")}</h2>
        <p>
          {t(
            "When you submit a quote request or contact form, we collect the information you provide, such as name, phone number, town, products and sizes, and message. Email, PIN code, business name and customer type are optional. We use this only to respond to your enquiry and conduct our business.",
            "जब आप कोटेशन अनुरोध या संपर्क फ़ॉर्म भेजते हैं, तो आपकी दी हुई जानकारी, जैसे नाम, फ़ोन नंबर, शहर, प्रोडक्ट और साइज़, और संदेश, हम लेते हैं। ईमेल, पिन कोड, दुकान या कंपनी का नाम और ग्राहक का प्रकार देना ज़रूरी नहीं है। इसका उपयोग हम सिर्फ़ आपकी पूछताछ का जवाब देने और अपना कामकाज चलाने के लिए करते हैं।"
          )}
        </p>

        <h2>{t("How we use your information", "आपकी जानकारी का हम कैसे उपयोग करते हैं")}</h2>
        <p>
          {t(
            "We use the information you provide to respond to quote requests, contact enquiries, and for internal business purposes. We do not sell your personal information to third parties.",
            "आपकी दी हुई जानकारी हम कोटेशन अनुरोध और पूछताछ का जवाब देने और अपने भीतरी कामकाज के लिए इस्तेमाल करते हैं। हम आपकी निजी जानकारी तीसरे पक्ष को नहीं बेचते।"
          )}
        </p>

        <h2>{t("Cookies and analytics", "कुकीज़ और एनालिटिक्स")}</h2>
        <p>
          {t(
            "We use Google Analytics to count visits and see which pages help buyers. It stays in a no-cookie mode until you press Allow in the banner; your choice is saved in your browser and you can clear it by clearing site data. Without your permission Google only receives anonymous, cookie-free pings. The site also keeps your landing page and where you came from in your browser for the visit, and sends them with a quote request so we know which page brought you. If you press Allow, your first visit is remembered the same way for later visits.",
            "हम विज़िट गिनने और यह देखने के लिए गूगल एनालिटिक्स इस्तेमाल करते हैं कि कौन से पेज खरीदारों के काम आते हैं। जब तक आप बैनर में 'अनुमति दें' नहीं दबाते, यह बिना कुकीज़ वाले मोड में रहता है; आपकी पसंद आपके ब्राउज़र में सेव होती है और साइट डेटा साफ़ करके हटाई जा सकती है। अनुमति के बिना गूगल को केवल बिना पहचान वाले, कुकी-रहित संकेत मिलते हैं। साइट विज़िट के दौरान आपका लैंडिंग पेज और आप कहाँ से आए, यह आपके ब्राउज़र में रखती है और कोटेशन अनुरोध के साथ भेजती है, ताकि हमें पता चले कि आप किस पेज से आए। 'अनुमति दें' दबाने पर आपकी पहली विज़िट भी इसी तरह आगे के लिए याद रखी जाती है।"
          )}
        </p>

        <h2>{t("Your quotation list", "आपकी कोटेशन लिस्ट")}</h2>
        <p>
          {t(
            "The products and sizes you add to a quotation stay in your own browser for up to 30 days, and a half-filled form for one day. We see them only when you send the form or the WhatsApp message. You can remove any product from the list, and the list is cleared once your request has reached us.",
            "कोटेशन में जोड़े हुए प्रोडक्ट और साइज़ आपके अपने ब्राउज़र में 30 दिन तक रहते हैं, और अधूरा भरा फ़ॉर्म एक दिन तक। हमें वे तभी दिखते हैं जब आप फ़ॉर्म या व्हाट्सएप संदेश भेजते हैं। आप लिस्ट से कोई भी प्रोडक्ट हटा सकते हैं, और अनुरोध हम तक पहुँचते ही लिस्ट खाली हो जाती है।"
          )}
        </p>

        <h2>{t("Contact", "संपर्क")}</h2>
        <p>
          {t("For any questions about this privacy policy or your data, contact us at", "इस गोपनीयता नीति या अपने डेटा के बारे में किसी भी सवाल के लिए हमसे यहाँ संपर्क करें:")} {site.email} {t("or", "या")} {site.phone}.
        </p>

        <p className="mt-8">
          <Link href="/" className="link">
            {t("Back to home", "होम पर वापस जाएँ")}
          </Link>
        </p>
      </div>
      </div>
      </div>
    </>
  );
}
