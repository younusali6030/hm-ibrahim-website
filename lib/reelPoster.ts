/** Reels whose first poster was caught mid-effect. A new name, because resized copies of the old one are cached for 30 days. */
const NEW_COVER = new Set(["check-the-strength", "kabootar-jali", "machhar-full-stop", "nail-reel", "shop-par-bharosa"]);

/** Poster of a reel in public/reels. On its own so the players do not load every reel's text. */
export const reelPoster = (id: string) => `/reels/${id}${NEW_COVER.has(id) ? "-cover" : ""}.jpg`;
