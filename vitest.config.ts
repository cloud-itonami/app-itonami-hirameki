import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@itonami/hirameki-sdk": fileURLToPath(
        new URL("./ontology/sdk/dist/index.js", import.meta.url),
      ),
    },
  },
  test: {
    environment: "node",
    include: ["src/ts/test/**/*.test.ts"],
    exclude: ["**/node_modules/**", "**/dist/**"],
  },
});
