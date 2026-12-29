import localFont from "next/font/local";
import { notFound } from "next/navigation";
import "../../globals.css";
import "@/components/site/site.css";
import { htmlLang, isLang, LANGS } from "@/lib/locale";

/**
 * A page of its own kind (a second root layout): one calculator to be shown inside another website. No menu, no footer,
 * no analytics and no consent banner, because the visitor belongs to that website. next.config.mjs lets only these pages be framed.
 */
export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}
export const dynamicParams = false;

const sourceSans = localFont({ src: "../../fonts/SourceSans3-latin.woff2", variable: "--font-sans", display: "swap", weight: "400 700" });
const notoDeva = localFont({ src: "../../fonts/NotoSansDevanagari-devanagari.woff2", variable: "--font-deva", display: "swap", preload: false, weight: "400 800" });

export default async function EmbedLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={htmlLang[lang]} className={`dark ${sourceSans.variable} ${notoDeva.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
