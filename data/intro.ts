/**
 * ───────────────────────────────────────────────────────────────
 *  OPENING CINEMATIC — asset paths and door geometry.
 *
 *  To use your own photos, replace the files in /public/assets:
 *    heikhal-closed.jpg   the Ark with doors CLOSED  (16:9 recommended)
 *    heikhal-open.jpg     the SAME framing with doors OPEN
 *  Then adjust `doors` so the rectangle matches where the doors are,
 *  in percent of the image width/height (0–100). Visit /?introDebug=1
 *  to see the rectangle drawn over the photo while you tune it.
 *
 *  If the photos are missing, a drawn (SVG) Ark is shown instead.
 * ───────────────────────────────────────────────────────────────
 */
export const intro = {
  closedImage: "/assets/heikhal-closed.jpg",
  openImage: "/assets/heikhal-open.jpg",
  /** width / height of the two photos */
  aspectRatio: 2752 / 1536,
  /** Door rectangle in % of the image (fitted to the fal.ai photos) */
  doors: { x: 41.5, y: 35.5, width: 17.1, height: 44.0 },
  /** Logo shown in the foreground */
  logo: "/assets/logo.png",
  /** sessionStorage key — once set, the intro is skipped for the session */
  sessionKey: "ybym-intro-seen",
} as const;

export const backgroundVideo = {
  desktop: "/assets/background-video.mp4",
  mobile: "/assets/background-video-mobile.mp4",
  poster: "/assets/background-poster.jpg",
} as const;
