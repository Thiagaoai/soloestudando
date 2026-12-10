import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Bíblia Reformada",
    short_name: "Bíblia",
    description: "Estudo bíblico nas línguas originais, com a tradição reformada.",
    start_url: "/",
    display: "standalone",
    background_color: "#fbf8f1",
    theme_color: "#7a2e1f",
    lang: "pt-BR",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
