import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EMBED_CALCULATORS } from "@/components/calc";
import { EmbedFrame } from "@/components/calc/EmbedFrame";
import { embeds } from "@/content/embeds";
import { localePath, tt, type Lang } from "@/lib/locale";
import { baseUrl } from "@/lib/site";

type Props = { params: Promise<{ lang: string; calc: string }> };

export function generateStaticParams() {
  return embeds.map((e) => ({ calc: e.id }));
}
export const dynamicParams = false;

/** Not for search results: the guide with the same calculator is the page to find. */
export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang, calc } = await props.params;
  const e = embeds.find((x) => x.id === calc);
  return { title: e && tt(lang as Lang)(`${e.name.en} calculator`, `${e.name.hi}: कैलकुलेटर`), robots: { index: false, follow: false } };
}

export default async function EmbedPage(props: Props) {
  const { lang: l, calc } = await props.params;
  const lang = l as Lang;
  const e = embeds.find((x) => x.id === calc);
  if (!e) notFound();
  const t = tt(lang);
  const home = `${baseUrl}${localePath(lang, `/blog/${e.slug}`)}`;
  return (
    <EmbedFrame lang={lang} home={home}>
      <main className="embed">
        <h1>{e.name[lang]}</h1>
        {EMBED_CALCULATORS[e.marker]()}
        <p>
          <a href={home} target="_blank" rel="noopener">
            HM Ibrahim &amp; Co<span className="sr-only"> {t("(opens in a new tab)", "(नए टैब में खुलेगा)")}</span>
          </a>
        </p>
      </main>
    </EmbedFrame>
  );
}
