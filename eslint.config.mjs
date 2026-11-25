import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Komponen dan store jalan di browser. src/lib/catalog.ts menarik data JSON dan Zod
    // ke bundle browser. Pakai `import type` dari src/lib/types.ts, fungsi murni dari
    // src/lib/product-utils.ts, atau kirim data dari server component lewat props.
    files: ["src/components/**/*.{ts,tsx}", "src/store/**/*.{ts,tsx}"],
    ignores: ["**/*.test.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/lib/catalog", "**/lib/catalog", "**/catalog"],
              message:
                "Jangan impor src/lib/catalog.ts dari komponen atau store (menarik JSON dan Zod ke browser). Lihat CLAUDE.md, bagian Aturan kode.",
            },
          ],
        },
      ],
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "test-results/**",
    "playwright-report/**",
  ]),
]);
