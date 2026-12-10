import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // a busca no servidor lê os JSON de public/data
  outputFileTracingIncludes: {
    "/api/busca": ["./public/data/text/**/*", "./public/data/conf/**/*", "./public/data/lib/**/*"],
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
