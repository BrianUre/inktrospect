import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Only the data-access layer may reach the database client or name its
  // generated types; everything else calls a store's methods.
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/data-access/**", "src/lib/supabase/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@supabase/*", "@/lib/supabase/*", "@/types/database"],
              message:
                "Only src/data-access/ may use the database client. Call a store from getDataAccess() or getBrowserDataAccess() instead.",
            },
          ],
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
