import { defineConfig, globalIgnores } from "eslint/config";
import obsidianmd from "eslint-plugin-obsidianmd";

export default defineConfig([
  globalIgnores([
    "**/dist/**",
    "**/coverage/**",
    "**/node_modules/**",
    "main.js",
    "esbuild.config.mjs",
    "version-bump.mjs",
    "prettier.config.js",
    "scripts/**",
    "origin.ci.ts",
  ]),
  ...obsidianmd.configs.recommended,
  {
    languageOptions: {
      parserOptions: {
        projectService: {
          allowDefaultProject: ["eslint.config.*"],
        },
      },
    },
  },
  {
    files: ["**/*.ts"],
    rules: {
      // Obsidian 1.16.0 made instanceof cross-window safe and deprecated
      // instanceOf. This rule still asks for instanceOf.
      "obsidianmd/prefer-instanceof": "off",
    },
  },
  {
    files: ["**/*.{ts,tsx,js,mjs,cjs}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "Literal[value=/\\u2014/]",
          message: "Do not use em dashes in copy or comments.",
        },
        {
          selector: "TemplateElement[value.raw=/\\u2014/]",
          message: "Do not use em dashes in copy or comments.",
        },
      ],
    },
  },
]);
