import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentUpgrade: "security",
  },
  /*
   * The server cache (ISR) decides how old a page may be. Under `npm start`, Next.js also sends
   * `stale-while-revalidate`, so after a write the browser could show its own old copy of the page.
   * This makes the browser always ask the server, which is what Vercel does by default.
   */
  async headers() {
    const headers = [{ key: "Cache-Control", value: "public, max-age=0, must-revalidate" }];
    return [
      { source: "/spots/:slug", headers },
      { source: "/areas/:slug", headers },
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
