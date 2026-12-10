import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  envPrefix: ["VITE_", "BACKEND_URL"],
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      "/api": {
        target: "https://student-management-backend-1-j0e9.onrender.com",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
});
