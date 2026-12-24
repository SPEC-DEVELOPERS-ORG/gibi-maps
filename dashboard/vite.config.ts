import react from "@vitejs/plugin-react";
import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";

export default defineConfig(({ mode, isPreview }) => {
  // The value is baked into the bundle, so a build without it would ship an app
  // that cannot start. Fail here instead.
  if (mode !== "test" && !isPreview && !loadEnv(mode, import.meta.dirname, "VITE_").VITE_API_URL) {
    throw new Error("VITE_API_URL is not set. Copy dashboard/.env.example to dashboard/.env.local.");
  }

  return {
    plugins: [react()],
    server: { port: 5174, strictPort: true },
    preview: { port: 4174, strictPort: true },
    test: {
      environment: "jsdom",
      env: { VITE_API_URL: "http://api.test" },
    },
  };
});
