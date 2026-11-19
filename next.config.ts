import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Local dev runs on 127.0.0.1 to match Supabase's site_url and OAuth redirect.
  allowedDevOrigins: ["127.0.0.1"],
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
};

export default nextConfig;
