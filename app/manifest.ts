import type { MetadataRoute } from "next";
import { PALETTE } from "@/lib/palette";

/** Lets phones add the game to the home screen, where it opens full screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Hot Chocolae",
    short_name: "Hot Chocolae",
    description: "A cozy Christmas village game about finding the perfect gift without spilling the surprise.",
    start_url: "/",
    display: "standalone",
    theme_color: PALETTE.cocoa,
    background_color: PALETTE.night,
    categories: ["games"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
