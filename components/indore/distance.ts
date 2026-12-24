import { site } from "@/content/site";

const KM_LAT = 110.57;
const KM_LON = 111.32 * Math.cos((site.geo.latitude * Math.PI) / 180);

/** Straight-line distance from the counter in whole kilometres (equirectangular; exact enough over 60 km). */
export const distanceKm = (lat: number, lon: number) =>
  Math.round(Math.hypot((lon - site.geo.longitude) * KM_LON, (site.geo.latitude - lat) * KM_LAT));
