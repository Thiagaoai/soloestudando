import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Solo Estudando",
    short_name: "Solo Estudando",
    description: "Estudo bíblico nas línguas originais, com a tradição reformada.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "portrait",
    background_color: "#FAF9F6",
    theme_color: "#FAF9F6",
    lang: "pt-BR",
    dir: "ltr",
    categories: ["books", "education", "lifestyle"],
    icons: [
      { src: "/icons/icon-192.png?v=se", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png?v=se", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png?v=se", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Meu estudo", short_name: "Meu estudo", url: "/meu-estudo", icons: [{ src: "/icons/icon-192.png?v=se", sizes: "192x192" }] },
      { name: "Buscar", short_name: "Buscar", url: "/busca", icons: [{ src: "/icons/icon-192.png?v=se", sizes: "192x192" }] },
    ],
  };
}
