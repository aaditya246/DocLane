import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    globalSetup: "./tests/createTestDatabase.ts",
    env: { DATABASE_URL: "file:./test.db" },
  },
});
