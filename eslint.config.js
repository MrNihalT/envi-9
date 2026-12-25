import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import tseslint from "typescript-eslint";

export default defineConfig([
  // docs/envi9-card-reference holds the supplied reference card, kept byte-for-byte as delivered.
  globalIgnores(["dist/", "playwright-report/", "test-results/", "docs/envi9-card-reference/", "design-source/"]),
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    files: ["src/**/*.{js,ts,tsx}"],
    languageOptions: { globals: globals.browser },
    plugins: { "react-hooks": reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // design-source/ holds the uncompressed originals; the site uses the compressed copies in public/envi9.
      "no-restricted-imports": ["error", { patterns: [{ group: ["**/design-source/**"], message: "Use the compressed copy in public/envi9 (design-source/ is never deployed)." }] }],
    },
  },
  {
    files: ["*.config.{js,ts}", "tests/**/*.ts"],
    languageOptions: { globals: globals.node },
  },
]);
