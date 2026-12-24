import Image from "next/image";
import { Play } from "lucide-react";
import Link from "@/components/LocaleLink";
import { clock, reelText, reels as all } from "@/content/reels";
import { reelPoster } from "@/lib/reelPoster";
import { tt, type Lang } from "@/lib/locale";
import "@/components/site/site.css";
import "@/components/site/page.css";

/** Video posters, each opening its own page. */
export function ReelGrid({ reels, lang, eager = 0, small = false }: { reels: typeof all; lang: Lang; eager?: number; small?: boolean }) {
  const t = tt(lang);
  return (
    <ul className={"reelgrid" + (small ? " reelgrid-6" : "")}>
      {reels.map((r, i) => {
        const text = reelText(r, lang);
        return (
          <li key={r.id}>
            <div className="tile">
              <Image src={reelPoster(r.id)} alt="" fill priority={i < eager} sizes={small ? "(min-width: 1000px) 200px, 48vw" : "(min-width: 1000px) 300px, (min-width: 640px) 32vw, 48vw"} />
              <span className="reel-t">
                <Play className="h-4 w-4 fill-current" aria-hidden />
                <span className="sr-only">{t("Length", "अवधि")} </span>
                {clock(r.duration)}
              </span>
            </div>
            <b>
              <Link href={`/videos/${r.id}`}>{text.short}</Link>
            </b>
            {!small && <small>{text.note}</small>}
          </li>
        );
      })}
    </ul>
  );
}
