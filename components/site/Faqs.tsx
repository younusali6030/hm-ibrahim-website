import type { ReactNode } from "react";
import { Prices } from "@/components/ui/Prices";
import "./site.css";
import "./page.css";

type Props = {
  heading: ReactNode;
  lede?: ReactNode;
  /** Shown exactly as the page's FAQ markup lists them. */
  faqs: { id?: string; question: string; answer: string }[];
  headingId?: string;
};

/** Questions as rows that open. Works without JavaScript; one opens at a time. */
export function Faqs({ heading, lede, faqs, headingId = "faq-heading" }: Props) {
  if (faqs.length === 0) return null;
  return (
    <section className="surface-light hm-sec" aria-labelledby={headingId}>
      <div className="page-container two two-stick">
        <div>
          <h2 id={headingId} className="h-md">
            {heading}
          </h2>
          {lede && <p className="say quiet mt-4">{lede}</p>}
        </div>
        <div>
          {faqs.map((f) => (
            <details key={f.id ?? f.question} name={headingId} className="acc">
              <summary>
                <h3>{f.question}</h3>
              </summary>
              <p>
                <Prices text={f.answer} />
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
