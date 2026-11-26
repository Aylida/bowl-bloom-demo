import os from "node:os";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import appBaseAssets from "./scripts/app-base-plugin.js";

// Bilgisayarın Wi-Fi adresi (ör. 192.168.1.106). QR sayfası localhost'tan açılsa bile
// telefonların okuyabileceği bir adres üretmek için kullanılır.
function lanAddress() {
  const all = Object.values(os.networkInterfaces())
    .flat()
    .filter((n) => n && n.family === "IPv4" && !n.internal)
    .map((n) => n.address);
  const rank = (ip) => (ip.startsWith("192.168.") ? 0 : ip.startsWith("10.") ? 1 : 2);
  return all.sort((a, b) => rank(a) - rank(b))[0] || null;
}

// Canlıda gastrocosmic.com kökü hizmet sitesidir; QR menü /qrmenu/ altında yayınlanır.
export default defineConfig(({ command }) => ({
  base: command === "build" ? "/qrmenu/" : "/",
  build: { outDir: "dist/qrmenu" },
  plugins: [react(), appBaseAssets()],
  define: {
    __LAN_HOST__: JSON.stringify(lanAddress()),
  },
  // host: true → aynı Wi-Fi'deki telefonlar http://<bilgisayar-ip>:3002 ile açabilir.
  // (3000 ve 3001 bu bilgisayarda başka projelerce kullanılıyor.)
  server: { host: true, port: 3002 },
  preview: { host: true, port: 3002 },
}));
