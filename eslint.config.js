import js from "@eslint/js";
import vue from "eslint-plugin-vue";
import globals from "globals";

export default [
  { ignores: ["dist/**", "**/node_modules/**"] },
  js.configs.recommended,
  ...vue.configs["flat/essential"],
  {
    files: ["src/**/*.{js,vue}"],
    languageOptions: { globals: { ...globals.browser } },
  },
  {
    // Single-word names (Home, Shop, Navbar, Footer…) are this project's convention.
    files: ["src/**/*.vue"],
    rules: { "vue/multi-word-component-names": "off" },
  },
  {
    files: ["*.config.js", "rules-tests/**/*.js"],
    languageOptions: { globals: { ...globals.node } },
  },
  {
    // Cloud Functions: CommonJS on Node.
    files: ["functions/**/*.js"],
    languageOptions: { sourceType: "commonjs", globals: { ...globals.node } },
  },
];
