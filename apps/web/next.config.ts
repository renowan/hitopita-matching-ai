import type { NextConfig } from "next";

/**
 * ブラウザからの /api/* は Hono(Workers) にプロキシする。
 * 同一オリジンに見せることで、HttpOnly Cookie をファーストパーティとして扱え、CORS も不要になる。
 * API_ORIGIN はビルド時に読まれる（Vercel で変えたら Redeploy が必要）。
 */
const API_ORIGIN = process.env.API_ORIGIN ?? "http://localhost:8787";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_ORIGIN}/api/:path*` }];
  },
};

export default nextConfig;
