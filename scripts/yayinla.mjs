// bakery.gastrocosmic.com'u tek komutla canlıya alır: npm run yayinla
// Uygulama derlenir ve Cloudflare Worker'a (statik dosyalar) yüklenir, sonra canlı adres kontrol edilir.
import { execSync } from "node:child_process";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const run = (cmd) => execSync(cmd, { cwd: root, stdio: "inherit" });
const step = (msg) => console.log(`\n=== ${msg} ===`);

step("Derleniyor");
run("npx react-scripts build");

step("Cloudflare'e yayınlanıyor");
run("npx -y wrangler@4.168.0 deploy --config cloudflare/wrangler.jsonc");

step("Canlı site kontrol ediliyor");
const url = `https://bakery.gastrocosmic.com/?t=${Date.now()}`;
let ok = false;
for (let i = 0; i < 6 && !ok; i += 1) {
  try {
    const res = await fetch(url);
    ok = res.ok && /<div id="root">/.test(await res.text());
    console.log(`${ok ? "✓" : "…"} ${res.status} https://bakery.gastrocosmic.com/`);
  } catch (e) {
    console.log(`… ${e.message}`);
  }
  if (!ok) await new Promise((r) => setTimeout(r, 10000));
}
console.log(ok ? "\nYayında: https://bakery.gastrocosmic.com" : "\nCanlı kontrol başarısız. Yeni alan adının açılması birkaç dakika sürebilir; biraz sonra tekrar deneyin.");
process.exit(ok ? 0 : 1);
