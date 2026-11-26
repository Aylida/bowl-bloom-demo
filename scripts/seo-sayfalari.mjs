// Hizmet sitesinin her sayfası için ayrı HTML üretir (hizmetler.html, sss.html, interaktif-menu.html).
// Google ve paylaşım önizlemeleri JavaScript çalışmadan da doğru başlığı, açıklamayı ve adresi görür.
// vercel.json bu dosyaları /hizmetler, /sss ve /interaktif-menu adreslerine bağlar.
// Kullanım: node scripts/seo-sayfalari.mjs [hizmet-dist klasörü]
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const SITE = "https://gastrocosmic.com";
const dir = resolve(process.argv[2] || join(import.meta.dirname, "..", "hizmet-dist"));

export const PAGES = {
  "/hizmetler": {
    file: "hizmetler.html",
    title: "Hizmetlerimiz ve Paketler | Gastro Cosmic",
    description:
      "Yemek görseli üretimi, sosyal medya ve kampanya tasarımları, afiş ve web bannerları, interaktif QR menü: Gastro Cosmic hizmetlerini ve paketlerini inceleyin.",
  },
  "/sss": {
    file: "sss.html",
    title: "Sık Sorulan Sorular | Gastro Cosmic",
    description:
      "Yapay zekayla yemek görseli üretimi, teslim süreci, paketler ve interaktif menü hakkında sık sorulan sorular ve cevapları.",
  },
  "/interaktif-menu": {
    file: "interaktif-menu.html",
    title: "İnteraktif Menü Demosu | Gastro Cosmic",
    description:
      "Müşterileriniz QR kodu okutup menünüzü fotoğraflı ve interaktif şekilde gezsin, kendi kasesini oluştursun. Canlı demoyu deneyin.",
  },
};

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function replaceOnce(html, pattern, value, label) {
  if (!pattern.test(html)) throw new Error(`seo-sayfalari: index.html içinde ${label} bulunamadı`);
  return html.replace(pattern, value);
}

const base = readFileSync(join(dir, "index.html"), "utf8");
for (const [path, page] of Object.entries(PAGES)) {
  const url = SITE + path;
  const t = esc(page.title);
  const d = esc(page.description);
  let html = base;
  html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${t}</title>`, "<title>");
  html = replaceOnce(html, /(<meta name="description" content=")[^"]*"/, `$1${d}"`, "description");
  html = replaceOnce(html, /(<link rel="canonical" href=")[^"]*"/, `$1${url}"`, "canonical");
  html = replaceOnce(html, /(<meta property="og:title" content=")[^"]*"/, `$1${t}"`, "og:title");
  html = replaceOnce(html, /(<meta property="og:description" content=")[^"]*"/, `$1${d}"`, "og:description");
  html = replaceOnce(html, /(<meta property="og:url" content=")[^"]*"/, `$1${url}"`, "og:url");
  html = replaceOnce(html, /(<meta name="twitter:title" content=")[^"]*"/, `$1${t}"`, "twitter:title");
  html = replaceOnce(html, /(<meta name="twitter:description" content=")[^"]*"/, `$1${d}"`, "twitter:description");
  // Firma bilgisi (JSON-LD) yalnızca ana sayfada kalsın
  html = html.replace(/<script type="application\/ld\+json">.*?<\/script>\s*/s, "");
  writeFileSync(join(dir, page.file), html);
  console.log(`seo: ${page.file}`);
}
