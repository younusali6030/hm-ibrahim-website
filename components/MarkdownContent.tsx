import Link from "@/components/LocaleLink";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { slugifyHeading } from "@/content/blog/toc";
import "@/components/blog/article.css";
import type { Lang } from "@/lib/locale";

type Props = { content: string; className?: string; lang?: Lang };

function textOf(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (node && typeof node === "object" && "props" in node) return textOf((node as React.ReactElement<{ children?: React.ReactNode }>).props.children);
  return "";
}

type HastNode = { type?: string; tagName?: string; value?: string; children?: HastNode[] };
const hastText = (n: HastNode): string => n.value ?? (n.children ?? []).map(hastText).join("");
const hastFind = (n: HastNode, tag: string): HastNode[] => (n.children ?? []).flatMap((c) => (c.tagName === tag ? [c] : hastFind(c, tag)));

/** Six short figures a row fit a phone without scrolling, once the headings may wrap. */
function fitsPhone(table?: HastNode): boolean {
  if (!table) return false;
  return hastFind(table, "th").length <= 6 && hastFind(table, "td").every((c) => hastText(c).trim().length <= 5);
}

/** Server-rendered Markdown with anchored headings, scrollable tables and callouts. */
export function MarkdownContent({ content, className = "", lang = "en" }: Props) {
  const hi = lang === "hi";
  const seen = new Map<string, number>();
  const idFor = (children: React.ReactNode) => {
    const base = slugifyHeading(textOf(children)) || "section";
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    return n === 1 ? base : `${base}-${n}`;
  };

  return (
    <div className={className}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h2: ({ children }) => (
            <h2 id={idFor(children)} className="scroll-mt-24">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 id={idFor(children)} className="scroll-mt-24">
              {children}
            </h3>
          ),
          table: ({ children, node }) => {
            if (fitsPhone(node as HastNode | undefined))
              return (
                <div className="blog-table-scroll blog-table-fit">
                  <table>{children}</table>
                </div>
              );
            return (
              <>
                <div className="blog-table-scroll" role="region" aria-label={hi ? "तालिका, छोटी स्क्रीन पर बगल में खिसकती है" : "Table, scrolls sideways on small screens"} tabIndex={0}>
                  <table>{children}</table>
                </div>
                <p className="blog-table-hint" aria-hidden="true">{hi ? "तालिका बगल में खिसकती है" : "Table scrolls sideways"}</p>
              </>
            );
          },
          img: ({ src, alt }) => (
            <figure className="my-8">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={typeof src === "string" ? src : undefined} alt={alt ?? ""} loading="lazy" decoding="async" className="w-full rounded-[5px]" />
              {alt && <figcaption className="quiet mt-2">{alt}</figcaption>}
            </figure>
          ),
          a: ({ href, children }) => {
            if (href?.startsWith("/")) {
              return (
                <Link href={href}>
                  {children}
                </Link>
              );
            }
            return (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
