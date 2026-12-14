import path from "path";
import { fileURLToPath } from "url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const notificationProxy = {
  "/m5": {
    target: "http://127.0.0.1:3001",
    ws: true,
    rewrite: (path) => path.replace(/^\/m5(?=\/|$)/, ""),
  },
};

const authProxy = {
  "/auth": { target: "http://127.0.0.1:3000", ws: true },
  "/uploads": "http://127.0.0.1:3000",
};

const loanProxy = {
  "/api/v1/loans": "http://localhost:8003",
};

const dockerHttpsProxy = {
  "/m2": { target: "https://127.0.0.1", secure: false, changeOrigin: true },
  "/trustcircle": {
    target: "https://127.0.0.1",
    secure: false,
    changeOrigin: true,
    ws: true,
  },
  "/m6": { target: "https://127.0.0.1", secure: false, changeOrigin: true },
};

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    allowedHosts: true, // Allows dynamic Pinggy/Localtunnel URLs
    proxy: {
      ...authProxy,
      ...notificationProxy,
      ...loanProxy,
      ...dockerHttpsProxy,
    },
  },
  preview: {
    proxy: {
      ...authProxy,
      ...notificationProxy,
      ...loanProxy,
      ...dockerHttpsProxy,
    },
  },
});
