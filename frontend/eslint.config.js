import js from "@eslint/js";
import ts from "typescript-eslint";
export default ts.config(
  { ignores: ["dist/**", "scripts/**", ".wrangler/**"] },
  js.configs.recommended,
  ...ts.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      globals: {
        document: "readonly",
        window: "readonly",
        localStorage: "readonly",
        fetch: "readonly",
        IntersectionObserver: "readonly",
        RequestInit: "readonly",
        HTMLElement: "readonly",
        HTMLInputElement: "readonly",
        URL: "readonly",
        console: "readonly",
        setTimeout: "readonly",
      },
    },
  },
);
