import type { MetadataRoute } from "next";

/* Installable app (client, 26 Oct 2026): production staff downstairs are not
 * used to opening a browser and finding the site, so the desk can be
 * installed as a desktop app with its own icon and window. The sign-in is
 * remembered, so the icon opens straight into the desk.
 *
 * Install once per PC, in Chrome or Edge, while on the site:
 *   Chrome — the install icon at the right of the address bar
 *            (or ⋮ → Cast, save and share → Install page as app)
 *   Edge   — ⋯ → Apps → Install this site as an app
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Helix Point — Procurement Desk",
    short_name: "Procurement Desk",
    description: "RFQ · Quote Comparison · Purchase History",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f4f6f9",
    theme_color: "#0b5cff",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
