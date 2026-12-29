import Link from "@/components/LocaleLink";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { CopyTable } from "@/components/blog/CopyTable";
import { diagramHeight } from "@/content/diagrams";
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

/** Letters as the eye counts them: a Hindi vowel sign sits on its letter and takes no width of its own. */
const letters = (s: string) => s.replace(/\p{M}/gu, "").length;
/** A short cell with a number in it ("160–185 m") stays on one line; words may wrap. */
const isFigure = (s: string) => /\d/.test(s) && letters(s) <= 9;

/** True when every column still has room on a phone for its longest word or figure, so the table needs no scrolling. */
function fitsPhone(table?: HastNode): boolean {
  if (!table) return false;
  const rows = hastFind(table, "tr").map((r) => (r.children ?? []).filter((c) => c.tagName === "th" || c.tagName === "td"));
  const columns = rows[0]?.length ?? 0;
  if (!columns || columns > 6) return false;
  let width = 0;
  for (let i = 0; i < columns; i++) {
    width += Math.max(...rows.map((r) => {
      const text = r[i] ? hastText(r[i]).trim() : "";
      return isFigure(text) ? letters(text) : Math.max(0, ...text.split(/[\s/]+/).map(letters));
    }));
  }
  return width + columns * 1.5 <= 42;
}

/** A table of figures, worth taking away: four rows or more, and at least half of the cells hold a number. */
function hasFigures(table?: HastNode): boolean {
  if (!table) return false;
  const cells = hastFind(table, "td").map(hastText);
  return hastFind(table, "tr").length > 4 && cells.filter((c) => /\d/.test(c)).length * 2 >= cells.length;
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
          // A picture alone on its line becomes a figure, which may not stand inside a paragraph.
          p: ({ children, node }) => {
            const kids = (node as HastNode | undefined)?.children ?? [];
            return kids.length === 1 && kids[0].tagName === "img" ? <>{children}</> : <p>{children}</p>;
          },
          table: ({ children, node }) => {
            const copy = hasFigures(node as HastNode | undefined) && <CopyTable />;
            if (fitsPhone(node as HastNode | undefined))
              return (
                <>
                  <div className="blog-table-scroll blog-table-fit">
                    <table>{children}</table>
                  </div>
                  {copy}
                </>
              );
            return (
              <>
                <div className="blog-table-scroll" role="region" aria-label={hi ? "तालिका, छोटी स्क्रीन पर बगल में खिसकती है" : "Table, scrolls sideways on small screens"} tabIndex={0}>
                  <table>{children}</table>
                </div>
                <p className="blog-table-hint" aria-hidden="true">{hi ? "तालिका बगल में खिसकती है" : "Table scrolls sideways"}</p>
                {copy}
              </>
            );
          },
          td: ({ children, node }) => {
            const text = node ? hastText(node as HastNode).trim() : "";
            return <td className={isFigure(text) ? "fig" : undefined}>{children}</td>;
          },
          img: ({ src, alt }) => {
            const h = typeof src === "string" ? diagramHeight(src) : undefined;
            return (
            <figure className="my-8">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={typeof src === "string" ? src : undefined} alt={alt ?? ""} width={h && 800} height={h} loading="lazy" decoding="async" className="w-full rounded-[5px]" />
              {alt && <figcaption className="quiet mt-2">{alt}</figcaption>}
            </figure>
            );
          },
          a: ({ href, children }) => {
            // A file is the same in both languages' addresses, so it gets no /hi in front.
            if (href?.startsWith("/downloads/")) {
              return (
                <a href={href} download>
                  {children}
                </a>
              );
            }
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
