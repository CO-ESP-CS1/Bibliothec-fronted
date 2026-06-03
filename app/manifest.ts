import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/brand";
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: "SOLEIL",
    description: SITE_DESCRIPTION,
    start_url: "/bibliotheque",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#faf3ea",
    theme_color: "#e86a00",
    lang: "fr",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
