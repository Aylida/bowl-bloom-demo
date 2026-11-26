// Derlemede kaynak koddaki "/assets/..." yollarını QR menünün yayın klasörüne çevirir
// (gastrocosmic.com kökü hizmet sitesine ait; QR menü görselleri /qrmenu/assets altında).
// Hem QR menü hem Bowl Bloom sitesi (src/ verisini paylaşır) bu eklentiyi kullanır.
import { fileURLToPath } from "node:url";

const appSrc = fileURLToPath(new URL("../src", import.meta.url)).replace(/\\/g, "/");

export default function appBaseAssets(prefix = "/qrmenu") {
  return {
    name: "app-base-assets",
    apply: "build",
    enforce: "pre",
    transform(code, id) {
      const file = id.split("?")[0].replace(/\\/g, "/");
      if (!file.startsWith(appSrc) || !/\.(jsx?|css)$/.test(file)) return null;
      const out = code.replace(/(["'`(])\/assets\//g, `$1${prefix}/assets/`);
      return out === code ? null : { code: out, map: null };
    },
  };
}
