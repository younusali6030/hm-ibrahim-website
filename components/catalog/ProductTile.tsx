import Image from "next/image";
import Link from "@/components/LocaleLink";
import { NoPhoto } from "@/components/catalog/LedgerRow";
import { T } from "@/lib/i18n";
import "./catalog.css";

export type TileItem = {
  slug: string;
  name: string;
  /** The counter name, e.g. "Sariya, सरिया". */
  say: string | null;
  size: string | null;
  rate: { amount: string; unit: string } | null;
  image: string;
  imageAlt: string;
  tata: "wiron" | "other" | null;
};

/** One product: what it looks like, what it is called at the counter, the size range and the approximate rate. */
export function ProductTile({ item, heading: H = "h3", eager = false, id }: { item: TileItem; heading?: "h3" | "h4"; eager?: boolean; id?: string }) {
  return (
    <li className="pt" id={id}>
      <div className="tile pt-pic">
        {item.image ? (
          <Image src={item.image} alt={item.imageAlt} fill sizes="(min-width: 1200px) 240px, (min-width: 900px) 30vw, 48vw" loading={eager ? "eager" : "lazy"} />
        ) : (
          <NoPhoto name={item.name} />
        )}
      </div>
      <H>
        <Link href={`/products/${item.slug}`}>{item.name}</Link>
      </H>
      {item.say && <p>{item.say}</p>}
      {item.size && <p>{item.size}</p>}
      {item.tata === "wiron" && (
        <p>
          <T en="Tata Wiron available" hi="टाटा वायरॉन उपलब्ध" />
        </p>
      )}
      {item.rate ? (
        <p className="rate">
          {item.rate.amount} <small>{item.rate.unit}</small>
        </p>
      ) : (
        <p className="pt-ask">
          <T en="Ask for the rate" hi="रेट पूछें" />
        </p>
      )}
    </li>
  );
}
