import { defineConfig } from "vitest/config";

// Terpisah dari vite.config.ts agar plugin React Router tidak ikut jalan saat tes.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
    environment: "node",
  },
});
