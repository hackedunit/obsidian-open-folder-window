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
      // instanceOf stays required until minAppVersion is 1.16.0.
      "@typescript-eslint/no-deprecated": [
        "warn",
        {
          allow: [
            {
              from: "package",
              package: "obsidian",
              name: "instanceOf",
            },
          ],
        },
      ],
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
