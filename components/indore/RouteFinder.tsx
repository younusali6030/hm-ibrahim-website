"use client";

import { useCallback, useId, useState, type FormEvent } from "react";
import { LocateFixed, MapPin } from "lucide-react";
import { useT, useLang } from "@/lib/i18n";
import { site } from "@/content/site";
import { SHOP_DEST_TEXT, shopDirectionsUrl } from "@/lib/maps";

/** Optional. With it the official Maps Embed API is used; without it the page falls back to Google's keyless embed. */
const EMBED_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY;

/**
 * Driving directions are embedded only through the official Maps Embed API (`mode=driving`). Without that key the
 * map shows the shop's own listing and the route opens in Google Maps: the keyless route embed has no mode setting
 * and was observed to return rail routes.
 */
function embedSrc(origin: string | null, hl: string) {
  if (!EMBED_KEY) return `https://www.google.com/maps?q=${encodeURIComponent(SHOP_DEST_TEXT)}&z=15&hl=${hl}&output=embed`;
  const base = "https://www.google.com/maps/embed/v1/";
  const dest = encodeURIComponent(`place_id:${site.googlePlaceId}`);
  return origin
    ? `${base}directions?key=${EMBED_KEY}&origin=${encodeURIComponent(origin)}&destination=${dest}&mode=driving&language=${hl}`
    : `${base}place?key=${EMBED_KEY}&q=${dest}&zoom=15&language=${hl}`;
}

/**
 * The way to the counter: a map that loads on tap, and driving directions from a typed place or, on request, the
 * visitor's position. The position is read once, handed to Google for the route and never stored.
 */
export function RouteFinder() {
  const t = useT();
  const { lang } = useLang();
  const uid = useId();
  const [map, setMap] = useState(false);
  const [typed, setTyped] = useState("");
  const [origin, setOrigin] = useState<{ value: string; mine: boolean } | null>(null);
  const [geo, setGeo] = useState<"idle" | "asking" | "denied" | "unavailable">("idle");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const v = typed.trim();
    setOrigin(v ? { value: v, mine: false } : null);
    setGeo("idle");
    if (v) setMap(true);
  };

  const useMine = useCallback(() => {
    if (!("geolocation" in navigator)) return setGeo("unavailable");
    setGeo("asking");
    // One reading, on this click only. Nothing is watched, cached or saved.
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeo("idle");
        setTyped("");
        setOrigin({ value: `${pos.coords.latitude.toFixed(6)},${pos.coords.longitude.toFixed(6)}`, mine: true });
        setMap(true);
      },
      (err) => setGeo(err.code === err.PERMISSION_DENIED ? "denied" : "unavailable"),
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 0 }
    );
  }, []);

  const typeInstead = t("Type where you are starting from instead.", "जहाँ से चल रहे हैं वह जगह लिख दीजिए।");
  const status =
    geo === "denied"
      ? `${t("Location permission was not given.", "लोकेशन की अनुमति नहीं मिली।")} ${typeInstead}`
      : geo === "unavailable"
        ? `${t("We could not read your location here.", "यहाँ आपकी लोकेशन नहीं मिल सकी।")} ${typeInstead}`
        : origin
          ? origin.mine
            ? t("Starting from your location. Open the driving route in Google Maps.", "आपकी लोकेशन से। ड्राइविंग रास्ता गूगल मैप्स में खोलिए।")
            : t(`Starting from ${origin.value}. Open the driving route in Google Maps.`, `${origin.value} से। ड्राइविंग रास्ता गूगल मैप्स में खोलिए।`)
          : "";

  return (
    <div className="route">
      <div className="route-map">
        {map ? (
          <iframe
            key={EMBED_KEY ? (origin?.value ?? "place") : "place"}
            src={embedSrc(origin?.value ?? null, lang)}
            title={t("Google map: HM Ibrahim & Co, 60 Siyaganj Main Road, Indore", "गूगल मैप: एचएम इब्राहिम एंड कंपनी, 60 सियागंज मेन रोड, इंदौर")}
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        ) : (
          <button type="button" onClick={() => setMap(true)}>
            <MapPin className="h-8 w-8 text-primary" aria-hidden />
            <b>{t("Show the map here", "नक्शा यहीं देखें")}</b>
            <span>{t("Loads only when you tap, to save your data.", "टैप करने पर ही खुलेगा, ताकि आपका डेटा बचे।")}</span>
          </button>
        )}
      </div>
      <form onSubmit={submit} className="route-form">
        <label htmlFor={`${uid}-from`}>{t("Where are you coming from?", "आप कहाँ से आ रहे हैं?")}</label>
        <div>
          <input
            id={`${uid}-from`}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder={t("Area, town or address", "इलाका, शहर या पता")}
            autoComplete="off"
            enterKeyHint="go"
            className="fld"
          />
          <button type="submit" className="btn">
            {t("Show route", "रास्ता दिखाएँ")}
          </button>
        </div>
        <button type="button" onClick={useMine} disabled={geo === "asking"} className="link gap-2">
          <LocateFixed className="h-5 w-5" aria-hidden />
          {geo === "asking" ? t("Finding you…", "खोज रहे हैं…") : t("Use my location", "मेरी लोकेशन लें")}
        </button>
        <p role="status">{status}</p>
        {origin && (
          <a href={shopDirectionsUrl(origin.value)} target="_blank" rel="noopener noreferrer" className="btn btn-main">
            {t("Open driving directions", "ड्राइविंग रास्ता खोलें")}
            <span className="sr-only"> {t("(opens Google Maps in a new tab)", "(गूगल मैप्स नए टैब में खुलेगा)")}</span>
          </a>
        )}
      </form>
    </div>
  );
}
