import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Universe (prototype)",
    short_name: "Universe",
    description: "Campus opportunities and offers. Prototype with sample data.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#F8F7F3",
    theme_color: "#0F4C4C",
    icons: [
      { src: "/icons/192", sizes: "192x192", type: "image/png" },
      { src: "/icons/512", sizes: "512x512", type: "image/png" },
    ],
  };
}
