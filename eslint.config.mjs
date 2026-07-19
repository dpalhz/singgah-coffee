import tseslint from "@typescript-eslint/eslint-plugin";
import tsParser from "@typescript-eslint/parser";
import next from "eslint-config-next";
import eslintConfigPrettier from "eslint-config-prettier";

const tiptapVendoredFiles = [
  "src/app/simple/**/*",
  "src/components/tiptap-extension/**/*",
  "src/components/tiptap-icons/**/*",
  "src/components/tiptap-node/**/*",
  "src/components/tiptap-templates/**/*",
  "src/components/tiptap-ui/**/*",
  "src/components/tiptap-ui-primitive/**/*",
  "src/hooks/**/*",
  "src/lib/tiptap-utils.ts",
  "src/scss.d.ts",
  "src/styles/**/*",
];

const config = [
  ...next,
  eslintConfigPrettier,
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parser: tsParser,
    },
    plugins: {
      "@typescript-eslint": tseslint,
    },
    rules: {
      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
          destructuredArrayIgnorePattern: "^_",
          ignoreRestSiblings: true,
          varsIgnorePattern: "^_",
        },
      ],
    },
  },
  {
    ignores: tiptapVendoredFiles,
  },
];

export default config;
