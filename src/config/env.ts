import { z } from "zod";

const publicEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
});

// Next.js only inlines NEXT_PUBLIC_* variables that are referenced literally,
// so each one is read by name rather than by passing `process.env` whole.
const publicEnv = publicEnvSchema.parse({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
});

/**
 * Where server code (pages, Server Actions, the proxy) reaches Supabase. Usually
 * the browser's URL; `SUPABASE_URL` overrides it when the server can't reach
 * that address, e.g. `npm run dev:lan` gives browsers a LAN IP that WSL can't
 * route back to itself. Never set in production.
 */
const supabaseServerUrl =
  z
    .url()
    .optional()
    .parse(process.env.SUPABASE_URL || undefined) ??
  publicEnv.NEXT_PUBLIC_SUPABASE_URL;

export { publicEnv, supabaseServerUrl };
