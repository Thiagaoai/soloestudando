import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // www.soloestudando.com → soloestudando.com (domínio principal), mantendo o caminho
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.soloestudando.com" }],
        destination: "https://soloestudando.com/:path*",
        permanent: true,
      },
    ];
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
