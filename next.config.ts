import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Local dev runs on 127.0.0.1 to match Supabase's site_url and OAuth redirect.
  // DEV_ORIGINS adds hosts (comma-separated, e.g. your LAN IP) for testing from other devices.
  allowedDevOrigins: [
    "127.0.0.1",
    ...(process.env.DEV_ORIGINS?.split(",")
      .map((host) => host.trim())
      .filter(Boolean) ?? []),
  ],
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
