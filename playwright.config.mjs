import { defineConfig } from "@playwright/test";
const preview = process.env.ANATOMICA_PREVIEW_URL;
if (preview && !/^http:\/\/127\.0\.0\.1:\d+\/?$/.test(preview)) throw new Error("Provide a local preview URL.");
export default defineConfig({
  testDir: "./checks",
  workers: 1,
  timeout: 90000,
  use: {
    baseURL: preview || "http://127.0.0.1:4189",
    launchOptions: {
      ...(process.env.ANATOMICA_CHROMIUM ? {executablePath: process.env.ANATOMICA_CHROMIUM} : {}),
      args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
    },
  },
  webServer: preview ? undefined : {
    command:
      "node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4189 --strictPort",
    url: "http://127.0.0.1:4189",
  },
});
