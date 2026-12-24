import Image from "next/image";
import Link from "@/components/LocaleLink";
import type { BlogPost } from "@/content/blog/posts";
import { tt, type Lang } from "@/lib/locale";

/** Counter names buyers search for, each linked to the page that owns the term (docs/seo/keyword-map.md). */
const OFTEN_ASKED: { href: string; en: string; hi: string }[] = [
  { href: "/products/mosquito-net", en: "Mosquito net (machhar jali)", hi: "मच्छर जाली" },
  { href: "/products/ss-fine-mesh", en: "SS fine mesh", hi: "एसएस फाइन मेश" },
  { href: "/indore/perforated-sheets", en: "Perforated sheet (chaddar jali)", hi: "चादर जाली (परफोरेटेड शीट)" },
  { href: "/products/ms-perforated-sheet", en: "MS perforated sheet", hi: "एमएस परफोरेटेड शीट" },
  { href: "/products/gi-perforated-sheet", en: "GI perforated sheet", hi: "जीआई परफोरेटेड शीट" },
  { href: "/products/sr-crowbar", en: "Crowbar (sabbal)", hi: "सब्बल" },
  { href: "/products/sr-pickaxe-geti", en: "Pickaxe (geti)", hi: "गेंती" },
  { href: "/products/sr-hoe-faurdha-with-handle", en: "Shovel (faurdha, phawda) with handle", hi: "दस्ते सहित फौड़ा" },
  { href: "/products/sr-sledge-hammer", en: "Sledge hammer", hi: "घन (स्लेज हैमर)" },
  { href: "/indore/construction-hardware", en: "Construction hardware in Indore", hi: "इंदौर में निर्माण हार्डवेयर" },
  // "wire mesh indore" showed the homepage at #8 instead of /indore/wire-mesh (live SERP 21 Dec 2026, TASK-035).
  { href: "/indore/wire-mesh", en: "Wire mesh in Indore", hi: "इंदौर में वायर मेश (जाली)" },
  { href: "/indore/tmt-bars", en: "Sariya rate in Indore today", hi: "इंदौर में आज सरिया का भाव" },
];

/** Buyer's guides beside the things the counter is asked for most. */
export function HomeJournal({ posts, lang }: { posts: BlogPost[]; lang: Lang }) {
  const t = tt(lang);
  return (
    <section className="surface-light hm-sec" aria-labelledby="journal-heading">
      <div className="page-container">
        {posts.length > 0 && (
          <>
            <div className="hm-head">
              <h2 id="journal-heading">{t("Know it before you buy it", "खरीदने से पहले जान लीजिए")}</h2>
              <Link href="/blog" className="link">
                {t("All guides", "सभी गाइड")}
              </Link>
            </div>
            <ul className="guides">
              {posts.map((p) => (
                <li key={p.slug} className="settle">
                  <Link href={`/blog/${p.slug}`}>
                    <span className="guides-pic">
                      {p.image && <Image src={p.image} alt="" fill sizes="(min-width: 900px) 410px, 112px" style={{ objectPosition: p.imagePosition || "center" }} />}
                    </span>
                    <span>
                      <b lang={p.lang && p.lang !== lang ? p.lang : undefined}>{p.title}</b>
                      <small>{t(`${p.readingMinutes} min read`, `${p.readingMinutes} मिनट में पढ़ें`)}</small>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
        <nav className="often" aria-label={t("Often asked for", "अक्सर माँगे जाने वाले")}>
          <h3>{t("Often asked for at the counter", "काउंटर पर अक्सर माँगे जाने वाले")}</h3>
          <ul>
            {OFTEN_ASKED.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="link">
                  {t(l.en, l.hi)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
