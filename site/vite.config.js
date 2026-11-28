import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import appBaseAssets from "../scripts/app-base-plugin.js";
import { fileURLToPath } from "node:url";
import { cpSync, createReadStream, existsSync, statSync } from "node:fs";
import { join } from "node:path";

const appSrc = fileURLToPath(new URL("../src", import.meta.url));
const appPublic = fileURLToPath(new URL("../public", import.meta.url));
const outDir = fileURLToPath(new URL("./dist", import.meta.url));

// Menüdeki malzeme/içecek küçük görselleri kökteki public/assets içinde.
// Geliştirmede oradan sunulur, derlemede yalnızca menünün kullandığı klasörler kopyalanır.
const MENU_ASSET_DIRS = ["base", "meze", "protein", "sauce", "toppings", "finish", "drinks"];
function menuAssets() {
  return {
    name: "menu-assets",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = decodeURIComponent((req.url || "").split("?")[0]);
        if (!path.startsWith("/assets/")) return next();
        const file = join(appPublic, path);
        if (!file.startsWith(appPublic) || !existsSync(file) || !statSync(file).isFile()) return next();
        createReadStream(file).pipe(res);
      });
    },
    closeBundle() {
      for (const dir of MENU_ASSET_DIRS) {
        const from = join(appPublic, "assets", dir);
        if (existsSync(from)) cpSync(from, join(outDir, "assets", dir), { recursive: true });
      }
    },
  };
}

// Bowl Bloom'un herkese açık web sitesi (tarayıcıda "bowl bloom" aratınca açılan site).
// QR menü / bowl oluşturucu kökteki projede (3002); bu site ayrı çalışır: 3004.
// Canlıda site gastrocosmic.com/bowlbloom/ altında yayınlanır (kök: hizmet sitesi, QR menü: /qrmenu/).
// Menü görselleri derlemede /qrmenu/assets/ yolundan okunur (scripts/app-base-plugin.js).
export default defineConfig(({ command }) => ({
  base: command === "build" ? "/bowlbloom/" : "/",
  plugins: [react(), menuAssets(), appBaseAssets()],
  // Menü verisi QR menüyle ortak: kökteki src/ klasöründen okunur (@app/business.js).
  resolve: { alias: { "@app": appSrc } },
  server: { host: true, port: 3004, fs: { allow: [".."] } },
  preview: { host: true, port: 3004 },
}));
