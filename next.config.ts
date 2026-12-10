import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // a busca no servidor lê os JSON de public/data
  outputFileTracingIncludes: {
    "/api/busca": ["./public/data/text/*/*.json", "./public/data/conf/**/*", "./public/data/lib/**/*"],
  },
  // dados estáticos: cache longo no navegador e na CDN (os arquivos só mudam a cada deploy)
  async headers() {
    return [
      {
        source: "/data/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, s-maxage=31536000, stale-while-revalidate=604800" }],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
