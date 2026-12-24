import type { Metadata } from "next";
import { reels, reelText } from "@/content/reels";
import { buildPageMeta, pageUrl } from "@/lib/seo";
import { tt, type Lang } from "@/lib/locale";
import { itemList } from "@/lib/schema";
import { SeoJsonLd } from "@/components/SeoJsonLd";
import { PageHero } from "@/components/site/PageHero";
import { ClosingBand } from "@/components/site/ClosingBand";
import { ReelGrid } from "@/components/video/ReelGrid";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata(props: Props): Promise<Metadata> {
  const lang = (await props.params).lang as Lang;
  return buildPageMeta({
    lang,
    path: "videos",
    title: "Shop Videos: Wire, Mesh, Jali and Nails, Indore",
    description:
      "Short videos filmed at HM Ibrahim & Co, Siyaganj, Indore: kabootar jali, mosquito net, binding wire, FRP bars, weldmesh, nails and customers on camera.",
    hi: {
      title: "दुकान के वीडियो: तार, जाली और कीलें, इंदौर",
      description: "एचएम इब्राहिम एंड कंपनी, सियागंज, इंदौर में फ़िल्माए छोटे वीडियो: कबूतर जाली, मच्छर जाली, बाइंडिंग तार, एफआरपी बार, वेल्डमेश, कीलें और ग्राहक।",
    },
  });
}

export default async function VideosPage(props: Props) {
  const lang = (await props.params).lang as Lang;
  const t = tt(lang);
  return (
    <>
      <SeoJsonLd
        data={itemList(
          t("Videos from HM Ibrahim & Co, Siyaganj, Indore", "एचएम इब्राहिम एंड कंपनी, सियागंज, इंदौर के वीडियो"),
          reels.map((r) => ({ name: reelText(r, lang).title, url: pageUrl(`videos/${r.id}`, lang) }))
        )}
        lang={lang}
      />
      <PageHero
        title={t("See it before you buy it", "खरीदने से पहले देख लीजिए")}
        lede={t(
          "Real stock and real customers, filmed at our counter on Siyaganj Main Road, Indore. Each video has its own page with the product it shows.",
          "असली माल और असली ग्राहक, सियागंज मेन रोड, इंदौर के हमारे काउंटर पर फ़िल्माए गए। हर वीडियो का अपना पेज है, उसमें दिखे उत्पाद के साथ।"
        )}
      />
      <section className="surface-dark pb-6 pt-4 md:pt-0" aria-label={t("All videos", "सभी वीडियो")}>
        <div className="page-container">
          <ReelGrid reels={reels} lang={lang} eager={2} />
        </div>
      </section>
      <ClosingBand headingId="close-heading" heading={t("Come to the counter", "काउंटर पर आइए")} seam={false} />
    </>
  );
}
