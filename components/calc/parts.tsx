"use client";

import type { ReactNode } from "react";
import { CalcAsk } from "./CalcAsk";
import { ResultTools, type OwnRate } from "./ResultTools";
import { trackOnce } from "@/lib/analytics";
import type { EnquiryItem } from "@/lib/enquiry";
import { useT } from "@/lib/i18n";
import "./calc.css";

/** The dark card every calculator sits in. The first touch is reported once; what is typed never is. */
export function Card({ type, children }: { type: string; children: ReactNode }) {
  const start = () => trackOnce(`calc-start-${type}`, "calculator_start", { calculator_type: type });
  return (
    <div className="barcalc surface-dark" data-track={`${type}_calculator`} onInput={start} onClick={start}>
      {children}
    </div>
  );
}

export const num = (n: number, digits = 0) => n.toLocaleString("en-IN", { maximumFractionDigits: digits });

export function Picks<V extends string | number>({ legend, value, options, onPick }: { legend: string; value: V; options: { v: V; label: string }[]; onPick: (v: V) => void }) {
  return (
    <fieldset>
      <legend>{legend}</legend>
      <div className="calc-picks">
        {options.map((o) => (
          <button key={o.v} type="button" aria-pressed={o.v === value} onClick={() => onPick(o.v)}>
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function Num({ label, value, onType, placeholder = "0" }: { label: string; value: string; onType: (v: string) => void; placeholder?: string }) {
  return (
    <label>
      {label}
      <input type="text" inputMode="decimal" autoComplete="off" maxLength={8} placeholder={placeholder} value={value} onChange={(e) => onType(e.target.value)} />
    </label>
  );
}

export type Line = { label: string; value: string };

type AnswerProps = {
  type: string;
  lines: Line[] | null;
  items: EnquiryItem[];
  wait: string;
  /** First line of the WhatsApp message. */
  ask: string;
  /** What was worked out, for the printed sheet and for sharing: "Barbed wire, 2.5 x 2.0 mm, 4 lines". */
  what: string;
  /** The steps, with the visitor's own numbers in them. */
  how: string[];
  /** The parts a visitor can put their own rate on. */
  own?: OwnRate[];
  note: ReactNode;
};

/** The answer, straight away, and the ways to send the same list to the shop. */
export function Answer({ type, lines, items, wait, ask, what, how, own, note }: AnswerProps) {
  const t = useT();
  const list = lines?.map((l) => `${l.label}: ${l.value}`) ?? [];
  const message = [ask, ...list, t("What is today's rate?", "आज का रेट क्या है?")].join("\n");
  return (
    <div className="barcalc-sum calc-answer">
      <div role="status">
        {lines ? (
          <dl className="calc-out">
            {lines.map((l) => (
              <div key={l.label}>
                <dt>{l.label}</dt>
                <dd>{l.value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="calc-wait">{wait}</p>
        )}
      </div>
      {lines && (
        <div className="barcalc-go">
          <CalcAsk type={type} items={items} message={message} />
        </div>
      )}
      <p className="calc-note">{note}</p>
      {lines && <ResultTools type={type} title={what} lines={lines} how={how} own={own} />}
    </div>
  );
}
