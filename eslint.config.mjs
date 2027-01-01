import parser from "@babel/eslint-parser";
export default [
  {
    files: ["src/**/*.{ts,tsx}"],
    languageOptions: {
      parser,
      parserOptions: {
        requireConfigFile: false,
        babelOptions: { parserOpts: { plugins: ["typescript", "jsx"] } },
      },
    },
    rules: {
      "no-dupe-keys": "error",
      "no-debugger": "error",
      "no-unreachable": "error",
      "no-constant-binary-expression": "error",
      "no-fallthrough": "error",
      "no-self-assign": "error",
      "valid-typeof": "error",
    },
  },
];
