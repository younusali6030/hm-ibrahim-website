"use client";

import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n";

/** A silent clip that loads and plays only while on screen, with a pause button (WCAG 2.2.2). Still photo otherwise. */
export function LoopTile({ id, poster }: { id: string; poster: string }) {
  const t = useT();
  const ref = useRef<HTMLVideoElement>(null);
  const stopped = useRef(false);
  const [on, setOn] = useState(false);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const v = ref.current;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (!v || matchMedia("(prefers-reduced-motion: reduce)").matches || conn?.saveData || /(^|-)(2g|3g)$/.test(conn?.effectiveType ?? "")) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return v.pause();
        if (!stopped.current) v.play().then(() => setSeen(true)).catch(() => {});
      },
      { threshold: 0.35 }
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <Image src={poster} alt="" fill sizes="(min-width: 900px) 640px, 100vw" />
      <video ref={ref} src={`/stock/${id}.mp4`} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} data-seen={seen} onPlay={() => setOn(true)} onPause={() => setOn(false)} />
      {seen && (
        <button
          type="button"
          className="tile-pause"
          aria-label={on ? t("Pause the clip", "वीडियो रोकें") : t("Play the clip", "वीडियो चलाएँ")}
          onClick={() => {
            const v = ref.current!;
            stopped.current = !v.paused;
            if (v.paused) v.play().catch(() => {});
            else v.pause();
          }}
        >
          {on ? <Pause className="h-5 w-5" aria-hidden /> : <Play className="h-5 w-5" aria-hidden />}
        </button>
      )}
    </>
  );
}
