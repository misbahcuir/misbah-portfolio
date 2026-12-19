import { defineConfig, globalIgnores } from "eslint/config";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

// The .astro files are checked by `astro check` (npm run check).
export default defineConfig([tseslint.configs.recommended, reactHooks.configs.flat.recommended, globalIgnores(["dist/**", ".astro/**", ".vercel/**"])]);
