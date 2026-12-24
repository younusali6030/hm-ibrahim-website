"use client";

import { useState } from "react";
import { PostCard, type PostCardData } from "@/components/blog/PostCard";
import { useLang } from "@/lib/i18n";
import { topicCounts } from "./topicCounts";

type Props = {
  posts: PostCardData[];
  /** Shown large at the top until a topic is chosen. */
  leadSlug: string;
};

/** Every guide, grouped by topic. The topics narrow the page in place; nothing reloads. */
export function BlogLibrary({ posts, leadSlug }: Props) {
  const { lang } = useLang();
  const hi = lang === "hi";
  const [topic, setTopic] = useState<string | null>(null);
  const fallback = hi ? "गाइड" : "Guides";
  const lead = posts.find((p) => p.slug === leadSlug) ?? posts[0];
  const topics = topicCounts(posts, fallback);
  const of = (name: string) => posts.filter((p) => (p.category || fallback) === name && (topic || p !== lead));
  // On the full page a topic with only one or two guides joins the last group, so no row stands nearly empty.
  const big = topics.filter(([, n]) => n > 2);
  const rest = topics.filter(([, n]) => n <= 2).flatMap(([name]) => of(name));
  const groups: [string, PostCardData[]][] = topic
    ? [[topic, of(topic)]]
    : [...big.map(([name]): [string, PostCardData[]] => [name, of(name)]), [hi ? "और गाइड" : "More guides", rest]];

  if (posts.length === 0) return <p className="say">{hi ? "अभी कोई गाइड नहीं है। जल्द देखिए।" : "No guides yet. Check back soon."}</p>;
  return (
    <>
      <div className="gtopics" role="group" aria-label={hi ? "विषय" : "Topics"}>
        <button type="button" className="pick" aria-pressed={topic === null} onClick={() => setTopic(null)}>
          {hi ? "सभी गाइड" : "All guides"} <span>{posts.length}</span>
        </button>
        {topics.map(([name, count]) => (
          <button key={name} type="button" className="pick" aria-pressed={topic === name} onClick={() => setTopic(topic === name ? null : name)}>
            {name} <span>{count}</span>
          </button>
        ))}
      </div>
      {!topic && <PostCard post={lead} lang={lang} lead />}
      {groups.map(([name, list]) =>
        list.length === 0 ? null : (
          <section key={name} className={topic ? undefined : "mt-14 md:mt-20"} aria-label={name}>
            <h2 className="h-md mb-6">{name}</h2>
            <ul className="gcards">
              {list.map((post) => (
                <li key={post.slug}>
                  <PostCard post={post} lang={lang} />
                </li>
              ))}
            </ul>
          </section>
        )
      )}
    </>
  );
}
