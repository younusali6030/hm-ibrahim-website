import Link from "@/components/LocaleLink";
import NextLink from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import type { BlogPost } from "@/content/blog/posts";
import type { Lang } from "@/lib/locale";
import { blogBlur } from "@/lib/media-blog";
import "@/components/site/site.css";
import "./article.css";

export function formatDate(iso: string, lang: Lang = "en") {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00Z");
  return d.toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export type PostCardData = Pick<BlogPost, "slug" | "title" | "description" | "date" | "image" | "imageAlt" | "imagePosition" | "category" | "readingMinutes" | "lang">;

type Props = { post: PostCardData; lang?: Lang; /** The newest guide, set large. */ lead?: boolean };

export function PostCard({ post, lang = "en", lead = false }: Props) {
  // A guide with no Hindi edition links straight to the English page and says so, instead of a Hindi URL with English text.
  const englishOnly = lang === "hi" && post.lang !== "hi";
  const H = lead ? "h2" : "h3";
  const link = (children: ReactNode) =>
    englishOnly ? (
      <NextLink href={`/blog/${post.slug}`} hrefLang="en">
        {children}
      </NextLink>
    ) : (
      <Link href={`/blog/${post.slug}`}>{children}</Link>
    );
  const minutes = lang === "hi" ? `${post.readingMinutes} मिनट में पढ़ें` : `${post.readingMinutes} min read`;
  return (
    <article className={"gcard" + (lead ? " gcard-lead" : "")}>
      <div className="tile">
        {post.image && (
          <Image
            src={post.image}
            alt=""
            fill
            priority={lead}
            {...(blogBlur(post.image) ? { placeholder: "blur" as const, blurDataURL: blogBlur(post.image) } : {})}
            sizes={lead ? "(min-width: 900px) 700px, 100vw" : "(min-width: 1000px) 400px, (min-width: 640px) 48vw, 132px"}
            style={{ objectPosition: post.imagePosition || "50% 50%" }}
          />
        )}
      </div>
      <div>
        <H lang={post.lang !== lang ? post.lang : undefined}>{link(post.title)}</H>
        {post.description && (
          <p className={lead ? undefined : "gcard-d"} lang={post.lang !== lang ? post.lang : undefined}>
            {post.description}
          </p>
        )}
        <p>
          {lead && post.date ? (
            <>
              <time dateTime={post.date}>{formatDate(post.date, lang)}</time>, {minutes}
            </>
          ) : (
            minutes
          )}
          {englishOnly && ", अंग्रेज़ी में"}
        </p>
      </div>
    </article>
  );
}
