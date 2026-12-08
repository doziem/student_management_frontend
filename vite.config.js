import react from "@vitejs/plugin-react";
import process from "node:process";
import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        "/auth": {
          target: env.VITE_BACKEND_URL || "http://localhost:3000",
          changeOrigin: true,
        },
        "/classes": {
          target: env.VITE_BACKEND_URL || "http://localhost:3000",
          changeOrigin: true,
        },
        "/subjects": {
          target: env.VITE_BACKEND_URL || "http://localhost:3000",
          changeOrigin: true,
        },
        "/results": {
          target: env.VITE_BACKEND_URL || "http://localhost:3000",
          changeOrigin: true,
        },
        "/teachers": {
          target: env.VITE_BACKEND_URL || "http://localhost:3000",
          changeOrigin: true,
        },
        "/students": {
          target: env.VITE_BACKEND_URL || "http://localhost:3000",
          changeOrigin: true,
        },
      },
    },
  };
});
