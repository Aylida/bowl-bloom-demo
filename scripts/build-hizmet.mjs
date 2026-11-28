// Hizmet sitesini (Desktop\bowl-bloom-main, son commit) gastrocosmic.com kökü için derler.
// Kaynak repo değiştirilmez: HEAD geçici klasöre çıkarılır, HIZMET_BASE verilirse mutlak yollara o eklenir,
// derlenir ve çıktı hizmet-dist/ klasörüne konur. build:all bunu dist/ köküne kopyalar.
// Kullanım: node scripts/build-hizmet.mjs [kaynak-klasör]
import { execSync } from "node:child_process";
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";

// Hizmet sitesi alan adının kökünde (gastrocosmic.com/). Alt yola almak için ör. HIZMET_BASE=/hizmet.
const BASE = (process.env.HIZMET_BASE || "").replace(/\/$/, "");
const source = resolve(process.argv[2] || join(import.meta.dirname, "..", "..", "bowl-bloom-main"));
const work = join(tmpdir(), "gastrocosmic-hizmet-build");
const out = resolve(import.meta.dirname, "..", "hizmet-dist");

rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });
const sha = execSync("git rev-parse --short HEAD", { cwd: source }).toString().trim();
console.log(`hizmet: ${source} @ ${sha}`);
execSync(`git archive HEAD | tar -x -C "${work.replace(/\\/g, "/")}"`, { cwd: source, stdio: "inherit", shell: "bash" });
symlinkSync(join(source, "node_modules"), join(work, "node_modules"), "junction");

const rules = !BASE ? [] : [
  // Görseller ve diğer public dosyaları
  [/(["'`(])\/assets\//g, `$1${BASE}/assets/`],
  // react-router dışında kalan düz <a> linkleri
  [/href=(["`])\/(interaktif-menu|dev\/)/g, `href=$1${BASE}/$2`],
  [/(\? |: )"\/dev\//g, `$1"${BASE}/dev/`],
  // Link/SiteLink yolları basename ile çözülür
  [/<BrowserRouter>/g, `<BrowserRouter basename="${BASE}">`],
  [/<a href="\/">/g, `<a href="${BASE}/">`],
];
let changed = 0;
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!/\.(jsx?|css)$/.test(name)) continue;
    const before = readFileSync(p, "utf8");
    const after = rules.reduce((s, [re, to]) => s.replace(re, to), before);
    if (after !== before) { writeFileSync(p, after); changed++; }
  }
})(join(work, "src"));
console.log(`hizmet: ${changed} dosyada yol düzeltildi`);

// "npm run build": react-scripts build + postbuild (SEO sayfaları, sitemap). Doğrudan react-scripts çağrılırsa postbuild atlanır.
execSync("npm run build", {
  cwd: work,
  stdio: "inherit",
  env: {
    ...process.env, PUBLIC_URL: BASE || "/", CI: "false", GENERATE_SOURCEMAP: "false",
    // İletişim formundaki Turnstile (Cloudflare hesabı gastrocosmicwork). Herkese açık anahtar.
    REACT_APP_TURNSTILE_SITE_KEY: "0x4AAAAAAGUuGUQYTCwpNcsj",
  },
});

rmSync(out, { recursive: true, force: true });
cpSync(join(work, "build"), out, { recursive: true });

// İletişim formunun sunucu kodu (api/free-sample.mjs) Cloudflare worker'ına (cloudflare/worker.js) gömülür.
const apiOut = resolve(import.meta.dirname, "..", "hizmet-api");
rmSync(apiOut, { recursive: true, force: true });
cpSync(join(work, "api"), join(apiOut, "api"), { recursive: true });
for (const f of ["freeSample.mjs", "pricingPlans.mjs"]) cpSync(join(work, "src", "data", f), join(apiOut, "src", "data", f));
writeFileSync(join(out, "VERSION.txt"), `${sha}\n`);
console.log(`hizmet: ${out} hazır`);
