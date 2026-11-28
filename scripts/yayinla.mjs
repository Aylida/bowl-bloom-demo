// demo.gastrocosmic.com'u tek komutla canlıya alır: npm run yayinla
// QR menü (/qrmenu/) + Bowl Bloom sitesi (/bowlbloom/) derlenir ve Cloudflare'e yüklenir.
// Hizmet sitesi (gastrocosmic.com) burada DEĞİL: bowl-bloom reposu GitHub'a gönderilince Cloudflare kendisi yayınlar.
import { execSync } from "node:child_process";
import { cpSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const run = (cmd) => execSync(cmd, { cwd: root, stdio: "inherit" });
const step = (msg) => console.log(`\n=== ${msg} ===`);

step("Demo derleniyor");
rmSync(join(root, "dist"), { recursive: true, force: true });
run("npx vite build");
run("npm run build:site");
cpSync(join(root, "cloudflare", "_redirects"), join(root, "dist", "_redirects"));

step("Cloudflare'e yayınlanıyor");
run("npx -y wrangler@4.168.0 deploy --config cloudflare/wrangler.jsonc");

step("Canlı site kontrol ediliyor");
const ts = Date.now();
let ok = true;
for (const url of [`https://demo.gastrocosmic.com/qrmenu/?t=${ts}`, `https://demo.gastrocosmic.com/bowlbloom/?t=${ts}`]) {
  try {
    const res = await fetch(url);
    const pass = res.ok && /<div id="root">/.test(await res.text());
    ok &&= pass;
    console.log(`${pass ? "✓" : "✗"} ${res.status} ${url.split("?")[0]}`);
  } catch (e) {
    ok = false;
    console.log(`✗ ${url.split("?")[0]} — ${e.message}`);
  }
}
console.log(ok ? "\nYayında: https://demo.gastrocosmic.com" : "\nBazı kontroller başarısız, yukarıya bakın.");
process.exit(ok ? 0 : 1);
