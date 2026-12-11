import type { NextConfig } from "next";
import fs from "node:fs";

// carimbo do build: o app compara com /version.json e avisa "Nova versão — atualizar" (o service worker não segura versão velha)
const BUILD_ID = process.env.NEXT_PUBLIC_BUILD_ID || new Date().toISOString().replace(/\D/g, "").slice(0, 14);
try {
  fs.writeFileSync("public/version.json", JSON.stringify({ v: BUILD_ID }));
} catch {}

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_BUILD_ID: BUILD_ID },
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
