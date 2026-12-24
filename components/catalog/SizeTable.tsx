import { Prices } from "@/components/ui/Prices";
import type { Bi, SizeTable as Table } from "@/lib/sizeTables";
import type { Lang } from "@/lib/locale";
import "@/components/site/page.css";

/** What each size weighs, covers or costs, worked out in lib/sizeTables.ts. Renders nothing without a table. */
export function SizeTable({ table, lang, id = "sizes-heading" }: { table: Table | null; lang: Lang; id?: string }) {
  if (!table) return null;
  const say = (x: string | Bi) => (typeof x === "string" ? x : x[lang]);
  // A plain string is a figure and stays on one line; words may wrap.
  const fig = (x: string | Bi) => (typeof x === "string" ? "fig" : undefined);
  return (
    <section className="sizes" aria-labelledby={id}>
      <div>
        <h2 id={id} className="h-md">
          {say(table.title)}
        </h2>
        <p className="answer">
          <Prices text={say(table.lead)} />
        </p>
      </div>
      <div>
        {table.grids.map((g, i) => (
          <div key={i} className="cmp cmp-fit" tabIndex={0} role="region" aria-label={say(g.caption ?? table.title)}>
            <table>
              {g.caption && <caption>{say(g.caption)}</caption>}
              <thead>
                <tr>
                  {g.head.map((h) => (
                    <th key={h.en} scope="col">
                      {say(h)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {g.rows.map(([size, ...cells], r) => (
                  <tr key={r}>
                    <th scope="row" className={fig(size)}>
                      {say(size)}
                    </th>
                    {cells.map((cell, k) => (
                      <td key={k} className={fig(cell)}>
                        {say(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
        <p className="quiet">{say(table.note)}</p>
      </div>
    </section>
  );
}
